import {isMobile} from '../../../src/engine/utils.js';

export function createAboutUI() {
  const mobile = isMobile() === true;
  let isOpen = false;

  // Backdrop overlay
  const overlay = document.createElement('div');
  overlay.id = 'h3d-about-overlay';
  Object.assign(overlay.style, {
    display: 'none',
    position: 'fixed',
    inset: '0',
    background: 'rgba(4, 8, 14, 0.78)',
    backdropFilter: 'blur(5px)',
    webkitBackdropFilter: 'blur(5px)',
    zIndex: '10002',
    alignItems: 'center',
    justifyContent: 'center',
    padding: mobile ? '10px' : '20px',
    boxSizing: 'border-box'
  });

  // Modal card
  const modal = document.createElement('div');
  modal.id = 'h3d-about-modal';
  Object.assign(modal.style, {
    width: mobile ? '100vw' : '92vw',
    maxWidth: '680px',
    maxHeight: mobile ? '94dvh' : '86dvh',
    display: 'flex',
    flexDirection: 'column',
    background: 'rgba(8, 14, 22, 0.96)',
    border: mobile ? '1px solid #00ffff' : '2px solid #00ffff',
    borderRadius: '12px',
    boxShadow: '0 0 30px rgba(0, 255, 255, 0.35)',
    overflow: 'hidden',
    boxSizing: 'border-box',
    fontFamily: "'Orbitron', system-ui, sans-serif",
    color: '#eaffff'
  });

  // Header
  const header = document.createElement('div');
  Object.assign(header.style, {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: mobile ? '10px 14px' : '14px 20px',
    borderBottom: '1px solid rgba(0, 255, 255, 0.35)',
    background: 'rgba(0, 255, 255, 0.08)'
  });

  const titleWrap = document.createElement('div');
  Object.assign(titleWrap.style, {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexWrap: 'wrap'
  });

  const title = document.createElement('span');
  title.textContent = 'HANG3D — CREDITS & ABOUT';
  Object.assign(title.style, {
    fontSize: mobile ? '13px' : '16px',
    fontWeight: '700',
    color: '#00ffff',
    letterSpacing: '1px'
  });

  const badge = document.createElement('span');
  badge.textContent = 'THE BEAST WGPU';
  Object.assign(badge.style, {
    fontSize: '9px',
    fontWeight: '700',
    padding: '2px 7px',
    borderRadius: '4px',
    background: 'rgba(0, 255, 255, 0.18)',
    border: '1px solid #00ffff',
    color: '#7eeaea',
    letterSpacing: '0.8px'
  });

  titleWrap.appendChild(title);
  titleWrap.appendChild(badge);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '×';
  closeBtn.title = 'Close';
  Object.assign(closeBtn.style, {
    width: '28px',
    height: '28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#00ffff',
    background: 'rgba(0, 0, 0, 0.5)',
    border: '1px solid rgba(0, 255, 255, 0.6)',
    borderRadius: '6px',
    fontSize: '18px',
    lineHeight: '1',
    cursor: 'pointer'
  });

  header.appendChild(titleWrap);
  header.appendChild(closeBtn);

  // Content body
  const body = document.createElement('div');
  Object.assign(body.style, {
    flex: '1 1 auto',
    overflowY: 'auto',
    padding: mobile ? '14px' : '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    fontSize: '12px',
    lineHeight: '1.5',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  });

  const cardStyle = `
    border: 1px solid rgba(0, 255, 255, 0.28);
    border-radius: 8px;
    padding: 12px 14px;
    background: rgba(10, 18, 26, 0.75);
    display: flex;
    flex-direction: column;
    gap: 6px;
  `;

  const cardTitleStyle = `
    font-family: 'Orbitron', system-ui, sans-serif;
    font-size: 13px;
    font-weight: 700;
    color: #00ffff;
    letter-spacing: 0.8px;
    display: flex;
    align-items: center;
    gap: 8px;
  `;

  const linkStyle = `
    color: #4dffb5;
    text-decoration: none;
    border-bottom: 1px dashed rgba(77, 255, 181, 0.6);
  `;

  body.innerHTML = `
    <!-- The Beast / Matrix Engine WGPU -->
    <div style="${cardStyle}">
      <div style="${cardTitleStyle}">
        <span>⚙️ CORE 3D ENGINE — THE BEAST</span>
      </div>
      <div style="color:#d4f6f6;">
        Built on <strong>Matrix Engine WGPU ("The Beast")</strong> by <strong>Nikola Lukić</strong> (<a href="https://github.com/zlatnaspirala/matrix-engine-wgpu" target="_blank" rel="noopener noreferrer" style="${linkStyle}">@zlatnaspirala</a>).
      </div>
      <div style="color:#9adede;font-size:11px;">
        High-performance WebGPU architecture featuring native render and compute pipelines, custom zero-physics kinematic collision sub-systems, raymarched volumetric cloud rendering, real-time volumetric texture projection (Spinning Gobo, Scrolling Clouds, Pulse/Flicker, Chromatic Split), bloom, HZB/SSR screen-space reflections, and dynamic application caching.
      </div>
    </div>

    <!-- Bridge Physics is Power -->
    <div style="${cardStyle}">
      <div style="${cardTitleStyle}">
        <span>⚡ BRIDGE PHYSICS IS POWER</span>
      </div>
      <div style="color:#d4f6f6;">
        The Beast features a modular multi-physics bridge architecture running high-frequency physics simulations completely decoupled from the render loop.
      </div>
      <div style="color:#9adede;font-size:11px;">
        Natively supports <strong>Ammo.js</strong>, <strong>Jolt Physics</strong>, <strong>Cannon.js</strong>, and <strong>Matter.js 2D</strong> (default in Web Worker threads). Offloading complex rigid bodies, ragdolls, vehicle mechanics, and 2D collision solvers into dedicated background Web Workers guarantees steady 60+ FPS WebGPU rendering.
      </div>
    </div>

    <!-- Mixamo -->
    <div style="${cardStyle}">
      <div style="${cardTitleStyle}">
        <span>🕺 ANIMATIONS &amp; RIGS — MIXAMO.COM</span>
      </div>
      <div style="color:#d4f6f6;">
        Character skeletal rigging, joint hierarchies, and motion capture animations powered by <a href="https://www.mixamo.com" target="_blank" rel="noopener noreferrer" style="${linkStyle}">Mixamo.com (Adobe)</a>.
      </div>
      <div style="color:#9adede;font-size:11px;">
        Includes Soldier first-person &amp; remote player animation rigs (FPS walk, idle, death sequences) and Mutant boss / zombie motion clips.
      </div>
    </div>

    <!-- Models & 3D Assets -->
    <div style="${cardStyle}">
      <div style="${cardTitleStyle}">
        <span>🧟 3D ASSETS &amp; ZOMBIES</span>
      </div>
      <div style="color:#d4f6f6;">
        Zombie archetypes, headshot sub-geometries, and weapon assets adapted from <a href="http://md2.sitters-electronics.nl" target="_blank" rel="noopener noreferrer" style="${linkStyle}">md2.sitters-electronics.nl</a> and classic FPS model libraries.
      </div>
      <div style="color:#9adede;font-size:11px;">
        Features multi-part AK-47 assault rifle, energy cubes, armor power-ups, ammo crates, and multi-tier Sky Citadel arena architecture.
      </div>
    </div>

    <!-- Music & Audio -->
    <div style="${cardStyle}">
      <div style="${cardTitleStyle}">
        <span>🎵 SOUNDTRACK &amp; AUDIO FX</span>
      </div>
      <div style="color:#d4f6f6;">
        Combat soundtrack: <strong>"Cage of Steel"</strong> (<code>cage_of_steel.mp3</code>) looping arena theme.
      </div>
      <div style="color:#9adede;font-size:11px;">
        Sound effects include authentic gunfire audio, bullet impacts, zombie roars, mutant attack sounds, feel-good pickups, and death audio.
      </div>
    </div>

    <!-- Multiplayer Networking -->
    <div style="${cardStyle}">
      <div style="${cardTitleStyle}">
        <span>🌐 WEBRTC MULTIPLAYER CO-OP (AUTO-CONNECT)</span>
      </div>
      <div style="color:#d4f6f6;">
        Peer-to-peer real-time networking with instant auto-connect via native WebRTC data channels for low-latency player pose synchronization, host-authoritative zombie AI, bullet hitscan registration, and in-game public chat.
      </div>
    </div>

    <!-- Controls & Hotkeys -->
    <div style="${cardStyle}">
      <div style="${cardTitleStyle}">
        <span>🎮 CONTROLS &amp; SHORTCUTS</span>
      </div>
      <div style="color:#d4f6f6;display:grid;grid-template-columns:repeat(auto-fit, minmax(190px, 1fr));gap:6px;font-size:11px;">
        <div><strong>W A S D:</strong> Move player</div>
        <div><strong>Mouse:</strong> Aim view</div>
        <div><strong>Left Click:</strong> Fire weapon</div>
        <div><strong>Right Click:</strong> Zoom ADS optic</div>
        <div><strong>Shift + H:</strong> Secret 100% Immunity</div>
        <div><strong>Mobile Settings:</strong> Switch Left/Right Joystick</div>
      </div>
    </div>
  `;

  // Footer
  const footer = document.createElement('div');
  Object.assign(footer.style, {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: mobile ? '10px 14px' : '12px 20px',
    borderTop: '1px solid rgba(0, 255, 255, 0.35)',
    background: 'rgba(0, 0, 0, 0.45)'
  });

  const okBtn = document.createElement('button');
  okBtn.type = 'button';
  okBtn.textContent = 'BACK TO ARENA';
  okBtn.classList.add('btn');
  Object.assign(okBtn.style, {
    padding: mobile ? '7px 14px' : '8px 18px',
    fontSize: mobile ? '11px' : '12px',
    fontWeight: '700',
    fontFamily: "'Orbitron', system-ui, sans-serif",
    color: '#00ffff',
    background: 'rgba(0, 40, 52, 0.92)',
    border: '1px solid #00ffff',
    borderRadius: '8px',
    cursor: 'pointer'
  });
  footer.appendChild(okBtn);

  modal.appendChild(header);
  modal.appendChild(body);
  modal.appendChild(footer);
  overlay.appendChild(modal);
  document.body.appendChild(overlay);

  // Top bar small "ABOUT" button
  const aboutBtn = document.createElement('button');
  aboutBtn.id = 'h3d-about-btn';
  aboutBtn.type = 'button';
  aboutBtn.classList.add('btn');
  aboutBtn.textContent = 'ABOUT';
  aboutBtn.title = 'About Hang3D & Engine Credits';
  Object.assign(aboutBtn.style, {
    position: 'fixed',
    top: mobile ? 'max(8px, env(safe-area-inset-top))' : '12px',
    right: mobile ? 'calc(max(8px, env(safe-area-inset-right)) + 120px)' : '240px',
    padding: mobile ? '6px 8px' : '10px 14px',
    fontSize: mobile ? '9px' : '11px',
    fontWeight: '700',
    fontFamily: "'Orbitron', system-ui, sans-serif",
    letterSpacing: '0.6px',
    lineHeight: '1.15',
    color: '#00ffff',
    background: 'rgba(10, 14, 20, 0.92)',
    border: '2px solid #00ffff',
    borderRadius: '10px',
    boxShadow: '0 0 12px rgba(0, 255, 255, 0.2)',
    zIndex: '10000',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    margin: '0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxSizing: 'border-box',
    transition: 'background 0.25s ease-in-out, box-shadow 0.25s ease-in-out, color 0.25s ease-in-out, transform 0.25s ease-in-out'
  });
  document.body.appendChild(aboutBtn);

  const positionAboutBtn = () => {
    const chatBtn = document.getElementById('h3d-chat-btn');
    const settingsBtn = document.getElementById('settings');
    const netHud = document.getElementById('net-hud');
    const refEl = chatBtn || settingsBtn;
    if(!refEl) return;
    const rect = refEl.getBoundingClientRect();
    if(rect.width > 0) {
      let rightGap;
      if(!mobile && chatBtn && settingsBtn) {
        const sRect = settingsBtn.getBoundingClientRect();
        const chatRight = Math.max(16, window.innerWidth - sRect.left + 6);
        const chatW = Math.max(chatBtn.offsetWidth, Math.ceil(chatBtn.getBoundingClientRect().width));
        rightGap = chatRight + chatW + 12;
      } else {
        rightGap = Math.max(mobile ? 8 : 16, window.innerWidth - rect.left + (mobile ? 4 : 12));
      }
      aboutBtn.style.right = `${Math.round(rightGap)}px`;
      aboutBtn.style.top = `${Math.round(rect.top)}px`;
      aboutBtn.style.height = `${Math.round(rect.height)}px`;

      // Prevent collision with netHud on narrow portrait screens
      if(netHud) {
        const netRect = netHud.getBoundingClientRect();
        const aboutRect = aboutBtn.getBoundingClientRect();
        if(aboutRect.left < netRect.right + 6) {
          aboutBtn.style.top = `${Math.round(rect.bottom + 6)}px`;
          const baseRight = Math.max(mobile ? 8 : 16, window.innerWidth - (settingsBtn ? settingsBtn.getBoundingClientRect().right : rect.right));
          aboutBtn.style.right = `${Math.round(baseRight)}px`;
        }
      }
    }
  };

  const setOpen = (open) => {
    isOpen = Boolean(open);
    overlay.style.display = isOpen ? 'flex' : 'none';
    if(isOpen) {
      document.exitPointerLock?.();
    }
  };

  const stopBubble = (e) => e.stopPropagation();
  ['pointerdown', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click'].forEach((evt) => {
    modal.addEventListener(evt, stopBubble);
  });
  aboutBtn.addEventListener('pointerdown', stopBubble);
  aboutBtn.addEventListener('mousedown', stopBubble);
  aboutBtn.addEventListener('touchstart', stopBubble);

  aboutBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!isOpen);
  });

  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(false);
  });

  okBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(false);
  });

  overlay.addEventListener('click', (e) => {
    if(e.target === overlay) {
      setOpen(false);
    }
  });

  window.addEventListener('keydown', (e) => {
    if(isOpen && e.key === 'Escape') {
      setOpen(false);
    }
  });

  window.addEventListener('resize', positionAboutBtn);
  window.addEventListener('orientationchange', positionAboutBtn);
  window.addEventListener('topButtonsRepositioned', positionAboutBtn);
  window.addEventListener('updateLang', () => setTimeout(positionAboutBtn, 0));

  requestAnimationFrame(positionAboutBtn);
  setTimeout(positionAboutBtn, 100);
  setTimeout(positionAboutBtn, 350);
  document.fonts?.ready?.then(positionAboutBtn);

  return {
    open: () => setOpen(true),
    close: () => setOpen(false),
    toggle: () => setOpen(!isOpen),
    reposition: positionAboutBtn
  };
}
