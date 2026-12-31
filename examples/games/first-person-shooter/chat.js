import {isMobile} from '../../../src/engine/utils.js';

export const CHAT_MAX_MESSAGES = 50;
export const CHAT_MAX_LENGTH = 30;
export const CHAT_MAX_WORD_LENGTH = 20;

export function clampChatInput(raw) {
  if(typeof raw !== 'string') return '';
  const cleaned = raw
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/ {2,}/g, ' ')
    .replace(/^ /, '');
  const hasTrailingSpace = / $/.test(cleaned);
  const words = cleaned
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((w) => w.slice(0, CHAT_MAX_WORD_LENGTH));
  let out = words.join(' ');
  if(hasTrailingSpace && out.length > 0 && out.length < CHAT_MAX_LENGTH) {
    out += ' ';
  }
  return out.slice(0, CHAT_MAX_LENGTH);
}

export function sanitizeChatMessage(raw) {
  if(typeof raw !== 'string') return '';
  const words = raw
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.slice(0, CHAT_MAX_WORD_LENGTH));
  return words.join(' ').slice(0, CHAT_MAX_LENGTH).trim();
}

export function sanitizeChatName(raw) {
  if(typeof raw !== 'string') return 'Player';
  const cleaned = raw
    .replace(/[\u0000-\u001f\u007f]+/g, '')
    .trim()
    .slice(0, 12);
  return cleaned || 'Player';
}

export function createPublicChat({getNetInfo, onSend}) {
  const mobile = isMobile() === true;
  const messages = [];
  let isOpen = false;
  let unread = 0;

  // Toggle button matching NET and SETTINGS button aesthetic
  const toggleBtn = document.createElement('button');
  toggleBtn.id = 'h3d-chat-btn';
  toggleBtn.type = 'button';
  toggleBtn.classList.add('btn');
  Object.assign(toggleBtn.style, {
    position: 'fixed',
    top: mobile ? 'max(8px, env(safe-area-inset-top))' : '12px',
    right: mobile ? 'calc(max(10px, env(safe-area-inset-right)) + 98px)' : '132px',
    padding: mobile ? '8px 10px' : '10px 14px',
    fontSize: mobile ? '10px' : '11px',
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
    boxSizing: 'border-box'
  });
  toggleBtn.textContent = 'CHAT';
  document.body.appendChild(toggleBtn);

  // Chat panel
  const panel = document.createElement('div');
  panel.id = 'h3d-chat-panel';
  Object.assign(panel.style, {
    display: 'none',
    position: 'fixed',
    top: mobile ? 'calc(max(8px, env(safe-area-inset-top)) + 48px)' : '56px',
    right: mobile ? 'max(10px, env(safe-area-inset-right))' : '16px',
    left: mobile ? 'max(10px, env(safe-area-inset-left))' : 'auto',
    width: mobile ? 'auto' : '320px',
    maxHeight: mobile ? '42dvh' : '300px',
    flexDirection: 'column',
    background: 'rgba(10, 14, 20, 0.94)',
    border: '2px solid #00ffff',
    borderRadius: '10px',
    boxShadow: '0 0 18px rgba(0, 255, 255, 0.25)',
    zIndex: '10000',
    overflow: 'hidden',
    fontFamily: "'Orbitron', system-ui, sans-serif",
    boxSizing: 'border-box'
  });

  // Header
  const header = document.createElement('div');
  Object.assign(header.style, {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
    padding: '7px 10px',
    borderBottom: '1px solid rgba(0, 255, 255, 0.3)',
    background: 'rgba(0, 255, 255, 0.06)'
  });

  const titleWrap = document.createElement('div');
  Object.assign(titleWrap.style, {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    minWidth: '0'
  });

  const titleEl = document.createElement('span');
  titleEl.textContent = 'PUBLIC CHAT';
  Object.assign(titleEl.style, {
    fontSize: '10px',
    fontWeight: '700',
    color: '#00ffff',
    letterSpacing: '0.8px',
    whiteSpace: 'nowrap'
  });

  const statusEl = document.createElement('span');
  Object.assign(statusEl.style, {
    fontSize: '9px',
    fontWeight: '600',
    fontFamily: 'system-ui, sans-serif',
    color: '#aefefe',
    opacity: '0.88',
    whiteSpace: 'nowrap'
  });

  titleWrap.appendChild(titleEl);
  titleWrap.appendChild(statusEl);

  const headerRight = document.createElement('div');
  Object.assign(headerRight.style, {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  });

  const stackCountEl = document.createElement('span');
  stackCountEl.textContent = `0/${CHAT_MAX_MESSAGES}`;
  Object.assign(stackCountEl.style, {
    fontSize: '9px',
    color: '#7eeaea',
    fontFamily: 'system-ui, sans-serif',
    whiteSpace: 'nowrap'
  });

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '×';
  closeBtn.title = 'Close chat';
  Object.assign(closeBtn.style, {
    width: '22px',
    height: '22px',
    padding: '0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#00ffff',
    background: 'rgba(0, 0, 0, 0.5)',
    border: '1px solid rgba(0, 255, 255, 0.5)',
    borderRadius: '6px',
    fontSize: '14px',
    lineHeight: '1',
    cursor: 'pointer'
  });

  headerRight.appendChild(stackCountEl);
  headerRight.appendChild(closeBtn);
  header.appendChild(titleWrap);
  header.appendChild(headerRight);

  // Message list
  const listEl = document.createElement('div');
  Object.assign(listEl.style, {
    flex: '1 1 auto',
    minHeight: mobile ? '96px' : '150px',
    maxHeight: mobile ? '24dvh' : '195px',
    overflowY: 'auto',
    padding: '8px 10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    fontFamily: 'system-ui, sans-serif',
    fontSize: '12px',
    lineHeight: '1.3',
    userSelect: 'text',
    touchAction: 'pan-y'
  });

  const emptyEl = document.createElement('div');
  emptyEl.textContent = 'No messages yet.';
  Object.assign(emptyEl.style, {
    color: 'rgba(174, 254, 254, 0.5)',
    fontSize: '11px',
    textAlign: 'center',
    padding: '12px 4px'
  });
  listEl.appendChild(emptyEl);

  // Input form
  const formEl = document.createElement('form');
  Object.assign(formEl.style, {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '7px 8px',
    borderTop: '1px solid rgba(0, 255, 255, 0.3)',
    background: 'rgba(0, 0, 0, 0.45)'
  });

  const inputEl = document.createElement('input');
  inputEl.type = 'text';
  inputEl.maxLength = CHAT_MAX_LENGTH;
  inputEl.autocomplete = 'off';
  inputEl.spellcheck = false;
  inputEl.placeholder = `Message (max ${CHAT_MAX_LENGTH})...`;
  Object.assign(inputEl.style, {
    flex: '1 1 auto',
    minWidth: '0',
    height: '30px',
    padding: '0 8px',
    fontSize: mobile ? '14px' : '12px',
    fontFamily: 'system-ui, sans-serif',
    color: '#eaffff',
    background: 'rgba(10, 20, 28, 0.95)',
    border: '1px solid rgba(0, 255, 255, 0.55)',
    borderRadius: '6px',
    outline: 'none',
    boxSizing: 'border-box'
  });

  const charCountEl = document.createElement('span');
  charCountEl.textContent = `0/${CHAT_MAX_LENGTH}`;
  Object.assign(charCountEl.style, {
    fontSize: '9px',
    fontFamily: 'system-ui, sans-serif',
    color: '#7eeaea',
    minWidth: '28px',
    textAlign: 'right',
    whiteSpace: 'nowrap'
  });

  const sendBtn = document.createElement('button');
  sendBtn.type = 'submit';
  sendBtn.textContent = 'SEND';
  Object.assign(sendBtn.style, {
    height: '30px',
    padding: '0 10px',
    fontSize: '10px',
    fontWeight: '700',
    fontFamily: "'Orbitron', system-ui, sans-serif",
    letterSpacing: '0.6px',
    color: '#00ffff',
    background: 'rgba(0, 40, 48, 0.92)',
    border: '1px solid #00ffff',
    borderRadius: '6px',
    cursor: 'pointer',
    whiteSpace: 'nowrap'
  });

  formEl.appendChild(inputEl);
  formEl.appendChild(charCountEl);
  formEl.appendChild(sendBtn);

  panel.appendChild(header);
  panel.appendChild(listEl);
  panel.appendChild(formEl);
  document.body.appendChild(panel);

  const positionToggleBtn = () => {
    const settingsEl = document.getElementById('settings');
    if(!settingsEl) return;
    const rect = settingsEl.getBoundingClientRect();
    if(rect.width > 0) {
      const rightGap = Math.max(mobile ? 10 : 16, window.innerWidth - rect.left + 6);
      toggleBtn.style.right = `${Math.round(rightGap)}px`;
      toggleBtn.style.top = `${Math.round(rect.top)}px`;
      toggleBtn.style.height = `${Math.round(rect.height)}px`;
      if(!mobile) {
        panel.style.top = `${Math.round(rect.bottom + 8)}px`;
      } else {
        panel.style.top = `${Math.round(rect.bottom + 8)}px`;
      }
      window.dispatchEvent(new CustomEvent('topButtonsRepositioned'));
    }
  };

  const renderToggleLabel = () => {
    if(unread > 0 && !isOpen) {
      toggleBtn.textContent = `CHAT (${unread > 99 ? '99+' : unread})`;
      toggleBtn.style.borderColor = '#22ff99';
      toggleBtn.style.color = '#4dffb5';
      toggleBtn.style.boxShadow = '0 0 14px rgba(34, 255, 153, 0.35)';
    } else {
      toggleBtn.textContent = 'CHAT';
      toggleBtn.style.borderColor = '#00ffff';
      toggleBtn.style.color = '#00ffff';
      toggleBtn.style.boxShadow = '0 0 12px rgba(0, 255, 255, 0.2)';
    }
    positionToggleBtn();
  };

  const updateStatus = () => {
    const info = getNetInfo?.() || {connected: false, peers: 0};
    if(info.connected) {
      statusEl.textContent = `LIVE · ${info.peers} ${info.peers === 1 ? 'peer' : 'peers'}`;
      statusEl.style.color = '#4dffb5';
    } else {
      statusEl.textContent = 'OFFLINE · Connect NET';
      statusEl.style.color = '#ffaa66';
    }
    stackCountEl.textContent = `${messages.length}/${CHAT_MAX_MESSAGES}`;
  };

  const pushMessage = (sender, rawText, isLocal = false) => {
    const text = sanitizeChatMessage(rawText);
    if(!text) return false;
    const name = sanitizeChatName(sender);

    if(emptyEl.parentNode === listEl) {
      listEl.removeChild(emptyEl);
    }

    const row = document.createElement('div');
    Object.assign(row.style, {
      display: 'flex',
      alignItems: 'baseline',
      gap: '6px',
      wordBreak: 'break-word',
      padding: '3px 6px',
      borderRadius: '5px',
      background: isLocal ? 'rgba(34, 255, 153, 0.08)' : 'rgba(0, 255, 255, 0.06)',
      borderLeft: isLocal ? '2px solid #22ff99' : '2px solid #00ffff'
    });

    const nameEl = document.createElement('span');
    nameEl.textContent = `${name}:`;
    Object.assign(nameEl.style, {
      fontSize: '11px',
      fontWeight: '700',
      color: isLocal ? '#4dffb5' : '#00ffff',
      flexShrink: '0'
    });

    const textEl = document.createElement('span');
    textEl.textContent = text;
    Object.assign(textEl.style, {
      fontSize: '12px',
      color: '#f2ffff',
      flex: '1 1 auto',
      minWidth: '0'
    });

    row.appendChild(nameEl);
    row.appendChild(textEl);

    messages.push({name, text, isLocal, ts: Date.now()});
    listEl.appendChild(row);

    while(messages.length > CHAT_MAX_MESSAGES) {
      messages.shift();
      if(listEl.firstChild && listEl.firstChild !== emptyEl) {
        listEl.removeChild(listEl.firstChild);
      }
    }

    stackCountEl.textContent = `${messages.length}/${CHAT_MAX_MESSAGES}`;
    listEl.scrollTop = listEl.scrollHeight;

    if(!isOpen && !isLocal) {
      unread++;
      renderToggleLabel();
    }
    return true;
  };

  const setOpen = (next) => {
    isOpen = Boolean(next);
    panel.style.display = isOpen ? 'flex' : 'none';
    if(isOpen) {
      unread = 0;
      document.exitPointerLock?.();
      updateStatus();
      positionToggleBtn();
      listEl.scrollTop = listEl.scrollHeight;
      setTimeout(() => inputEl.focus({preventScroll: true}), 0);
    }
    renderToggleLabel();
  };

  // Prevent game controls / canvas pointer lock from interfering with chat UI
  const stopBubble = (e) => e.stopPropagation();
  ['pointerdown', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click'].forEach((evt) => {
    panel.addEventListener(evt, stopBubble);
  });
  toggleBtn.addEventListener('pointerdown', stopBubble);
  toggleBtn.addEventListener('mousedown', stopBubble);
  toggleBtn.addEventListener('touchstart', stopBubble);

  ['keydown', 'keyup', 'keypress'].forEach((evt) => {
    inputEl.addEventListener(evt, (e) => {
      e.stopPropagation();
      if(evt === 'keydown' && e.key === 'Escape') {
        setOpen(false);
        inputEl.blur();
      }
    });
  });

  inputEl.addEventListener('input', () => {
    const clamped = clampChatInput(inputEl.value);
    if(inputEl.value !== clamped) {
      const pos = Math.min(inputEl.selectionStart ?? clamped.length, clamped.length);
      inputEl.value = clamped;
      inputEl.setSelectionRange?.(pos, pos);
    }
    charCountEl.textContent = `${inputEl.value.length}/${CHAT_MAX_LENGTH}`;
  });

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const cleaned = sanitizeChatMessage(inputEl.value);
    if(!cleaned) {
      inputEl.value = '';
      charCountEl.textContent = `0/${CHAT_MAX_LENGTH}`;
      return;
    }
    const sent = onSend?.(cleaned);
    if(sent !== false) {
      inputEl.value = '';
      charCountEl.textContent = `0/${CHAT_MAX_LENGTH}`;
    }
    inputEl.focus({preventScroll: true});
  });

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!isOpen);
  });

  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(false);
  });

  addEventListener('resize', positionToggleBtn);
  addEventListener('orientationchange', positionToggleBtn);
  addEventListener('updateLang', () => setTimeout(positionToggleBtn, 0));

  updateStatus();
  renderToggleLabel();
  requestAnimationFrame(positionToggleBtn);

  return {
    pushMessage,
    updateStatus,
    setOpen,
    positionToggleBtn,
    getMessages: () => messages.slice()
  };
}
