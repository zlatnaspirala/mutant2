const express = require('express');
const http = require('node:http');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { WebSocketServer, WebSocket } = require('ws');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const MAX_PEERS_PER_ROOM = Math.max(2, Number(process.env.MAX_PEERS_PER_ROOM || 32));
const MAX_MESSAGE_BYTES = 1024 * 1024;
const SIGNAL_PATH = '/signal';

const publicDir = path.join(__dirname, 'public');
const apiDocsDir = path.join(__dirname, 'api-docs');

const MIME_TYPES = {
  '.wasm': 'application/wasm',
  '.web': 'application/manifest+json',
  '.glb': 'model/gltf-binary',
  '.ply': 'application/octet-stream',
  '.bvh': 'text/plain; charset=utf-8',
  '.fnt': 'text/plain; charset=utf-8',
  '.cfg': 'text/plain; charset=utf-8',
  '.obj': 'text/plain; charset=utf-8',
  '.mtl': 'text/plain; charset=utf-8',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

// Dedicated WebRTC multi-room signaling state (same protocol as src/tools/dedicated-server/websocket/server.js)
const rooms = new Map();
const clients = new Map();

const setCustomHeaders = (res, filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  if (MIME_TYPES[ext]) {
    res.setHeader('Content-Type', MIME_TYPES[ext]);
  }
  if (['.js', '.html', '.json'].includes(ext)) {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
};

const sendNoCacheFile = (res, filePath) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.sendFile(filePath);
};

app.get(['/signal/health', '/api/multiplayer/health'], (req, res) => {
  res.json({
    ok: true,
    service: 'matrix-engine-webrtc-signaling',
    path: SIGNAL_PATH,
    rooms: rooms.size,
    peers: clients.size,
  });
});

app.get(['/', '/index.html', '/race-game.html'], (req, res) => {
  sendNoCacheFile(res, path.join(publicDir, 'race-game.html'));
});

app.get('/cache.js', (req, res) => {
  res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
  sendNoCacheFile(res, path.join(publicDir, 'cache.js'));
});

app.use('/api-docs', express.static(apiDocsDir, { setHeaders: setCustomHeaders }));
app.use(express.static(publicDir, { index: false, setHeaders: setCustomHeaders }));

app.use((req, res) => {
  if (req.accepts('html') && !path.extname(req.path)) {
    sendNoCacheFile(res, path.join(publicDir, 'race-game.html'));
    return;
  }
  res.status(404).send('Not found');
});

const SIGNAL_PORT = Number(process.env.SIGNAL_PORT || 2020);
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: SIGNAL_PATH, maxPayload: MAX_MESSAGE_BYTES });

// Also run on Beast Engine's standard dedicated signaling port (2020) when available,
// sharing the exact same rooms and peer state with /signal on port 3000.
const dedicatedServer = http.createServer((req, res) => {
  if (req.url === '/health' || req.url === '/') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true, service: 'matrix-engine-webrtc-signaling', port: SIGNAL_PORT, rooms: rooms.size, peers: clients.size }));
    return;
  }
  res.writeHead(404);
  res.end('Not found');
});
const dedicatedWss = new WebSocketServer({ server: dedicatedServer, maxPayload: MAX_MESSAGE_BYTES });

function sendSignal(socket, payload) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload));
  }
}

function broadcastRoom(room, payload, exceptId) {
  for (const [id, peer] of room) {
    if (id !== exceptId) sendSignal(peer.socket, payload);
  }
}

function leaveRoom(socket) {
  const client = clients.get(socket);
  if (!client) return;
  clients.delete(socket);
  const room = rooms.get(client.room);
  if (room) {
    room.delete(client.id);
    broadcastRoom(room, { type: 'peer-left', id: client.id });
    if (!room.size) rooms.delete(client.room);
  }
  socket.roomClient = null;
}

function handleSocketConnection(socket) {
  socket.isAlive = true;
  socket.on('pong', () => { socket.isAlive = true; });
  socket.on('message', (raw) => {
    let message;
    try {
      message = JSON.parse(raw.toString());
    } catch (_) {
      return sendSignal(socket, { type: 'error', error: 'invalid-json' });
    }

    if (!message || typeof message.type !== 'string') return;

    if (message.type === 'join') {
      if (socket.roomClient) return sendSignal(socket, { type: 'error', error: 'already-joined' });
      const roomName = String(message.room || '').trim().slice(0, 128);
      if (!roomName) return sendSignal(socket, { type: 'error', error: 'room-required' });
      let room = rooms.get(roomName);
      if (!room) rooms.set(roomName, room = new Map());
      if (room.size >= MAX_PEERS_PER_ROOM) return sendSignal(socket, { type: 'error', error: 'room-full' });

      const id = randomUUID();
      const existing = Array.from(room.keys());
      const client = { id, room: roomName, socket, metadata: message.metadata || null };
      room.set(id, client);
      clients.set(socket, client);
      socket.roomClient = client;

      sendSignal(socket, { type: 'joined', id, room: roomName, peers: existing.map((peerId) => ({ id: peerId })) });
      broadcastRoom(room, { type: 'peer-joined', id }, id);
      return;
    }

    const client = clients.get(socket);
    if (!client) return sendSignal(socket, { type: 'error', error: 'join-first' });
    if (message.type === 'leave') return leaveRoom(socket);

    const allowed = new Set(['offer', 'answer', 'ice-candidate']);
    if (!allowed.has(message.type)) return sendSignal(socket, { type: 'error', error: 'unsupported-message' });

    const target = rooms.get(client.room)?.get(String(message.to || ''));
    if (!target) return sendSignal(socket, { type: 'error', error: 'peer-not-found', to: message.to });

    const relay = { ...message, from: client.id };
    delete relay.room;
    sendSignal(target.socket, relay);
  });

  socket.on('close', () => leaveRoom(socket));
  socket.on('error', () => leaveRoom(socket));
}

wss.on('connection', handleSocketConnection);
dedicatedWss.on('connection', handleSocketConnection);

const heartbeat = setInterval(() => {
  for (const socket of [...wss.clients, ...dedicatedWss.clients]) {
    if (socket.isAlive === false) {
      socket.terminate();
      continue;
    }
    socket.isAlive = false;
    socket.ping();
  }
}, 30000);

server.listen(PORT, HOST, () => {
  console.log(`Matrix Engine WGPU + WebRTC signaling running at http://${HOST}:${PORT} (WS path: ${SIGNAL_PATH})`);
});

dedicatedServer.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.log(`[matrix-engine-webrtc] port ${SIGNAL_PORT} already in use (external dedicated server active)`);
    return;
  }
  console.warn('[matrix-engine-webrtc] dedicated port listener error:', err?.message || err);
});

dedicatedServer.listen(SIGNAL_PORT, HOST, () => {
  console.log(`[matrix-engine-webrtc] dedicated signaling server listening on ws://${HOST}:${SIGNAL_PORT}`);
});

function shutdown() {
  clearInterval(heartbeat);
  for (const socket of [...wss.clients, ...dedicatedWss.clients]) socket.close(1001, 'server-shutdown');
  try { dedicatedServer.close(); } catch (_) {}
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
