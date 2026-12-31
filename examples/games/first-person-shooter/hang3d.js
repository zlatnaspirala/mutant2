import {downloadMeshes} from '../../../src/engine/loader-obj.js';
import {addRaycastsAABBListener} from "../../../src/engine/raycast.js";
import {byId, isMobile} from "../../../src/engine/utils.js";
import MatrixEngineWGPU from '../../../src/world.js';
import {CollisionSystem} from "../../../src/engine/collision-sub-system.js";
import {MapCreator} from "../../../src/engine/buildin/map-creator/map-creator.js";
import {ProjectileSystem} from '../../../src/engine/procedures/fps-projectile.js';
import {MobileDOM} from '../../../src/engine/cameras.js';
import {hang3dUI} from './options.js';
import {Zombi} from './zombie.js';
import {uploadGLBModel} from '../../../src/engine/loaders/webgpu-gltf.js';
import {Player} from '../../../src/engine/plugin/player-object/player.js';
import {activateNet2} from '../../../src/engine/networking/net.js';
import {mapParams} from './table-params.js';
import {createPublicChat, sanitizeChatMessage, sanitizeChatName} from './chat.js';
import {createAboutUI} from './about.js';

/**
 *
 * This is First Person Shooter demo.
 * Free for commercials - no need to republish source but
 * need to have all references.
 * Keep engine attribute links (git)
 * In this example i use
 * @www mixamo.com objects rigs.
 * and for zombi template also used objects downloaded from:
 * @www md2.sitters-electronics.nl
 * Keep this "readme.md" file with files.
 */

const multiplayerQuery = new URLSearchParams(window.location.search);
const isLocalHost = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const wsProtocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
const multiplayerDefaults = {
  room: multiplayerQuery.get('room') || 'hang3d-arena',
  signalingUrl: multiplayerQuery.get('signal') || (
    isLocalHost
      ? `${wsProtocol}//${location.hostname}:2020`
      : `${wsProtocol}//${location.host}/signal`
  )
};

function angleDeltaDeg(from, to) {
  return ((to - from + 540) % 360) - 180;
}

export var loadHang3d = function() {
  let app = new MatrixEngineWGPU({
    canvasSize: 'fullscreen',
    fastRender: 0.9,
    render: 'culling',
    cullingRange: 1500,
    GPUCullingRad: 400,
    dontUsePhysics: true,
    MAX_SPOTLIGHTS: 1,
    MAX_BONES: 0,
    LOAD_AFTER_CLICK_MOBILE: false,
    MOUSE_SENS: 0.005,
    TOUCH_SENS: 0.01,
    mainCameraParams: {
      type: 'firstPersonCamera',
      usePointerEvents: true,
      responseCoef: 1000
    },
    clearColor: {r: 0, b: 0, g: 0, a: 1}
  }, () => {
    // Pure custom kinematic collision system — NO physics engine
    app.collisionSystem = new CollisionSystem(app);
    app.addLight();
    addRaycastsAABBListener(undefined, "mousedown");
    app.activateHZB();
    app.activateBloomEffect();

    // Audios
    app.matrixSounds.createAudio('music', 'res/audios/cage_of_steel.mp3', 1);
    app.matrixSounds.audios.music.loop = true;
    app.matrixSounds.audios.music.volume = 0.2;
    app.matrixSounds.createAudio('shot', 'res/audios/gun/gunshot.mp3', 3);
    app.matrixSounds.createAudio('zombie1', 'res/audios/zombie/zombie-1.mp3', 2);
    app.matrixSounds.createAudio('zombie2', 'res/audios/zombie/zombie-2.mp3', 2);
    app.matrixSounds.createAudio('zombie3', 'res/audios/zombie/zombie-9.mp3', 2);
    app.matrixSounds.createAudio('zombie4', 'res/audios/zombie/zombie-16.mp3', 2);
    app.matrixSounds.createAudio('zombiedead', 'res/audios/zombie/zombie-10.mp3', 2);
    app.matrixSounds.createAudio('feelgood', 'res/audios/feel.mp3', 1);

    app.UI = new hang3dUI();

    const mobile = isMobile() === true;

    // Crosshair (exact viewport center, never intercepts touch aiming)
    const crosshairBtn = MobileDOM.addButton('+', () => {}, undefined, {
      left: 50,
      bottom: 50,
      color: 'rgba(0, 255, 255, 0.9)',
      size: mobile ? 34 : 40,
      fontSize: mobile ? '24px' : '28px',
      borderRadius: '50%'
    });
    Object.assign(crosshairBtn.style, {
      left: '50%',
      top: '50%',
      bottom: 'auto',
      transform: 'translate(-50%, -50%)',
      background: 'transparent',
      border: '2px solid rgba(0, 255, 255, 0.55)',
      boxShadow: '0 0 8px rgba(0, 255, 255, 0.35)',
      textShadow: '0 0 6px #000',
      lineHeight: '1',
      pointerEvents: 'none',
      zIndex: '9990'
    });

    app.energy = MobileDOM.addProgressBar({
      width: mobile ? Math.max(160, window.innerWidth - 20) : Math.round(innerWidth / 3),
      height: mobile ? 12 : 22,
      size: mobile ? 120 : Math.round(innerWidth / 3),
      bottom: 82.5,
      left: 33,
      color: '#00bcd4'
    });
    Object.assign(app.energy.style, mobile ? {
      top: 'calc(max(8px, env(safe-area-inset-top)) + 74px)',
      bottom: 'auto',
      left: 'max(10px, env(safe-area-inset-left))',
      right: 'max(10px, env(safe-area-inset-right))',
      width: 'auto',
      height: '12px',
      borderRadius: '6px',
      pointerEvents: 'none',
      zIndex: '9995'
    } : {
      top: '62px',
      bottom: 'auto',
      left: '50%',
      transform: 'translateX(-50%)',
      width: 'min(360px, 34vw)',
      height: '20px',
      borderRadius: '8px',
      pointerEvents: 'none',
      zIndex: '9995'
    });
    app.energy.setValue(100);

    const statusBadgeStyle = (accent, desktopOffsetPx) => mobile ? {
      top: 'calc(max(8px, env(safe-area-inset-top)) + 94px)',
      bottom: 'auto',
      width: 'auto',
      height: 'auto',
      minWidth: '64px',
      padding: '4px 8px',
      fontSize: '11px',
      fontWeight: '700',
      lineHeight: '1.1',
      background: 'rgba(8, 12, 18, 0.72)',
      border: `1px solid ${accent}`,
      borderRadius: '6px',
      pointerEvents: 'none',
      whiteSpace: 'nowrap',
      zIndex: '9995'
    } : {
      top: '90px',
      bottom: 'auto',
      left: `calc(50% + ${desktopOffsetPx}px)`,
      transform: 'translateX(-50%)',
      width: 'auto',
      height: 'auto',
      minWidth: '88px',
      padding: '4px 10px',
      fontSize: '12px',
      fontWeight: '700',
      lineHeight: '1.1',
      background: 'rgba(8, 12, 18, 0.68)',
      border: `1px solid ${accent}`,
      borderRadius: '6px',
      pointerEvents: 'none',
      whiteSpace: 'nowrap',
      zIndex: '9995'
    };

    const killsBtn = MobileDOM.addButton("Kills 0", () => {}, undefined, {
      id: 'player-status',
      left: 2,
      bottom: 85,
      color: '#ff5252',
      size: 64
    });
    Object.assign(killsBtn.style, statusBadgeStyle('rgba(255, 82, 82, 0.55)', -110));
    if(mobile) killsBtn.style.left = 'max(10px, env(safe-area-inset-left))';
    const timeNode = document.createTextNode('');
    killsBtn.appendChild(timeNode);

    const ammoBtn = MobileDOM.addButton("Ammo 100", () => {}, undefined, {
      id: 'player-ammo',
      left: 50,
      bottom: 85,
      color: '#ffeb3b',
      size: 64
    });
    Object.assign(ammoBtn.style, statusBadgeStyle('rgba(255, 235, 59, 0.55)', 0));
    if(mobile) {
      ammoBtn.style.left = '50%';
      ammoBtn.style.transform = 'translateX(-50%)';
    }

    const armorBtn = MobileDOM.addButton("Armor NO", () => {}, undefined, {
      id: 'player-armor',
      left: 80,
      bottom: 85,
      color: '#6cff3b',
      size: 64
    });
    Object.assign(armorBtn.style, statusBadgeStyle('rgba(108, 255, 59, 0.55)', 110));
    if(mobile) {
      armorBtn.style.left = 'auto';
      armorBtn.style.right = 'max(10px, env(safe-area-inset-right))';
    }

    const cam = app.getCamera();
    let preventFire = false;
    let publishLocalPose = null;
    let respawnCountdownTimer = null;
    let respawnSecondsLeft = 20;

    const respawnBanner = document.createElement('div');
    respawnBanner.id = 'player-respawn-banner';
    Object.assign(respawnBanner.style, {
      display: 'none',
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      padding: mobile ? '16px 20px' : '22px 32px',
      background: 'rgba(22, 6, 12, 0.95)',
      border: '2px solid #ff4444',
      borderRadius: '12px',
      boxShadow: '0 0 32px rgba(255, 68, 68, 0.55)',
      color: '#ffffff',
      fontFamily: "'Orbitron', system-ui, sans-serif",
      textAlign: 'center',
      zIndex: '10001',
      pointerEvents: 'none',
      userSelect: 'none',
      boxSizing: 'border-box',
      maxWidth: 'min(90vw, 420px)'
    });
    respawnBanner.innerHTML = `
      <div style="font-size:${mobile ? '18px' : '22px'};font-weight:900;color:#ff5555;letter-spacing:2px;text-shadow:0 0 14px rgba(255,85,85,0.7);">YOU DIED</div>
      <div id="respawn-countdown-text" style="font-size:${mobile ? '12px' : '14px'};color:#ffdddd;letter-spacing:0.8px;font-family:system-ui,sans-serif;">
        Respawning back in map in <strong style="color:#ff6666;font-size:16px;">20s</strong>...
      </div>
      <div style="width:100%;height:5px;background:rgba(255,85,85,0.22);border-radius:4px;overflow:hidden;margin-top:4px;">
        <div id="respawn-progress-fill" style="width:100%;height:100%;background:#ff4444;transition:width 1s linear;"></div>
      </div>
    `;
    document.body.appendChild(respawnBanner);

    const respawnPlayer = () => {
      if(respawnCountdownTimer) {
        clearInterval(respawnCountdownTimer);
        respawnCountdownTimer = null;
      }
      respawnBanner.style.display = 'none';
      app.player.respawn(true);
      cam.setPosition(0, 3.0, 20.6);
      app.collisionSystem.registerCamera(cam.position, 1.08);
      app.collisionSystem._gravityAcc = 0;
      app.collisionSystem._onGround = true;
      cam._digital = 0;
      cam._dirtyAngle = true;
      if(typeof mb !== 'undefined' && mb?.show) {
        mb.show('RESPAWNED! BACK IN THE MAP.', undefined, 3500);
      }
      if(typeof publishLocalPose === 'function') publishLocalPose();
    };

    const startPlayerRespawnTimer = () => {
      if(respawnCountdownTimer) clearInterval(respawnCountdownTimer);
      respawnSecondsLeft = 20;
      cam._digital = 0;
      document.exitPointerLock?.();
      respawnBanner.style.display = 'flex';
      const countEl = document.getElementById('respawn-countdown-text');
      const fillEl = document.getElementById('respawn-progress-fill');
      if(countEl) countEl.innerHTML = `Respawning back in map in <strong style="color:#ff6666;font-size:16px;">${respawnSecondsLeft}s</strong>...`;
      if(fillEl) fillEl.style.width = '100%';

      respawnCountdownTimer = setInterval(() => {
        respawnSecondsLeft--;
        if(countEl) countEl.innerHTML = `Respawning back in map in <strong style="color:#ff6666;font-size:16px;">${respawnSecondsLeft}s</strong>...`;
        if(fillEl) fillEl.style.width = `${Math.max(0, (respawnSecondsLeft / 20) * 100)}%`;
        if(respawnSecondsLeft <= 0) {
          clearInterval(respawnCountdownTimer);
          respawnCountdownTimer = null;
          respawnPlayer();
        }
      }, 1000);
    };

    app.player = new Player({
      name: 'Samanta',
      typeOfController: 'fps',
      onEnergyChange: (val) => app.energy.setValue(val),
      onDead: () => {
        startPlayerRespawnTimer();
        if(typeof publishLocalPose === 'function') publishLocalPose();
      }
    });

    // ─── Multiplayer State (reuses core activateNet2 / NativeWebRTC / npm run dedicated) ───
    const remotePlayers = new Map();
    const remotePlayerPool = [];
    const MAX_REMOTE_PLAYERS = 12;
    const POSE_INTERVAL_MS = 70;
    const ZOMBIE_SYNC_INTERVAL_MS = 110;
    let poseTimer = null;
    let zombieSyncTimer = null;
    let remoteSerial = 0;
    let lastRemoteUpdate = performance.now() * 0.001;
    const REMOTE_SOLDIER_GLB_PATH = './res/meshes/glb/soldier.glb';
    const REMOTE_SOLDIER_TEX_PATH = './res/textures/shooter/metal-block.webp';
    const SOLDIER_ANIMS = {dead: 0, walk: 1, idle: 2}; // Verified in soldier.glb: 0:FPS_DEAD, 1:FPS_WALK, 2:idle
    const REMOTE_PLAYER_EYE_HEIGHT = 1.08;
    const AK_PARTS_SPEC = [
      // Metal receiver, gas tube, barrel, front sight
      {name: 'receiver', tex: './res/textures/shooter/metal-block.webp', amb: [0.32, 0.35, 0.40, 1], scale: [0.024, 0.042, 0.14], off: [0, 0, 0]},
      {name: 'gastube', tex: './res/textures/shooter/metal-block.webp', amb: [0.30, 0.33, 0.38, 1], scale: [0.015, 0.015, 0.105], off: [0, 0.042, 0.21]},
      {name: 'barrel', tex: './res/textures/shooter/metal-block.webp', amb: [0.22, 0.24, 0.28, 1], scale: [0.011, 0.011, 0.19], off: [0, 0.014, 0.44]},
      {name: 'sight', tex: './res/textures/shooter/metal-block.webp', amb: [0.25, 0.27, 0.30, 1], scale: [0.012, 0.030, 0.012], off: [0, 0.040, 0.56]},
      // Curved AK magazine (upper + forward lower segment)
      {name: 'mag-up', tex: './res/textures/shooter/metal-block.webp', amb: [0.24, 0.24, 0.26, 1], scale: [0.017, 0.055, 0.034], off: [0, -0.078, 0.095]},
      {name: 'mag-low', tex: './res/textures/shooter/metal-block.webp', amb: [0.20, 0.20, 0.22, 1], scale: [0.016, 0.050, 0.032], off: [0, -0.155, 0.125]},
      // Laminated wood stock, handguard, pistol grip
      {name: 'stock', tex: './res/textures/shooter/metal-block-brown.webp', amb: [1.15, 0.72, 0.40, 1], scale: [0.022, 0.052, 0.115], off: [0, -0.020, -0.24]},
      {name: 'handguard', tex: './res/textures/shooter/metal-block-brown.webp', amb: [1.20, 0.76, 0.42, 1], scale: [0.026, 0.036, 0.095], off: [0, 0.005, 0.22]},
      {name: 'grip', tex: './res/textures/shooter/metal-block-brown.webp', amb: [0.95, 0.58, 0.32, 1], scale: [0.018, 0.058, 0.024], off: [0, -0.072, -0.065]}
    ];

    let netHud = null;
    let netButton = null;
    let netDisconnectBtn = null;
    let netConnecting = false;
    let chatUI = null;
    let meshesRef = null;
    let glbSoldierRef = null;

    const getLocalPeerId = () => (app.net?.id && !app.net?.closed ? String(app.net.id) : null);

    const isZombieAuthority = () => {
      const localId = getLocalPeerId();
      if(!localId || !app.net) return true;
      const peers = (app.net.getPeers?.() || []).map(String);
      if(!peers.length) return true;
      const sorted = [localId, ...peers].sort();
      return sorted[0] === localId;
    };

    const getTargetPlayers = () => {
      const list = [];
      if(cam?.position && !app.player?.isDead) {
        list.push({
          id: getLocalPeerId() || 'local',
          pos: {x: cam.position[0], y: cam.position[1], z: cam.position[2]},
          isDead: false,
          isLocal: true
        });
      }
      for(const [peerId, remote] of remotePlayers.entries()) {
        if(!remote.target || remote.target.dead) continue;
        list.push({
          id: peerId,
          pos: {x: remote.target.x, y: remote.target.y, z: remote.target.z},
          isDead: false,
          isLocal: false
        });
      }
      return list;
    };

    let netButtonTitleEl = null;
    let netButtonInfoEl = null;

    const getShortPeerId = () => {
      const id = getLocalPeerId();
      if(!id) return '';
      return id.length > 8 ? id.slice(0, 8) : id;
    };

    const setNetButtonLabel = (text, infoText, tooltipText) => {
      if(netButtonTitleEl) netButtonTitleEl.textContent = text;
      else if(netButton) netButton.textContent = text;
      if(netButtonInfoEl && typeof infoText === 'string') {
        netButtonInfoEl.textContent = infoText;
      }
      if(netButton && typeof tooltipText === 'string') {
        netButton.title = tooltipText;
      }
    };

    const updatePeerLabel = () => {
      const room = app.net?.sessionName || multiplayerDefaults.room;
      const signalUrl = multiplayerDefaults.signalingUrl;
      const applyStyle = (connected) => {
        if(netButton) {
          netButton.style.borderColor = connected ? '#22ff99' : '#00ffff';
          netButton.style.boxShadow = connected
            ? '0 0 14px rgba(34, 255, 153, 0.3)'
            : '0 0 12px rgba(0, 255, 255, 0.2)';
        }
        if(netButtonTitleEl) {
          netButtonTitleEl.style.color = connected ? '#4dffb5' : '#00ffff';
        }
        if(netDisconnectBtn) {
          netDisconnectBtn.style.display = connected ? 'flex' : 'none';
        }
      };

      if(!app.net || app.net.closed) {
        applyStyle(false);
        setNetButtonLabel(
          netConnecting ? 'NET: CONNECTING...' : 'NET: CONNECT',
          mobile ? `Room: ${room}` : (netConnecting ? `Room: ${room} · Joining...` : `Room: ${room} · Click to join co-op`),
          `Multiplayer WebRTC Co-op\nRoom: ${room}\nSignal: ${signalUrl}\nClick to connect directly to the room.\nShare ?room=${room} to play together.`
        );
        return;
      }
      const localId = getLocalPeerId();
      const shortId = getShortPeerId();
      const peerCount = app.net.getPeers?.().length || 0;
      const role = isZombieAuthority() ? 'HOST' : 'PEER';
      if(!localId) {
        applyStyle(false);
        setNetButtonLabel(
          netConnecting ? 'NET: CONNECTING...' : 'NET: CONNECT',
          mobile ? `Room: ${room}` : (netConnecting ? `Room: ${room} · Joining...` : `Room: ${room} · Click to join co-op`),
          `Multiplayer WebRTC Co-op\nRoom: ${room}\nSignal: ${signalUrl}\nClick to connect directly to the room.\nShare ?room=${room} to play together.`
        );
        return;
      }
      applyStyle(true);
      const label = mobile
        ? (peerCount > 0 ? `● ${peerCount + 1}P ${role}` : '● HOST')
        : (peerCount > 0 ? `● CONNECTED · ${peerCount + 1}P (${role})` : '● CONNECTED · HOST');
      const info = mobile
        ? `${room}`
        : `${room} · ${role} · ID: ${shortId}`;
      const tooltip = `Connected to WebRTC Co-op\nRoom: ${room}\nRole: ${role}\nPlayers: ${peerCount + 1}\nPeer ID: ${localId}\nSignal: ${signalUrl}`;
      setNetButtonLabel(label, info, tooltip);
    };

    const setRemoteSoldierAnim = (remote, animIndex, speed = 1000) => {
      const soldier = remote?.soldier;
      if(!soldier) return;
      if(typeof soldier.playAnimationByIndex !== 'function' || !soldier.glb?.glbJsonData?.animations?.length) {
        if((remote._animRetry || 0) < 10) {
          remote._animRetry = (remote._animRetry || 0) + 1;
          setTimeout(() => setRemoteSoldierAnim(remote, remote.currentAnim ?? animIndex, speed), 250);
        }
        return;
      }
      if(remote.currentAnim === animIndex && remote._animStarted) return;
      soldier.animationSpeed = speed;
      soldier.playAnimationByIndex(animIndex);
      remote.currentAnim = animIndex;
      remote._animStarted = true;
    };

    const updateRemoteTransform = (remote, x, y, z, yawDeg, showFlash, hideGun = false) => {
      const yawRad = yawDeg * Math.PI / 180;
      const rightX = Math.cos(yawRad);
      const rightZ = -Math.sin(yawRad);
      const fwdX = -Math.sin(yawRad);
      const fwdZ = -Math.cos(yawRad);

      // Soldier GLB boots sit flush on the floor (camBottom = y - 1.08); Mixamo faces +Z, camera yaw=0 faces -Z
      remote.soldier.position.setPosition(x, y - REMOTE_PLAYER_EYE_HEIGHT, z);
      remote.soldier.rotation.y = (yawDeg + 180) % 360;

      if(hideGun) {
        for(const part of remote.gunParts) {
          part.mesh.position.setPosition(0, -10000, 0);
        }
        if(remote.muzzle) remote.muzzle.position.setPosition(0, -10000, 0);
        return;
      }

      // AK-47 rifle held at right shoulder/chest level facing aim direction
      const gunBaseX = x + rightX * 0.24 + fwdX * 0.36;
      const gunBaseY = y - 0.02;
      const gunBaseZ = z + rightZ * 0.24 + fwdZ * 0.36;

      for(const part of remote.gunParts) {
        const [lx, ly, lz] = part.off;
        part.mesh.position.setPosition(
          gunBaseX + rightX * lx + fwdX * lz,
          gunBaseY + ly,
          gunBaseZ + rightZ * lx + fwdZ * lz
        );
        part.mesh.rotation.y = yawDeg;
      }

      if(remote.muzzle) {
        if(showFlash) {
          remote.muzzle.position.setPosition(
            gunBaseX + fwdX * 0.65,
            gunBaseY + 0.014,
            gunBaseZ + fwdZ * 0.65
          );
          remote.muzzle.rotation.y = yawDeg;
        } else {
          remote.muzzle.position.setPosition(0, -10000, 0);
        }
      }
    };

    const hideRemoteAvatar = (remote) => {
      remote.soldier.position.setPosition(0, -10000, 0);
      for(const part of remote.gunParts) {
        part.mesh.position.setPosition(0, -10000, 0);
      }
      if(remote.muzzle) remote.muzzle.position.setPosition(0, -10000, 0);
    };

    const makeRemoteAvatar = () => {
      const idx = ++remoteSerial;
      const soldier = app.addGlbObjInctance({
        material: {type: 'standard', useTextureFromGlb: true, shared: false},
        shadowsCast: false,
        scale: [0.9, 0.9, 0.9],
        position: {x: 0, y: -10000, z: 0},
        rotation: {x: 0, y: 0, z: 0},
     //   texturesPaths: [REMOTE_SOLDIER_TEX_PATH],
        name: `h3d-remote-soldier-${idx}`,
        raycast: {enabled: false},
        pointerEffect: {enabled: false}
      }, null, glbSoldierRef);
      soldier.setAmbient?.(0.28, 0.38, 0.28);

      const gunParts = AK_PARTS_SPEC.map((spec) => {
        const mesh = app.addMeshObj({
          shadowsCast: false,
          material: {type: 'standard', shared: false},
          position: {x: 0, y: -10000, z: 0},
          scale: spec.scale,
          texturesPaths: [spec.tex],
          name: `h3d-remote-ak-${spec.name}-${idx}`,
          mesh: meshesRef.cube,
          physics: {enabled: false, mass: 0, geometry: 'Cube'}
        });
        mesh.setAmbient(spec.amb[0], spec.amb[1], spec.amb[2], spec.amb[3]);
        return {mesh, off: spec.off};
      });

      const muzzle = app.addMeshObj({
        shadowsCast: false,
        material: {type: 'standard', shared: false},
        position: {x: 0, y: -10000, z: 0},
        scale: [0.055, 0.055, 0.11],
        texturesPaths: ['./res/textures/blankgray2.webp'],
        name: `h3d-remote-muzzle-${idx}`,
        mesh: meshesRef.cube,
        physics: {enabled: false, mass: 0, geometry: 'Cube'}
      });
      muzzle.setAmbient(4.2, 2.7, 0.6, 1);

      const remote = {
        id: `h3d-remote-${idx}`,
        soldier,
        gunParts,
        muzzle,
        pos: {x: 0, y: -10000, z: 0, yaw: 0},
        muzzleUntil: 0,
        moveHoldUntil: 0,
        currentAnim: SOLDIER_ANIMS.idle,
        _animStarted: false,
        _animRetry: 0,
        target: null,
        initialized: false
      };
      setRemoteSoldierAnim(remote, SOLDIER_ANIMS.idle, 1000);
      return remote;
    };

    const acquireRemotePlayer = (peerId) => {
      if(!meshesRef || !glbSoldierRef) return null;
      let remote = remotePlayers.get(peerId);
      if(remote) return remote;
      if(remotePlayerPool.length) remote = remotePlayerPool.pop();
      else if(remotePlayers.size + remotePlayerPool.length < MAX_REMOTE_PLAYERS) remote = makeRemoteAvatar();
      else return null;
      remote.target = null;
      remote.initialized = false;
      remote.muzzleUntil = 0;
      remote.moveHoldUntil = 0;
      remotePlayers.set(peerId, remote);
      return remote;
    };

    const parkRemotePlayer = (peerId) => {
      const remote = remotePlayers.get(peerId);
      if(!remote) return;
      hideRemoteAvatar(remote);
      remote.target = null;
      remote.initialized = false;
      remote.muzzleUntil = 0;
      remote.moveHoldUntil = 0;
      remotePlayers.delete(peerId);
      remotePlayerPool.push(remote);
    };

    publishLocalPose = () => {
      const net = app.net;
      if(!net?.id || !net.send || !cam?.position) return;
      net.send({
        type: 'h3d-pose',
        v: 1,
        room: net.sessionName,
        x: Math.round(cam.position[0] * 100) / 100,
        y: Math.round(cam.position[1] * 100) / 100,
        z: Math.round(cam.position[2] * 100) / 100,
        yaw: Math.round(((cam.yaw || 0) * 180 / Math.PI) * 10) / 10,
        dead: app.player?.isDead ? 1 : 0
      });
    };

    const publishZombieSnapshot = () => {
      const net = app.net;
      if(!net?.id || !net.send || !isZombieAuthority() || !app.zombies?.length) return;
      if(!(net.getPeers?.().length > 0)) return;
      const list = [];
      for(const z of app.zombies) {
        const st = z.getNetState();
        if(st) list.push(st);
      }
      if(!list.length) return;
      net.send({
        type: 'h3d-zombies',
        v: 1,
        room: net.sessionName,
        list
      });
    };

    const startNetTimers = () => {
      if(poseTimer) clearInterval(poseTimer);
      if(zombieSyncTimer) clearInterval(zombieSyncTimer);
      poseTimer = setInterval(publishLocalPose, POSE_INTERVAL_MS);
      zombieSyncTimer = setInterval(publishZombieSnapshot, ZOMBIE_SYNC_INTERVAL_MS);
      publishLocalPose();
      publishZombieSnapshot();
    };

    const stopNetTimers = () => {
      if(poseTimer) clearInterval(poseTimer);
      if(zombieSyncTimer) clearInterval(zombieSyncTimer);
      poseTimer = null;
      zombieSyncTimer = null;
    };

    const findZombieById = (id) => app.zombies?.find(z => z.name === id) || null;

    const handleNetMessage = (event) => {
      const msg = event.detail?.data;
      const peerId = String(event.detail?.peerId || '');
      const net = app.net;
      if(!net || !peerId || peerId === getLocalPeerId() || !msg || msg.room !== net.sessionName) return;

      if(msg.type === 'h3d-pose' && msg.v === 1) {
        if(![msg.x, msg.y, msg.z, msg.yaw].every(Number.isFinite)) return;
        const remote = acquireRemotePlayer(peerId);
        if(!remote) return;
        const prevTarget = remote.target;
        remote.target = msg;
        if(!msg.dead && prevTarget) {
          const moved = Math.hypot(msg.x - prevTarget.x, msg.z - prevTarget.z);
          if(moved > 0.015) remote.moveHoldUntil = performance.now() + 240;
        }
        if(!remote.initialized) {
          remote.pos.x = msg.x;
          remote.pos.y = msg.y;
          remote.pos.z = msg.z;
          remote.pos.yaw = msg.yaw;
          updateRemoteTransform(remote, msg.x, msg.y, msg.z, msg.yaw, false, Boolean(msg.dead));
          remote.initialized = true;
        }
        return;
      }

      if(msg.type === 'h3d-zombies' && msg.v === 1 && Array.isArray(msg.list)) {
        if(isZombieAuthority()) return; // Authority ignores incoming zombie snapshots
        for(const st of msg.list) {
          const z = findZombieById(st.id);
          if(z) z.applyNetState(st);
        }
        return;
      }

      if(msg.type === 'h3d-zombie-hit' && msg.v === 1) {
        if(!isZombieAuthority()) return;
        const z = findZombieById(msg.id);
        const dmg = Number(msg.damage);
        if(z && Number.isFinite(dmg) && dmg > 0 && dmg <= 50) {
          z.takeDamage(dmg, {fromRemote: false, killerId: peerId});
        }
        return;
      }

      if(msg.type === 'h3d-zombie-event' && msg.v === 1) {
        const z = findZombieById(msg.id);
        if(!z) return;
        if(msg.kind === 'die' && !z.isDead) {
          z.die({broadcast: false, killerId: msg.killerId || null});
          app.matrixSounds.play('zombiedead');
        } else if(msg.kind === 'respawn' && [msg.x, msg.y, msg.z].every(Number.isFinite)) {
          z.respawnAt(msg.x, msg.y, msg.z);
        }
        return;
      }

      if(msg.type === 'h3d-zombie-attack' && msg.v === 1) {
        if(msg.targetId === getLocalPeerId() && !app.player?.isDead && !app.player?.immune) {
          const dmg = Number(msg.damage);
          if(Number.isFinite(dmg) && dmg > 0 && dmg <= 100) {
            app.matrixSounds.play('zombie2');
            app.player.takeDamage(dmg);
            app.energy.setValue(app.player.energy);
          }
        }
        return;
      }

      if(msg.type === 'h3d-shot' && msg.v === 1) {
        app.matrixSounds.play('shot');
        const shooter = remotePlayers.get(peerId);
        if(shooter) shooter.muzzleUntil = performance.now() + 90;
        return;
      }

      if(msg.type === 'h3d-chat' && msg.v === 1) {
        const text = sanitizeChatMessage(msg.text);
        if(!text) return;
        const sender = sanitizeChatName(msg.name || peerId.slice(0, 8));
        chatUI?.pushMessage(sender, text, false);
      }
    };

    const handleNetReady = (event) => {
      if(event.detail?.room && app.net && event.detail.room !== app.net.sessionName) return;
      netConnecting = false;
      startNetTimers();
      updatePeerLabel();
      chatUI?.updateStatus();
    };

    const handlePeerReady = () => {
      updatePeerLabel();
      chatUI?.updateStatus();
      publishLocalPose();
      publishZombieSnapshot();
    };

    const handlePeerLeft = (event) => {
      parkRemotePlayer(String(event.detail?.connectionId || ''));
      updatePeerLabel();
      chatUI?.updateStatus();
    };

    const handleNetLeft = () => {
      disconnectMultiplayer();
    };

    const handleNetDisconnected = () => {
      disconnectMultiplayer();
    };

    addEventListener('webrtc-message', handleNetMessage);
    addEventListener('net-ready', handleNetReady);
    addEventListener('webrtc-peer-ready', handlePeerReady);
    addEventListener('connectionDestroyed', handlePeerLeft);
    addEventListener('net-left', handleNetLeft);
    addEventListener('net-disconnected', handleNetDisconnected);

    const remotePlayerUpdater = {
      update: (now) => {
        const tNow = Number.isFinite(now) && now > 0 ? now : performance.now() * 0.001;
        const delta = Math.max(0.001, Math.min(0.1, tNow - lastRemoteUpdate));
        lastRemoteUpdate = tNow;
        const blend = Math.min(1, delta * 16);
        const nowMs = performance.now();
        for(const remote of remotePlayers.values()) {
          if(!remote.target) continue;
          const t = remote.target;
          if(t.dead) {
            setRemoteSoldierAnim(remote, SOLDIER_ANIMS.dead, 1000);
            updateRemoteTransform(remote, remote.pos.x, remote.pos.y, remote.pos.z, remote.pos.yaw, false, true);
            continue;
          }
          const jumpDist = Math.hypot(t.x - remote.pos.x, t.y - remote.pos.y, t.z - remote.pos.z);
          if(jumpDist > 6) {
            remote.pos.x = t.x;
            remote.pos.y = t.y;
            remote.pos.z = t.z;
            remote.pos.yaw = t.yaw;
          } else {
            remote.pos.x += (t.x - remote.pos.x) * blend;
            remote.pos.y += (t.y - remote.pos.y) * blend;
            remote.pos.z += (t.z - remote.pos.z) * blend;
            remote.pos.yaw += angleDeltaDeg(remote.pos.yaw || 0, t.yaw) * blend;
          }
          const desiredAnim = nowMs < remote.moveHoldUntil ? SOLDIER_ANIMS.walk : SOLDIER_ANIMS.idle;
          setRemoteSoldierAnim(remote, desiredAnim, 1000);
          const showFlash = remote.muzzleUntil > nowMs;
          updateRemoteTransform(remote, remote.pos.x, remote.pos.y, remote.pos.z, remote.pos.yaw, showFlash, false);
        }
      }
    };
    app.autoUpdate.push(remotePlayerUpdater);

    // Top-left multiplayer HUD (Connect/Status button + Disconnect button when connected)
    netHud = document.createElement('div');
    netHud.id = 'net-hud';
    Object.assign(netHud.style, {
      position: 'fixed',
      left: mobile ? 'max(8px, env(safe-area-inset-left))' : '16px',
      top: mobile ? 'max(8px, env(safe-area-inset-top))' : '12px',
      zIndex: '10000',
      display: 'flex',
      alignItems: 'stretch',
      gap: '4px'
    });

    netButton = document.createElement('button');
    netButton.type = 'button';
    Object.assign(netButton.style, {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: '2px',
      padding: mobile ? '5px 8px' : '7px 12px',
      color: '#00ffff',
      background: 'rgba(10, 14, 20, 0.92)',
      border: '2px solid #00ffff',
      borderRadius: '10px',
      boxShadow: '0 0 12px rgba(0, 255, 255, 0.2)',
      cursor: 'pointer',
      textAlign: 'left',
      maxWidth: mobile ? '106px' : '240px',
      fontFamily: "'Orbitron', system-ui, sans-serif",
      letterSpacing: '0.6px',
      boxSizing: 'border-box'
    });

    netButtonTitleEl = document.createElement('span');
    Object.assign(netButtonTitleEl.style, {
      fontSize: mobile ? '9px' : '11px',
      fontWeight: '700',
      lineHeight: '1.15',
      color: '#00ffff',
      whiteSpace: 'nowrap'
    });

    netButtonInfoEl = document.createElement('span');
    Object.assign(netButtonInfoEl.style, {
      fontSize: mobile ? '8px' : '9px',
      fontWeight: '500',
      lineHeight: '1.2',
      color: '#aefefe',
      opacity: '0.92',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      maxWidth: '100%',
      fontFamily: 'system-ui, sans-serif',
      letterSpacing: '0.2px'
    });

    netButton.appendChild(netButtonTitleEl);
    netButton.appendChild(netButtonInfoEl);

    netDisconnectBtn = document.createElement('button');
    netDisconnectBtn.type = 'button';
    netDisconnectBtn.textContent = mobile ? 'D' : 'DISCONNECT';
    netDisconnectBtn.title = 'Disconnect from WebRTC multiplayer session';
    Object.assign(netDisconnectBtn.style, {
      display: 'none',
      alignItems: 'center',
      justifyContent: 'center',
      padding: mobile ? '0 8px' : '0 11px',
      color: '#ff6b6b',
      background: 'rgba(28, 10, 14, 0.92)',
      border: '2px solid #ff5555',
      borderRadius: '10px',
      boxShadow: '0 0 10px rgba(255, 85, 85, 0.2)',
      cursor: 'pointer',
      fontFamily: "'Orbitron', system-ui, sans-serif",
      fontSize: mobile ? '9px' : '10px',
      fontWeight: '700',
      letterSpacing: '0.6px',
      boxSizing: 'border-box',
      minWidth: mobile ? '26px' : 'auto'
    });

    const onDisconnect = (e) => {
      e.stopPropagation();
      e.preventDefault();
      disconnectMultiplayer();
    };
    netDisconnectBtn.addEventListener('click', onDisconnect);
    netDisconnectBtn.addEventListener('pointerdown', onDisconnect);

    netHud.appendChild(netButton);
    netHud.appendChild(netDisconnectBtn);
    updatePeerLabel();

    chatUI = createPublicChat({
      getNetInfo: () => ({
        connected: Boolean(getLocalPeerId()),
        peers: app.net?.getPeers?.().length || 0
      }),
      onSend: (text) => {
        const clean = sanitizeChatMessage(text);
        if(!clean) return false;
        const sender = sanitizeChatName(getShortPeerId() || app.player?.name || 'You');
        chatUI.pushMessage(sender, clean, true);
        if(getLocalPeerId() && app.net?.send) {
          app.net.send({
            type: 'h3d-chat',
            v: 1,
            room: app.net.sessionName,
            name: sender,
            text: clean
          });
        }
        return true;
      }
    });

    const aboutUI = createAboutUI();
    window.addEventListener('openAboutPopup', () => aboutUI?.open());

    const hideBroadcastPanel = () => {
      const panel = document.getElementById('matrix-net');
      if(panel) panel.style.setProperty('display', 'none', 'important');
    };
    hideBroadcastPanel();

    const watchJoinResult = (startedAt) => {
      if(!netConnecting) return;
      if(getLocalPeerId()) {
        netConnecting = false;
        updatePeerLabel();
        return;
      }
      const joinBtn = document.getElementById('join-btn');
      if((joinBtn && !joinBtn.disabled && joinBtn.textContent === 'Join!') || (Date.now() - startedAt > 11000)) {
        netConnecting = false;
        updatePeerLabel();
        return;
      }
      setTimeout(() => watchJoinResult(startedAt), 250);
    };

    const triggerDirectJoin = (attempt = 0) => {
      hideBroadcastPanel();
      if(getLocalPeerId()) {
        netConnecting = false;
        updatePeerLabel();
        return;
      }
      const joinBtn = document.getElementById('join-btn');
      if(joinBtn) {
        joinBtn.click();
        setTimeout(() => watchJoinResult(Date.now()), 300);
        return;
      }
      if(attempt < 40) {
        setTimeout(() => triggerDirectJoin(attempt + 1), 50);
        return;
      }
      if(app.net?.joinSession) {
        app.net.joinSession().catch(() => {
          netConnecting = false;
          updatePeerLabel();
        });
      } else {
        netConnecting = false;
        updatePeerLabel();
      }
    };

    const disconnectMultiplayer = () => {
      stopNetTimers();
      if(app.net) {
        try {
          app.net.leaveSession?.();
        } catch(_) {}
        app.net.id = null;
        app.net.closed = true;
        app.net = null;
      }
      netConnecting = false;
      remotePlayers.forEach((_, id) => parkRemotePlayer(id));
      updatePeerLabel();
      chatUI?.updateStatus();
      window.dispatchEvent(new CustomEvent('topButtonsRepositioned'));
    };

    const connectMultiplayer = () => {
      hideBroadcastPanel();
      if(getLocalPeerId() || netConnecting) return;
      netConnecting = true;
      updatePeerLabel();
      if(!app.net) {
        app.net = activateNet2({
          backend: 'webrtc',
          sessionName: multiplayerDefaults.room,
          signalingUrl: multiplayerDefaults.signalingUrl,
          media: false
        });
      }
      triggerDirectJoin(0);
    };

    netButton.addEventListener('click', () => {
      connectMultiplayer();
    });
    document.body.appendChild(netHud);

    // Auto-connect to WebRTC multiplayer co-op room on launch
    setTimeout(() => {
      connectMultiplayer();
    }, 350);

    app.multiplayer = {
      options: {...multiplayerDefaults},
      connect: connectMultiplayer,
      disconnect: disconnectMultiplayer,
      leave: disconnectMultiplayer,
      isAuthority: isZombieAuthority,
      getPeers: () => app.net?.getPeers?.() || [],
      dispose: () => {
        disconnectMultiplayer();
        removeEventListener('webrtc-message', handleNetMessage);
        removeEventListener('net-ready', handleNetReady);
        removeEventListener('webrtc-peer-ready', handlePeerReady);
        removeEventListener('connectionDestroyed', handlePeerLeft);
        removeEventListener('net-left', handleNetLeft);
        removeEventListener('net-disconnected', handleNetDisconnected);
        const idx = app.autoUpdate.indexOf(remotePlayerUpdater);
        if(idx !== -1) app.autoUpdate.splice(idx, 1);
        netHud?.remove();
      }
    };

    const damageZombie = (zombie, amount) => {
      if(!zombie) return;
      zombie.takeDamage(amount);
    };

    downloadMeshes({
      cube: './res/meshes/blender/cube.obj',
      ball: './res/meshes/blender/sphepe-mob.obj',
      armor: './res/meshes/obj/armor.obj',
      energyItem: './res/meshes/obj/energy-cube.obj',
      hang2: './res/meshes/obj/modelpack19/hang2/hang2.obj',
      ammo: './res/meshes/obj/ammo.obj'
    }, async (m) => {
      meshesRef = m;

      if(isMobile() === true) {
        // Show and configure the engine's MobileDOM WASD pad and action buttons with customizable layout
        const getMobileLayout = () => localStorage.getItem('settingsMobileLayout') || 'standard';

        const layoutMobileControls = () => {
          const pad = byId('mobileControls');
          const fireBtn = byId('mobile-fire-btn');
          const jumpBtn = byId('mobile-jump-btn');
          if(!pad) return;
          const minDim = Math.min(window.innerWidth, window.innerHeight);
          const padBtnSize = Math.max(46, Math.min(58, Math.floor((minDim - 48) / 6.2)));
          const isSwapped = getMobileLayout() === 'swapped';

          Object.assign(pad.style, {
            display: 'grid',
            visibility: 'visible',
            pointerEvents: 'auto',
            left: isSwapped ? 'auto' : 'max(12px, env(safe-area-inset-left))',
            right: isSwapped ? 'max(12px, env(safe-area-inset-right))' : 'auto',
            bottom: 'max(14px, env(safe-area-inset-bottom))',
            width: `${padBtnSize * 3 + 8}px`,
            gridTemplateColumns: `repeat(3, ${padBtnSize}px)`,
            gridTemplateRows: `repeat(2, ${padBtnSize}px)`,
            gap: '4px',
            zIndex: '9998'
          });
          Array.from(pad.children).forEach((btn) => {
            btn.style.width = `${padBtnSize}px`;
            btn.style.height = `${padBtnSize}px`;
            btn.style.fontSize = `${Math.round(padBtnSize * 0.4)}px`;
            btn.style.borderRadius = `${Math.round(padBtnSize * 0.22)}px`;
            btn.style.color = '#ffffff';
            btn.style.border = '2px solid rgba(0, 255, 255, 0.55)';
            btn.style.background = 'rgba(10, 16, 24, 0.52)';
          });

          if(fireBtn) {
            Object.assign(fireBtn.style, {
              left: isSwapped ? 'max(14px, env(safe-area-inset-left))' : 'auto',
              right: isSwapped ? 'auto' : 'max(14px, env(safe-area-inset-right))',
              bottom: 'max(18px, env(safe-area-inset-bottom))'
            });
          }

          if(jumpBtn) {
            Object.assign(jumpBtn.style, {
              left: isSwapped ? 'calc(max(14px, env(safe-area-inset-left)) + 90px)' : 'auto',
              right: isSwapped ? 'auto' : 'calc(max(14px, env(safe-area-inset-right)) + 90px)',
              bottom: 'max(22px, env(safe-area-inset-bottom))'
            });
          }
        };

        window.addEventListener('mobileLayoutChanged', layoutMobileControls);

        let fireHoldTimer = null;
        const stopFireHold = () => {
          if(fireHoldTimer !== null) {
            clearInterval(fireHoldTimer);
            fireHoldTimer = null;
          }
        };
        const fireBtn = MobileDOM.addButton("FIRE", () => {
          fire();
          stopFireHold();
          fireHoldTimer = setInterval(() => fire(), 190);
        }, stopFireHold, {
          id: 'mobile-fire-btn',
          width: 78,
          height: 78,
          fontSize: '14px',
          color: '#ffdddd',
          borderRadius: '50%',
          left: 75,
          bottom: 4
        });
        Object.assign(fireBtn.style, {
          background: 'rgba(220, 38, 38, 0.55)',
          border: '2px solid rgba(255, 90, 90, 0.9)',
          boxShadow: '0 0 16px rgba(255, 50, 50, 0.35)',
          fontWeight: '700',
          letterSpacing: '1px',
          zIndex: '9998'
        });

        const jumpBtn = MobileDOM.addButton("JUMP", () => {
          if(app.collisionSystem?._onGround) {
            app.collisionSystem._gravityAcc = cam.jumpForce ?? 0.13;
            app.collisionSystem._onGround = false;
            cam._dirty = true;
            cam._dirtyAngle = true;
          }
        }, undefined, {
          id: 'mobile-jump-btn',
          width: 60,
          height: 60,
          fontSize: '12px',
          color: '#ccffff',
          borderRadius: '50%',
          left: 55,
          bottom: 4
        });
        Object.assign(jumpBtn.style, {
          background: 'rgba(0, 188, 212, 0.38)',
          border: '2px solid rgba(0, 255, 255, 0.75)',
          boxShadow: '0 0 12px rgba(0, 255, 255, 0.25)',
          fontWeight: '700',
          letterSpacing: '0.6px',
          zIndex: '9998'
        });

        layoutMobileControls();

        const syncMobileViewport = () => {
          if(app.canvas) {
            app.canvas.style.width = `${window.innerWidth}px`;
            app.canvas.style.height = `${window.innerHeight}px`;
          }
          cam.aspect = window.innerWidth / Math.max(1, window.innerHeight);
          cam.setProjection((2 * Math.PI) / 5, cam.aspect, 0.3, 200);
          layoutMobileControls();
        };
        window.addEventListener('resize', syncMobileViewport);
        window.addEventListener('orientationchange', () => setTimeout(syncMobileViewport, 150));
      }

      // ─── Complex Interconnected Map (using core MapCreator) ───
      const mc = new MapCreator(app, m, app.collisionSystem, {
        wallTexture: './res/textures/shooter/metal-block.webp',
        floorTexture: './res/textures/shooter/metal-block-brown.webp',
        ceilTexture: './res/textures/blankgray2.webp',
        shadowsCast: true,
        pillarDecoration: true,
        pillarsFlame: false
      }, mapParams);

      // 1. South Start Room (player spawns here — flush overlap with main_arena at z=15.6..16.0)
      mc.createRoom({
        origin: {x: 0, y: 0, z: 20.6},
        width: 10, depth: 10, height: 4,
        doors: ['+x', '-z'],
        doorWidth: 3.4,
        roof: true,
        uvShema: [8, 8],
        tag: 'start_room'
      });

      // 2. South-East Escape Tunnel -> Watchtower Room (0.4m overlap into both walls)
      mc.createTunnel({
        from: {x: 4.6, y: 0, z: 20.6},
        to: {x: 28.4, y: 0, z: 20.6},
        width: 3.8,
        height: 3.2,
        roof: true,
        tag: 'south_east_tunnel'
      });

      mc.createRoom({
        origin: {x: 33, y: 0, z: 20.6},
        width: 10, depth: 10, height: 3.8,
        doors: ['-x', '-z'],
        doorWidth: 3.4,
        roof: true,
        uvShema: [8, 8],
        tag: 'south_watch_room'
      });

      // Connects south_watch_room (-z) directly into east_bunker (+z) — no dead doorways
      mc.createTunnel({
        from: {x: 33, y: 0, z: 8.6},
        to: {x: 33, y: 0, z: 16.0},
        width: 4.0,
        height: 3.2,
        roof: false,
        tag: 'east_south_link'
      });

      // 3. Central Fight Arena (hub connecting all 4 wings)
      mc.createFightArena({
        origin: {x: 0, y: 0, z: 0},
        width: 32, depth: 32,
        wallHeight: 3.0,
        pillars: 16, pillarH: 4.5,
        covers: 6,
        roof: false,
        doors: ['-x', '+x', '+z', '-z'],
        uvShema: [10, 10],
        tag: 'main_arena'
      });

      // Wider stairs so both players and zombies climb easily side-by-side
      mc.createStairs({
        origin: {x: -6, y: 0, z: 2},
        axis: 'z',
        steps: 8,
        stepW: 4.8,
        stepH: 0.35,
        stepD: 0.9,
        walls: true,
        uvShema: [4, 6],
        tag: 'stairs_up'
      });

      // 4. East Wing: Corridor -> East Bunker -> North Flank -> NE Corner -> Crypt Link
      mc.createTunnel({
        from: {x: 15.6, y: 0, z: 0},
        to: {x: 26.4, y: 0, z: 0},
        width: 4.0,
        height: 3.2,
        roof: true,
        tag: 'east_tunnel'
      });

      mc.createFightArena({
        origin: {x: 33, y: 0, z: 0},
        width: 14, depth: 18,
        wallHeight: 3.4,
        pillars: 4, pillarH: 3.4,
        covers: 4,
        roof: true,
        doors: ['-x', '-z', '+z'],
        uvShema: [6, 8],
        tag: 'east_bunker'
      });

      // roof: false avoids core MapCreator createTunnel Z-axis roof dimension swap
      mc.createTunnel({
        from: {x: 33, y: 0, z: -8.6},
        to: {x: 33, y: 0, z: -31.4},
        width: 4.0,
        height: 3.2,
        roof: false,
        tag: 'east_flank_tunnel'
      });

      // Sealed NE corner room joining east_flank_tunnel and east_crypt_link seamlessly
      mc.createRoom({
        origin: {x: 33, y: 0, z: -34},
        width: 6, depth: 6, height: 3.4,
        doors: ['-x', '+z'],
        doorWidth: 3.5,
        roof: true,
        uvShema: [5, 5],
        tag: 'ne_corner'
      });

      mc.createTunnel({
        from: {x: 12.6, y: 0, z: -34},
        to: {x: 30.4, y: 0, z: -34},
        width: 4.0,
        height: 3.2,
        roof: true,
        tag: 'east_crypt_link'
      });

      // 5. North Crypt Arena (open-air combat hall with wide stairs + Mutant boss)
      mc.createTunnel({
        from: {x: 0, y: 0, z: -15.6},
        to: {x: 0, y: 0, z: -24.4},
        width: 4.2,
        height: 3.2,
        roof: false,
        tag: 'north_link_tunnel'
      });

      mc.createFightArena({
        origin: {x: 0, y: 0, z: -34},
        width: 26, depth: 20,
        wallHeight: 3.5,
        pillars: 9, pillarH: 4.5,
        covers: 5,
        roof: false,
        doors: ['+z', '+x'],
        uvShema: [8, 8],
        tag: 'north_crypt'
      });

      mc.createStairs({
        origin: {x: -9, y: 0, z: -38},
        axis: 'x',
        steps: 7,
        stepW: 4.6,
        stepH: 0.35,
        stepD: 0.9,
        walls: true,
        uvShema: [4, 5],
        tag: 'crypt_stairs'
      });

      // 6. West Wing: Entry Tunnel meets top step of stair_lvl0 (-33.9, y=-0.1) -> 2-Level DFS Maze
      mc.createTunnel({
        from: {x: -34.2, y: 0, z: 0},
        to: {x: -15.6, y: 0, z: 0},
        width: 4.0,
        height: 3.2,
        roof: true,
        tag: 'entry_tunnel'
      });

      mc.createMultiLevelMaze({
        origin: {x: -65.3, y: -3.3, z: -22},
        levels: 2,
        mazeSize: 13,
        spacing: 2,
        wallHeight: 3,
        levelGap: 1,
        stairSteps: 8,
        roofLevels: true
      });

      // 7. Vertical Expansion: 3 Connected Upper Floors above Start Room
      // Extends existing stairs_up (top at x=-6, y=2.8, z=9.2) straight up to Floor 1
      mc.createStairs({
        origin: {x: -6, y: 2.8, z: 9.2},
        axis: 'z',
        steps: 4,
        stepW: 4.8,
        stepH: 0.35,
        stepD: 0.9,
        walls: true,
        uvShema: [4, 4],
        tag: 'stairs_to_floor1'
      });

      // Landing bridge flush with stairs_to_floor1 top (4.2) and sky_floor_1 floor (top 4.3)
      mc._block(
        mc._id('sky_f1_landing'),
        {x: -3.2, y: 4.175, z: 13.3},
        [10.8, 0.25, 2.2],
        mc._floorTex, 'standard', true, 0.1, 'floor', [4, 2]
      );
      mc._block(
        mc._id('sky_f1_guard_n'),
        {x: -0.6, y: 4.85, z: 12.15},
        [5.6, 1.1, 0.25],
        mc._wallTex, 'standard', true, 0.3
      );
      mc._block(
        mc._id('sky_f1_guard_e'),
        {x: 2.25, y: 4.85, z: 12.9},
        [0.25, 1.1, 1.6],
        mc._wallTex, 'standard', true, 0.3
      );
      // Landing support columns (clear of main_arena doorways)
      mc._block(mc._id('sky_f1_land_col'), {x: -8.2, y: 2.025, z: 12.6}, [0.55, 4.05, 0.55], mc._wallTex, 'standard', true, 0.4);
      mc._block(mc._id('sky_f1_land_col'), {x: -3.8, y: 2.025, z: 12.6}, [0.55, 4.05, 0.55], mc._wallTex, 'standard', true, 0.4);

      // Floor 1 — Overlook Deck directly above start_room (floor top y=4.3)
      mc.createFightArena({
        origin: {x: 0, y: 4.2, z: 20.6},
        width: 22, depth: 14,
        wallHeight: 3.2,
        pillars: 4, pillarH: 3.2,
        covers: 4,
        roof: false,
        doors: ['-z', '+x'],
        uvShema: [8, 6],
        tag: 'sky_floor_1'
      });
      mc._block(mc._id('sky_f1_col'), {x: -10.5, y: 2.05, z: 16.2}, [0.65, 4.1, 0.65], mc._wallTex, 'standard', true, 0.4);
      mc._block(mc._id('sky_f1_col'), {x: 10.5, y: 2.05, z: 16.2}, [0.65, 4.1, 0.65], mc._wallTex, 'standard', true, 0.4);
      mc._block(mc._id('sky_f1_col'), {x: -10.5, y: 2.05, z: 27.0}, [0.65, 4.1, 0.65], mc._wallTex, 'standard', true, 0.4);
      mc._block(mc._id('sky_f1_col'), {x: 10.5, y: 2.05, z: 27.0}, [0.65, 4.1, 0.65], mc._wallTex, 'standard', true, 0.4);

      // Stair F1 -> F2 (+X climb: x=10.8..18.8, y=4.3..7.8)
      mc.createStairs({
        origin: {x: 10.8, y: 4.3, z: 20.6},
        axis: 'x',
        steps: 10,
        stepW: 4.2,
        stepH: 0.35,
        stepD: 0.8,
        walls: true,
        uvShema: [4, 6],
        tag: 'stairs_f1_to_f2'
      });

      // Floor 2 — Sky Bridge Deck above south_watch_room (floor top y=7.8)
      mc.createFightArena({
        origin: {x: 29.6, y: 7.7, z: 20.6},
        width: 22, depth: 14,
        wallHeight: 3.2,
        pillars: 4, pillarH: 3.2,
        covers: 5,
        roof: false,
        doors: ['-x', '+z'],
        uvShema: [8, 6],
        tag: 'sky_floor_2'
      });
      mc._block(mc._id('sky_f2_col'), {x: 19.2, y: 3.8, z: 14.2}, [0.75, 7.6, 0.75], mc._wallTex, 'standard', true, 0.5);
      mc._block(mc._id('sky_f2_col'), {x: 40.0, y: 3.8, z: 14.2}, [0.75, 7.6, 0.75], mc._wallTex, 'standard', true, 0.5);
      mc._block(mc._id('sky_f2_col'), {x: 19.2, y: 3.8, z: 27.0}, [0.75, 7.6, 0.75], mc._wallTex, 'standard', true, 0.5);
      mc._block(mc._id('sky_f2_col'), {x: 40.0, y: 3.8, z: 27.0}, [0.75, 7.6, 0.75], mc._wallTex, 'standard', true, 0.5);

      // Stair F2 -> F3 (+Z climb: z=27.4..35.4, y=7.8..11.3)
      mc.createStairs({
        origin: {x: 29.6, y: 7.8, z: 27.4},
        axis: 'z',
        steps: 10,
        stepW: 4.4,
        stepH: 0.35,
        stepD: 0.8,
        walls: true,
        uvShema: [4, 6],
        tag: 'stairs_f2_to_f3'
      });

      // Floor 3 — Sky Citadel Boss Deck (floor top y=11.3)
      mc.createFightArena({
        origin: {x: 29.6, y: 11.2, z: 46.2},
        width: 24, depth: 22,
        wallHeight: 3.2,
        pillars: 4, pillarH: 3.6,
        covers: 6,
        roof: false,
        doors: ['-z'],
        uvShema: [8, 8],
        tag: 'sky_floor_3'
      });
      mc._block(mc._id('sky_f3_col'), {x: 18.4, y: 5.55, z: 36.0}, [0.85, 11.1, 0.85], mc._wallTex, 'standard', true, 0.55);
      mc._block(mc._id('sky_f3_col'), {x: 40.8, y: 5.55, z: 36.0}, [0.85, 11.1, 0.85], mc._wallTex, 'standard', true, 0.55);
      mc._block(mc._id('sky_f3_col'), {x: 18.4, y: 5.55, z: 56.4}, [0.85, 11.1, 0.85], mc._wallTex, 'standard', true, 0.55);
      mc._block(mc._id('sky_f3_col'), {x: 40.8, y: 5.55, z: 56.4}, [0.85, 11.1, 0.85], mc._wallTex, 'standard', true, 0.55);

      app.gameMap = mc;

      // ─── Load GLB Models (verified animation sets) ───
      // zombie-cap.glb   -> attack, crawl, dead, idle, no_no, zombi-walking
      // zombi-crawl1.glb -> attack, crawl, dead, idle, no_no, zombi-walking
      // monster.glb      -> attack, dead, idle, salute, walk
      // soldier.glb      -> 0:FPS_DEAD, 1:FPS_WALK, 2:idle (remote player rig)
      const [glbCap, glbCrawl, glbMutant, glbSoldier] = await Promise.all([
        fetch('./res/meshes/glb/zombie-cap.glb').then(res => res.arrayBuffer().then(buf => uploadGLBModel(buf, app.device))),
        fetch('./res/meshes/glb/zombi-crawl1.glb').then(res => res.arrayBuffer().then(buf => uploadGLBModel(buf, app.device))),
        fetch('./res/meshes/glb/monster.glb').then(res => res.arrayBuffer().then(buf => uploadGLBModel(buf, app.device))),
        fetch(REMOTE_SOLDIER_GLB_PATH).then(res => res.arrayBuffer().then(buf => uploadGLBModel(buf, app.device)))
      ]);
      glbSoldierRef = glbSoldier;

      const makeZombieOpts = (name, modelKey, archetype, position, data) => ({
        core: app,
        name,
        modelKey,
        archetypes: [archetype],
        position,
        data,
        isAuthority: isZombieAuthority,
        getTargetPlayers,
        onDamageRequest: (zombie, amount) => {
          if(app.net?.send) {
            app.net.send({
              type: 'h3d-zombie-hit',
              v: 1,
              room: app.net.sessionName,
              id: zombie.name,
              damage: amount,
              attackerId: getLocalPeerId()
            });
          }
        },
        onAttackTarget: (targetId, damage, zombieId) => {
          if(app.net?.send) {
            app.net.send({
              type: 'h3d-zombie-attack',
              v: 1,
              room: app.net.sessionName,
              targetId,
              damage,
              zombieId
            });
          }
        },
        onStateEvent: (kind, zombie, extra) => {
          if(app.net?.send && (kind === 'die' || kind === 'respawn')) {
            app.net.send({
              type: 'h3d-zombie-event',
              v: 1,
              room: app.net.sessionName,
              kind,
              id: zombie.name,
              ...extra
            });
          }
        }
      });

      app.zombies = [
        // Main Arena — walkers + crawlers (9)
        new Zombi(makeZombieOpts('zombi-cap0', 'zombie-cap', 'zombie', {x: 0, y: 0.2, z: -8}, glbCap)),
        new Zombi(makeZombieOpts('zombi-cap1', 'zombie-cap', 'zombie', {x: -6.5, y: 0.2, z: -10}, glbCap)),
        new Zombi(makeZombieOpts('zombi-cap2', 'zombie-cap', 'zombie', {x: 10.5, y: 0.2, z: -7.5}, glbCap)),
        new Zombi(makeZombieOpts('zombi-cap3', 'zombie-cap', 'zombie', {x: -11.0, y: 0.2, z: -2.0}, glbCap)),
        new Zombi(makeZombieOpts('zombi-cap4', 'zombie-cap', 'zombie', {x: 9.0, y: 0.2, z: 7.5}, glbCap)),
        new Zombi(makeZombieOpts('zombi-cap-crawl0', 'zombie-cap', 'zombie-crawl', {x: 6.0, y: 0.1, z: -5.5}, glbCap)),
        new Zombi(makeZombieOpts('zombi-crawl0', 'zombi-crawl1', 'zombie-crawl', {x: 4.5, y: 0.1, z: -11}, glbCrawl)),
        new Zombi(makeZombieOpts('zombi-crawl1', 'zombi-crawl1', 'zombie-crawl', {x: -2.0, y: 0.1, z: -12}, glbCrawl)),
        new Zombi(makeZombieOpts('zombi-crawl2', 'zombi-crawl1', 'zombie-crawl', {x: 1.5, y: 0.1, z: -2.5}, glbCrawl)),

        // East Bunker & Corridor (6)
        new Zombi(makeZombieOpts('zombi-cap-east0', 'zombie-cap', 'zombie', {x: 31, y: 0.2, z: 2}, glbCap)),
        new Zombi(makeZombieOpts('zombi-cap-east1', 'zombie-cap', 'zombie', {x: 36, y: 0.2, z: -3}, glbCap)),
        new Zombi(makeZombieOpts('zombi-crawl-east0', 'zombi-crawl1', 'zombie-crawl', {x: 28, y: 0.1, z: -4}, glbCrawl)),
        new Zombi(makeZombieOpts('zombi-crawl-east1', 'zombi-crawl1', 'zombie-crawl', {x: 35, y: 0.1, z: 5}, glbCrawl)),
        new Zombi(makeZombieOpts('zombi-cap-east-crawl', 'zombie-cap', 'zombie-crawl', {x: 33, y: 0.1, z: -20}, glbCap)),
        new Zombi(makeZombieOpts('zombi-crawl-east2', 'zombi-crawl1', 'zombie-crawl', {x: 22, y: 0.1, z: -34}, glbCrawl)),

        // North Crypt Arena — Mutant boss + walkers + crawlers (6)
        new Zombi(makeZombieOpts('mutant-crypt0', 'mutant', 'mutant', {x: 0, y: 0.2, z: -36}, glbMutant)),
        new Zombi(makeZombieOpts('zombi-cap-crypt0', 'zombie-cap', 'zombie', {x: 6, y: 0.2, z: -32}, glbCap)),
        new Zombi(makeZombieOpts('zombi-cap-crypt1', 'zombie-cap', 'zombie', {x: -7, y: 0.2, z: -35}, glbCap)),
        new Zombi(makeZombieOpts('zombi-crawl-crypt0', 'zombi-crawl1', 'zombie-crawl', {x: -5, y: 0.1, z: -31}, glbCrawl)),
        new Zombi(makeZombieOpts('zombi-crawl-crypt1', 'zombi-crawl1', 'zombie-crawl', {x: 4, y: 0.1, z: -39}, glbCrawl)),
        new Zombi(makeZombieOpts('zombi-crawl-crypt2', 'zombi-crawl1', 'zombie-crawl', {x: 0, y: 0.1, z: -27}, glbCrawl)),

        // South-East Watchtower & Tunnel (2)
        new Zombi(makeZombieOpts('zombi-crawl-watch0', 'zombi-crawl1', 'zombie-crawl', {x: 33, y: 0.1, z: 20.6}, glbCrawl)),
        new Zombi(makeZombieOpts('zombi-cap-watch0', 'zombie-cap', 'zombie', {x: 18, y: 0.2, z: 20.6}, glbCap)),

        // West Entry Tunnel & Multi-Level Maze (5)
        new Zombi(makeZombieOpts('zombi-cap-tunnel0', 'zombie-cap', 'zombie', {x: -25, y: 0.2, z: 0}, glbCap)),
        new Zombi(makeZombieOpts('zombi-c-maze0', 'zombi-crawl1', 'zombie-crawl', {x: -44.79, y: 1.1, z: -0.29}, glbCrawl)),
        new Zombi(makeZombieOpts('zombi-c-maze1', 'zombi-crawl1', 'zombie-crawl', {x: -44.14, y: 1.1, z: -21.38}, glbCrawl)),
        new Zombi(makeZombieOpts('zombi-c-maze2', 'zombi-crawl1', 'zombie-crawl', {x: -57.5, y: -2.5, z: -12.0}, glbCrawl)),
        new Zombi(makeZombieOpts('zombi-cap-maze0', 'zombie-cap', 'zombie', {x: -50.0, y: -2.5, z: -8.0}, glbCap)),

        // Upper Floor 1 — Overlook Deck above Start Room (y top=4.3) (4)
        new Zombi(makeZombieOpts('zombi-cap-f1-0', 'zombie-cap', 'zombie', {x: -4.0, y: 4.5, z: 21.5}, glbCap)),
        new Zombi(makeZombieOpts('zombi-cap-f1-1', 'zombie-cap', 'zombie', {x: 5.0, y: 4.5, z: 18.5}, glbCap)),
        new Zombi(makeZombieOpts('zombi-crawl-f1-0', 'zombi-crawl1', 'zombie-crawl', {x: 1.0, y: 4.4, z: 24.5}, glbCrawl)),
        new Zombi(makeZombieOpts('zombi-crawl-f1-1', 'zombi-crawl1', 'zombie-crawl', {x: 7.5, y: 4.4, z: 22.0}, glbCrawl)),

        // Upper Floor 2 — Sky Bridge Deck (y top=7.8) (3)
        new Zombi(makeZombieOpts('mutant-f2-0', 'mutant', 'mutant', {x: 31.0, y: 8.0, z: 20.6}, glbMutant)),
        new Zombi(makeZombieOpts('zombi-cap-f2-0', 'zombie-cap', 'zombie', {x: 24.5, y: 8.0, z: 18.0}, glbCap)),
        new Zombi(makeZombieOpts('zombi-crawl-f2-0', 'zombi-crawl1', 'zombie-crawl', {x: 34.5, y: 7.9, z: 24.0}, glbCrawl)),

        // Upper Floor 3 — Sky Citadel Boss Deck (y top=11.3) (5)
        new Zombi(makeZombieOpts('mutant-f3-boss', 'mutant', 'mutant', {x: 29.6, y: 11.5, z: 48.0}, glbMutant)),
        new Zombi(makeZombieOpts('zombi-cap-f3-0', 'zombie-cap', 'zombie', {x: 22.5, y: 11.5, z: 44.0}, glbCap)),
        new Zombi(makeZombieOpts('zombi-cap-f3-1', 'zombie-cap', 'zombie', {x: 36.5, y: 11.5, z: 44.0}, glbCap)),
        new Zombi(makeZombieOpts('zombi-crawl-f3-0', 'zombi-crawl1', 'zombie-crawl', {x: 25.0, y: 11.4, z: 52.5}, glbCrawl)),
        new Zombi(makeZombieOpts('zombi-crawl-f3-1', 'zombi-crawl1', 'zombie-crawl', {x: 34.5, y: 11.4, z: 52.5}, glbCrawl)),
      ];

      const light = app.lightContainer[0];
      light.setPosition(12, 85, 16);
      light.setIntensity(26);
      app.UI?.refreshVolTexProjMatrix?.();
      app.cameras.firstPersonCamera.movementSpeed = 0.066;
      app.cameras.firstPersonCamera.jumpForce = 0.13;
      app.cameras.firstPersonCamera.setPosition(0, 3.0, 20.6);
      app.collisionSystem.registerCamera(app.cameras.firstPersonCamera.position, 1.08);

      app.projectileSystem = new ProjectileSystem(app, m.ball, app.collisionSystem, {
        projectileSpeed: 0.45,
        projectileScale: 0.07,
        onHitscanHit: (hitPoint, normal, reflect, entry) => {
          const z = app.zombies.find((item) => item.name === entry.id);
          if(z && entry.group) {
            // Mutants can genuinely dodge or leap away from incoming projectiles mid-flight
            if(z.archetype === 'mutant' && z.zombie_bodies?.[0]?.position) {
              const zp = z.zombie_bodies[0].position;
              const missXZ = Math.hypot(zp.x - hitPoint.x, zp.z - hitPoint.z);
              const jumpedOver = (z._jumpOffsetY || 0) > 1.0 && zp.y > hitPoint.y + 0.6;
              if(missXZ > 1.25 || jumpedOver) return;
            }
            if(entry.group === 'enemy') damageZombie(z, 6);
            if(entry.group === 'zombi_head') damageZombie(z, 12);
          }
        },
        onProjectileHit: () => {}
      });

      if(isMobile() === false) {
        app.canvas.addEventListener("mouseup", (e) => {
          setTimeout(() => {
            if(e.button === 2) app.getCamera().setProjection((2 * Math.PI) / 5, app.getCamera().aspect, 0.3, 200);
          }, 100);
        });
      }

      app.canvas.addEventListener("ray.hit.mousedown", (e) => {
        if(e.detail.button === 2) {
          app.getCamera().setProjection((0.5 * Math.PI) / 5, app.getCamera().aspect, 0.3, 200);
          return;
        }
        fire();
      });
    }, {scale: [1, 1, 1]});

    const fire = () => {
      if(app.player.ammo < 1 || app.player.isDead) return;
      app.matrixSounds.play('shot');
      app.projectileSystem.fireProjectile();
      app.player.useAmmo(1);
      if(app.net?.send) {
        app.net.send({type: 'h3d-shot', v: 1, room: app.net.sessionName});
      }
    };
  });

  window.app = app;
};