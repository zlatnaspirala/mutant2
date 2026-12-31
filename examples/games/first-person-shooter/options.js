import {byId, isMobile, loadTextureView} from "../../../src/engine/utils";

export function setupCanvasFilters(canvasId) {
  let canvas = document.getElementById(canvasId);
  if(canvas == null) {
    canvas = document.getElementsByTagName('canvas')[0];
  }

  const defaults = {
    blur: "0px",
    grayscale: "0%",
    brightness: "100%",
    contrast: "100%",
    saturate: "100%",
    sepia: "0%",
    invert: "0%",
    hueRotate: "0deg"
  };

  const filterState = {...defaults};

  function updateFilter() {
    if(!canvas) canvas = document.getElementsByTagName('canvas')[0];
    if(!canvas) return;
    canvas.style.filter = `
      blur(${filterState.blur})
      grayscale(${filterState.grayscale})
      brightness(${filterState.brightness})
      contrast(${filterState.contrast})
      saturate(${filterState.saturate})
      sepia(${filterState.sepia})
      invert(${filterState.invert})
      hue-rotate(${filterState.hueRotate})
    `.trim();
  }

  const bindings = {
    blurControl: "blur",
    grayscaleControl: "grayscale",
    brightnessControl: "brightness",
    contrastControl: "contrast",
    saturateControl: "saturate",
    sepiaControl: "sepia",
    invertControl: "invert",
    hueControl: "hueRotate"
  };

  Object.entries(bindings).forEach(([selectId, key]) => {
    const el = document.getElementById(selectId);
    if(!el) return;
    el.addEventListener("change", (e) => {
      filterState[key] = e.target.value;
      updateFilter();
    });
  });

  const resetBtn = document.getElementById('resetFiltersBtn');
  resetBtn?.addEventListener('click', () => {
    Object.entries(bindings).forEach(([selectId, key]) => {
      filterState[key] = defaults[key];
      const el = document.getElementById(selectId);
      if(el) el.value = defaults[key];
    });
    updateFilter();
  });

  updateFilter();
}

const sectionStyle = `
  border: 1px solid rgba(0, 255, 255, 0.35);
  border-radius: 10px;
  padding: 12px 14px;
  background: rgba(10, 16, 20, 0.78);
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const rowStyle = `
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-family: 'Orbitron', sans-serif;
  font-size: 11px;
  color: #ccffff;
`;

const headingStyle = `
  font-family: 'Orbitron', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: #00ffff;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  border-bottom: 1px solid rgba(0, 255, 255, 0.25);
  padding-bottom: 5px;
  margin-bottom: 2px;
`;

const sliderWrapStyle = `
  display: flex;
  align-items: center;
  gap: 8px;
  width: 58%;
`;

const valueStyle = `
  min-width: 38px;
  text-align: right;
  color: #00ffee;
  font-size: 11px;
`;

const toggleHTML = (id, label, checked = false) => `
  <div style="${rowStyle}">
    <span>${label}</span>
    <label class="switch" style="transform:scale(0.82);transform-origin:right center;">
      <input id="${id}" type="checkbox" ${checked ? 'checked' : ''}>
      <span class="sliderSwitch round"></span>
    </label>
  </div>
`;

const sliderHTML = (id, label, min, max, step, value) => `
  <div style="${rowStyle}">
    <span>${label}</span>
    <div style="${sliderWrapStyle}">
      <input id="${id}" class="slider" type="range" min="${min}" max="${max}" step="${step}" value="${value}" style="height:8px;">
      <span id="${id}Val" style="${valueStyle}">${value}</span>
    </div>
  </div>
`;

export let settingsBox = `
<div style="display:flex;flex-direction:column;gap:12px;padding:${isMobile() ? '12px 12px 32px 12px' : '18px 20px 36px 20px'};box-sizing:border-box;position:relative;">
  <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;border-bottom:2px solid rgba(0,255,255,0.4);padding-bottom:10px;">
    <span class="fancy-title" style="font-size:${isMobile() ? '17px' : '22px'};width:auto;padding:0;" data-label="settings">SETTINGS &amp; POST-FX</span>
    <div style="display:flex;gap:6px;flex-wrap:wrap;">
      <button id="aboutPopupBtnFromSettings" class="btn" type="button" style="padding:${isMobile() ? '6px 10px' : '8px 14px'};">About</button>
      <button id="resetPostFXBtn" class="btn" type="button" style="padding:${isMobile() ? '6px 10px' : '8px 14px'};">Reset FX</button>
      <button id="resetFiltersBtn" class="btn" type="button" style="padding:${isMobile() ? '6px 10px' : '8px 14px'};">Reset Filters</button>
      <button class="btn" type="button" style="padding:${isMobile() ? '6px 10px' : '8px 14px'};" onclick="document.getElementById('messageBox').style.display = 'none'">
        <span data-label="hide">Hide</span>
      </button>
    </div>
  </div>

  <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(min(100%, 240px), 1fr));gap:10px;">

    <!-- Scene general -->
    <div style="${sectionStyle}">
      <div style="${headingStyle}">Scene general</div>
      <div style="${rowStyle}">
        <span data-label="sounds">Sounds</span>
        <label class="switch" style="transform:scale(0.82);transform-origin:right center;">
          <input id="settingsAudios" type="checkbox">
          <span class="sliderSwitch round"></span>
        </label>
      </div>
      <div style="${rowStyle}">
        <span data-label="music">Music</span>
        <label class="switch" style="transform:scale(0.82);transform-origin:right center;">
          <input id="settingsMusic" type="checkbox" checked>
          <span class="sliderSwitch round"></span>
        </label>
      </div>
      ${sliderHTML('ppMusicVolume', 'Music Volume', 0, 1, 0.05, 0.2)}
      <div style="${rowStyle}">
        <span data-label="lightMove">Light Mood</span>
        <label class="switch" style="transform:scale(0.82);transform-origin:right center;">
          <input id="settingsLight" type="checkbox">
          <span class="sliderSwitch round"></span>
        </label>
      </div>
      ${sliderHTML('ppLightIntensity', 'Light Power', 2, 60, 1, 24)}
      <div style="${rowStyle}">
        <span>Mobile Layout</span>
        <select id="settingsMobileLayout" style="font-size:12px;padding:4px 8px;max-width:58%;">
          <option value="standard">WASD Left / Action Right</option>
          <option value="swapped">Action Left / WASD Right</option>
        </select>
      </div>
    </div>

    <!-- Bloom -->
    <div style="${sectionStyle}">
      <div style="${headingStyle}">Bloom Pass</div>
      ${toggleHTML('ppBloomEnabled', 'Enable Bloom', true)}
      ${sliderHTML('ppBloomIntensity', 'Intensity', 0, 4, 0.1, 1.5)}
      ${sliderHTML('ppBloomBlur', 'Blur Radius', 0, 20, 0.5, 6)}
      ${sliderHTML('ppBloomThreshold', 'Threshold', 0, 2, 0.05, 0.6)}
      ${sliderHTML('ppBloomKnee', 'Knee', 0, 1, 0.05, 0.5)}
    </div>

    <!-- Color Grade / Tonemap -->
    <div style="${sectionStyle}">
      <div style="${headingStyle}">Color Grade &amp; Tonemap</div>
      ${toggleHTML('ppGradeEnabled', 'Enable Grade', false)}
      <div style="${rowStyle}">
        <span>Tonemap</span>
        <select id="ppTonemap" style="font-size:12px;padding:4px 8px;">
          <option value="reinhard">Reinhard</option>
          <option value="aces">ACES</option>
          <option value="agx">AgX</option>
          <option value="neutral">PBR Neutral</option>
        </select>
      </div>
      ${sliderHTML('ppExposure', 'Exposure', 0.2, 3.0, 0.05, 1.0)}
      ${sliderHTML('ppSaturation', 'Saturation', 0, 2.5, 0.05, 1.0)}
      ${sliderHTML('ppContrast', 'Contrast', 0.4, 2.2, 0.05, 1.0)}
      ${sliderHTML('ppVignette', 'Vignette', 0, 1, 0.05, 0)}
      ${sliderHTML('ppGrain', 'Film Grain', 0, 0.25, 0.01, 0)}
      ${sliderHTML('ppChromatic', 'Chromatic', 0, 0.02, 0.001, 0)}
      ${sliderHTML('ppDistortion', 'Distortion', 0, 0.25, 0.01, 0)}
    </div>

    <!-- HZB / FXAA / Motion Blur -->
    <div style="${sectionStyle}">
      <div style="${headingStyle}">HZB / FXAA / Motion Blur</div>
      ${toggleHTML('ppSSREnabled', 'HZB / SSR', true)}
      ${toggleHTML('ppFXAAEnabled', 'FXAA Anti-Alias', false)}
      ${toggleHTML('ppMotionBlurEnabled', 'Motion Blur', false)}
      ${sliderHTML('ppMBStrength', 'Blur Strength', 0, 2.0, 0.05, 0.6)}
      ${sliderHTML('ppMBSamples', 'Blur Samples', 2, 24, 1, 12)}
      ${sliderHTML('ppMBMax', 'Max Blur', 0.005, 0.08, 0.005, 0.03)}
    </div>

    <!-- Atmosphere & Volumetric (Fog / Clouds / Texture Projection) -->
    <div style="${sectionStyle}">
      <div style="${headingStyle}">Volumetric &amp; Clouds</div>
      <div style="${rowStyle}">
        <span>Mode</span>
        <select id="ppVolMode" style="font-size:12px;padding:4px 8px;">
          <option value="off">Off</option>
          <option value="fog">Volumetric Fog</option>
          <option value="clouds">Volumetric Clouds</option>
          <option value="texproj" selected>Texture Projection</option>
        </select>
      </div>

      <!-- Fog sub-panel -->
      <div id="ppVolSubFog" style="display:none;flex-direction:column;gap:8px;">
        ${sliderHTML('ppVolDensity', 'Density', 0.005, 0.12, 0.005, 0.03)}
        ${sliderHTML('ppVolScatter', 'Scatter', 0.1, 3.0, 0.1, 1.2)}
        ${sliderHTML('ppVolFalloff', 'Height Falloff', 0.01, 0.5, 0.01, 0.08)}
        ${sliderHTML('ppVolSteps', 'Steps', 8, 48, 4, isMobile() ? 16 : 32)}
      </div>

      <!-- Clouds sub-panel -->
      <div id="ppVolSubClouds" style="display:none;flex-direction:column;gap:8px;">
        ${sliderHTML('ppCloudCoverage', 'Coverage', 0.05, 0.95, 0.02, 0.58)}
        ${sliderHTML('ppCloudDensity', 'Density', 0.005, 0.15, 0.005, 0.03)}
        ${sliderHTML('ppCloudBase', 'Cloud Base', 2, 80, 2, 24)}
        ${sliderHTML('ppCloudTop', 'Cloud Top', 12, 160, 2, 58)}
        ${sliderHTML('ppCloudNoise', 'Noise Scale', 0.005, 0.1, 0.005, 0.035)}
        ${sliderHTML('ppCloudWind', 'Wind Speed', 0, 4.0, 0.1, 0.8)}
        ${sliderHTML('ppCloudScatter', 'Scatter', 0.1, 3.0, 0.1, 1.2)}
        ${sliderHTML('ppCloudSteps', 'Steps', 8, 48, 4, isMobile() ? 16 : 24)}
      </div>

      <!-- Volumetric Texture Projection sub-panel -->
      <div id="ppVolSubTexProj" style="display:flex;flex-direction:column;gap:8px;">
        <div style="${rowStyle}">
          <span>Texture</span>
          <select id="ppTpTex" style="font-size:12px;padding:4px 8px;max-width:58%;">
            <option value="./res/textures/shooter/hang3d.png">Hang3D Logo</option>
            <option value="./res/textures/shooter/metal-block.webp">Metal Block</option>
            <option value="./res/textures/shooter/metal-block-brown.webp">Metal Brown</option>
            <option value="./res/textures/shooter/decal.webp">Decal</option>
          </select>
        </div>
        <div style="${rowStyle}">
          <span>FX Mode</span>
          <select id="ppTpMode" style="font-size:12px;padding:4px 8px;max-width:58%;">
            <option value="0">Static</option>
            <option value="1" selected>Spinning Gobo</option>
            <option value="2">Scrolling Clouds</option>
            <option value="3">Pulse / Flicker</option>
            <option value="4">Chromatic Split</option>
          </select>
        </div>
        ${sliderHTML('ppTpIntensity', 'Intensity', 0, 2.0, 0.05, 1.35)}
        ${sliderHTML('ppTpDensity', 'Density', 0.005, 0.12, 0.005, 0.045)}
        ${sliderHTML('ppTpScatter', 'Scatter', 0.1, 3.0, 0.1, 1.3)}
        ${sliderHTML('ppTpFalloff', 'Height Falloff', 0.01, 0.5, 0.01, 0.08)}
        ${sliderHTML('ppTpRange', 'Range', 15, 200, 5, 95)}
        ${sliderHTML('ppTpSteps', 'Steps', 8, 48, 4, isMobile() ? 16 : 28)}
        ${toggleHTML('ppTpTemporal', 'Temporal Reproj', true)}
        ${sliderHTML('ppTpTemporalBlend', 'Temporal Blend', 0, 1.0, 0.05, 0.75)}
      </div>
    </div>

    <!-- Sun Flare / Lens -->
    <div style="${sectionStyle}">
      <div style="${headingStyle}">Sun Flare / Lens</div>
      ${toggleHTML('ppSunFlareEnabled', 'Enable Flare', false)}
      ${sliderHTML('ppFlareIntensity', 'Intensity', 0, 3.0, 0.1, 1.0)}
      ${sliderHTML('ppFlareThreshold', 'Threshold', 0.005, 0.1, 0.005, 0.02)}
    </div>

    <!-- Legacy CSS Screen Filters -->
    <div style="${sectionStyle}">
      <div style="${headingStyle}">Screen Filters</div>
      <div style="${rowStyle}">
        <label for="blurControl">Blur</label>
        <select id="blurControl" style="font-size:12px;padding:4px 8px;">
          <option value="0px">0px</option>
          <option value="1px">1px</option>
          <option value="2px">2px</option>
          <option value="3px">3px</option>
        </select>
      </div>
      <div style="${rowStyle}">
        <label for="grayscaleControl">Grayscale</label>
        <select id="grayscaleControl" style="font-size:12px;padding:4px 8px;">
          <option value="0%">0%</option>
          <option value="25%">25%</option>
          <option value="50%">50%</option>
          <option value="75%">75%</option>
          <option value="100%">100%</option>
        </select>
      </div>
      <div style="${rowStyle}">
        <label for="brightnessControl">Brightness</label>
        <select id="brightnessControl" style="font-size:12px;padding:4px 8px;">
          <option value="100%">100%</option>
          <option value="150%">150%</option>
          <option value="200%">200%</option>
        </select>
      </div>
      <div style="${rowStyle}">
        <label for="contrastControl">Contrast</label>
        <select id="contrastControl" style="font-size:12px;padding:4px 8px;">
          <option value="100%">100%</option>
          <option value="150%">150%</option>
          <option value="200%">200%</option>
        </select>
      </div>
      <div style="${rowStyle}">
        <label for="saturateControl">Saturate</label>
        <select id="saturateControl" style="font-size:12px;padding:4px 8px;">
          <option value="100%">100%</option>
          <option value="150%">150%</option>
          <option value="200%">200%</option>
        </select>
      </div>
      <div style="${rowStyle}">
        <label for="sepiaControl">Sepia</label>
        <select id="sepiaControl" style="font-size:12px;padding:4px 8px;">
          <option value="0%">0%</option>
          <option value="50%">50%</option>
          <option value="100%">100%</option>
        </select>
      </div>
      <div style="${rowStyle}">
        <label for="invertControl">Invert</label>
        <select id="invertControl" style="font-size:12px;padding:4px 8px;">
          <option value="0%">0%</option>
          <option value="50%">50%</option>
          <option value="100%">100%</option>
        </select>
      </div>
      <div style="${rowStyle}">
        <label for="hueControl">Hue Rotate</label>
        <select id="hueControl" style="font-size:12px;padding:4px 8px;">
          <option value="0deg">0°</option>
          <option value="90deg">90°</option>
          <option value="180deg">180°</option>
          <option value="270deg">270°</option>
        </select>
      </div>
    </div>

  </div>

  <img src="res/icons/512.png" style="position:fixed;right:18px;bottom:14px;width:140px;opacity:0.08;pointer-events:none;z-index:-1;"/>
</div>`;

export let welcomeBoxHTML =
  `<span class="fancy-title" data-label="welcomeMsg"></span>
     <a href="https://github.com/zlatnaspirala/matrix-engine-wgpu">zlatnaspirala/matrix-engine-wgpu</a><br><br>
     <div style="display:flex;flex-direction:column;align-items: center;margin:20px;padding: 10px;">
       <span style="width:100%" data-label="choosename"></span>
       <input id='nickId' style="text-align: center;height:50px;font-size:100%;width:250px" class="fancy-label" type="text" value="" />
      </div>
     <button id="startFromWelcome" class="btn" ><span style="font-size:30px;margin:15px;padding:10px" data-label="startGame"></span></button> <br>
     <div><span class="fancy-label" data-label="changeLang"></span></div>
     <button class="btn" onclick="
      app.label.loadMultilang('en').then(r => {
        app.label.get = r;
        app.label.update()
      });
     " ><span data-label="english"></span></button>
     <button class="btn" onclick="app.label.loadMultilang('sr').then(r => {
        app.label.get = r
        app.label.update() })" ><span data-label="serbian"></span></button>`;

export class hang3dUI {
  constructor() {
    var messageBox = document.createElement('div');
    messageBox.id = 'messageBox';
    messageBox.classList.add('msg-box');
    Object.assign(messageBox.style, {
      display: 'none',
      position: 'fixed',
      zIndex: '10001',
      top: isMobile() ? '0' : '2%',
      left: isMobile() ? '0' : '50%',
      translate: isMobile() ? 'none' : '-50%',
      width: isMobile() ? '100vw' : '86%',
      maxWidth: isMobile() ? '100vw' : '1120px',
      height: isMobile() ? '100dvh' : '94%',
      padding: '0',
      overflowY: 'auto',
      overflowX: 'hidden',
      background: 'rgba(0, 0, 0, 0.94)',
      border: isMobile() ? '1px solid #00ffff' : '2px solid #00ffff',
      borderRadius: isMobile() ? '0' : '6px',
      boxShadow: '0 0 24px rgba(0, 255, 255, 0.25)',
      boxSizing: 'border-box'
    });
    messageBox.innerHTML = settingsBox;
    document.body.appendChild(messageBox);

    var settings = document.createElement('div');
    settings.id = 'settings';
    Object.assign(settings.style, {
      position: 'fixed',
      top: isMobile() ? 'max(8px, env(safe-area-inset-top))' : '12px',
      right: isMobile() ? 'max(10px, env(safe-area-inset-right))' : '16px',
      padding: isMobile() ? '8px 12px' : '10px 18px',
      fontSize: isMobile() ? '10px' : '11px',
      background: `rgba(0,0,0,0.92)`,
      border: `2px solid rgba(255,255,255,0.95)`,
      borderRadius: `10px`,
      zIndex: '10000',
      overflow: 'hidden',
      cursor: 'pointer'
    });
    settings.classList.add('btn');
    settings.innerHTML = `<span data-label="settings">SETTINGS</span>`;
    document.body.appendChild(settings);

    this._bindAudioAndLight();
    this._bindPostProcessing();
    setupCanvasFilters();

    settings.addEventListener('click', () => {
      if(messageBox.style.display === 'none') {
        this.syncPostProcessing();
        messageBox.style.display = 'block';
      } else {
        messageBox.style.display = 'none';
      }
      dispatchEvent(new CustomEvent('updateLang', {}));
    });
    dispatchEvent(new CustomEvent('updateLang', {}));
  }

  _bindAudioAndLight() {
    const audioToggle = byId('settingsAudios');
    const musicToggle = byId('settingsMusic');
    const musicAudio = app.matrixSounds?.audios?.music;

    const savedMusicVol = parseFloat(localStorage.getItem('settingsMusicVolume'));
    const initialMusicVol = Number.isFinite(savedMusicVol)
      ? Math.max(0, Math.min(1, savedMusicVol))
      : 0.2;
    this._setSliderValue('ppMusicVolume', initialMusicVol);
    if(musicAudio) {
      musicAudio.volume = initialMusicVol;
    }

    const isMusicEnabled = () => Boolean(musicToggle?.checked);
    const applyMusicState = () => {
      if(!musicAudio) return;
      const shouldPlay = isMusicEnabled() && app.matrixSounds.enabled;
      musicAudio.loop = isMusicEnabled();
      if(shouldPlay) {
        if(musicAudio.paused) {
          musicAudio.play().catch((err) => {
            if(err?.name !== 'NotAllowedError') console.warn('music play error:', err);
          });
        }
      } else {
        musicAudio.pause();
      }
    };

    if(localStorage.getItem('settingsAudios') === 'on') {
      audioToggle.checked = true;
      audioToggle.value = 'on';
    } else if(localStorage.getItem('settingsAudios') === 'off') {
      audioToggle.checked = false;
      audioToggle.value = 'off';
      app.matrixSounds.muteAll();
    } else {
      audioToggle.checked = true;
      audioToggle.value = 'on';
      localStorage.setItem('settingsAudios', 'on');
    }

    if(musicToggle) {
      const savedMusic = localStorage.getItem('settingsMusic');
      if(savedMusic === 'off') {
        musicToggle.checked = false;
        musicToggle.value = 'off';
      } else {
        musicToggle.checked = true;
        musicToggle.value = 'on';
        if(savedMusic !== 'on') localStorage.setItem('settingsMusic', 'on');
      }
      applyMusicState();

      musicToggle.addEventListener('change', (e) => {
        if(e.target.checked) {
          e.target.value = 'on';
          localStorage.setItem('settingsMusic', 'on');
        } else {
          e.target.value = 'off';
          localStorage.setItem('settingsMusic', 'off');
        }
        applyMusicState();
      });
    }

    // Retry music start on first user gesture if browser autoplay blocked initial play
    const unlockMusic = () => {
      if(isMusicEnabled() && app.matrixSounds.enabled && musicAudio?.paused) {
        musicAudio.play().catch(() => {});
      }
      if(!musicAudio?.paused || !isMusicEnabled()) {
        removeEventListener('pointerdown', unlockMusic);
        removeEventListener('keydown', unlockMusic);
      }
    };
    addEventListener('pointerdown', unlockMusic, {passive: true});
    addEventListener('keydown', unlockMusic, {passive: true});

    audioToggle.addEventListener('change', (e) => {
      if(e.target.checked) {
        app.matrixSounds.unmuteAll();
        localStorage.setItem('settingsAudios', 'on');
        applyMusicState();
      } else {
        app.matrixSounds.muteAll();
        localStorage.setItem('settingsAudios', 'off');
      }
    });

    this._bindSlider('ppMusicVolume', (v) => {
      const vol = Math.max(0, Math.min(1, v));
      localStorage.setItem('settingsMusicVolume', String(vol));
      if(musicAudio) musicAudio.volume = vol;
    });

    byId('settingsLight')?.addEventListener('change', (e) => {
      const light = app.lightContainer?.[0];
      if(!light) return;
      if(e.target.checked) {
        light.setColor([100, 1, 100]);
      } else {
        light.setColor([1, 2, 1]);
      }
    });

    this._bindSlider('ppLightIntensity', (v) => {
      app.lightContainer?.[0]?.setIntensity(v);
    });

    const mobileLayoutSelect = byId('settingsMobileLayout');
    if(mobileLayoutSelect) {
      const savedLayout = localStorage.getItem('settingsMobileLayout') || 'standard';
      mobileLayoutSelect.value = savedLayout;
      mobileLayoutSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        localStorage.setItem('settingsMobileLayout', val);
        window.dispatchEvent(new CustomEvent('mobileLayoutChanged', {detail: {layout: val}}));
      });
    }

    byId('aboutPopupBtnFromSettings')?.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('openAboutPopup'));
    });
  }

  _bindSlider(id, onChange) {
    const el = byId(id);
    const valEl = byId(id + 'Val');
    if(!el) return;
    el.addEventListener('input', (e) => {
      const num = parseFloat(e.target.value);
      if(valEl) valEl.textContent = e.target.value;
      onChange(num);
    });
  }

  _setSliderValue(id, val) {
    const el = byId(id);
    const valEl = byId(id + 'Val');
    if(el) el.value = String(val);
    if(valEl) valEl.textContent = String(val);
  }

  _ensurePresentBindGroup() {
    if(app.bloomBindGroup && app.noBloomBindGroup) {
      app._activeBindGroup = app.bloomPass?.enabled ? app.bloomBindGroup : app.noBloomBindGroup;
    }
  }

  _ensureBloom() {
    if(!app.bloomPass?.enabled) {
      if(typeof app.bloomPass?.setIntensity === 'function' && app.bloomPass.brightPipeline) {
        app.bloomPass.enabled = true;
      } else {
        app.activateBloomEffect();
      }
      this._ensurePresentBindGroup();
    }
  }

  _bindPostProcessing() {
    // Bloom Pass
    byId('ppBloomEnabled')?.addEventListener('change', (e) => {
      if(e.target.checked) {
        this._ensureBloom();
      } else {
        // Volumetric passes composite into bloom, so disable active mode if bloom turns off
        if(app.volumetricPass?.enabled) {
          app.volumetricPass.enabled = false;
          app.bloomPass?._invalidateSceneBindGroups?.(app.sceneTextureView);
        }
        this._volMode = 'off';
        if(byId('ppVolMode')) byId('ppVolMode').value = 'off';
        this._syncVolSubPanels?.('off');
        if(app.bloomPass) app.bloomPass.enabled = false;
        this._ensurePresentBindGroup();
      }
    });
    this._bindSlider('ppBloomIntensity', (v) => app.bloomPass?.setIntensity?.(v));
    this._bindSlider('ppBloomBlur', (v) => app.bloomPass?.setBlurRadius?.(v));
    this._bindSlider('ppBloomThreshold', (v) => app.bloomPass?.setThreshold?.(v));
    this._bindSlider('ppBloomKnee', (v) => app.bloomPass?.setKnee?.(v));

    // Color Grade / Tonemap Pass
    const ensureGrade = () => {
      if(!app.gradePass?.pipeline) {
        app.activateGrade();
      } else {
        app.gradePass.enabled = true;
      }
      const gradeToggle = byId('ppGradeEnabled');
      if(gradeToggle && !gradeToggle.checked) gradeToggle.checked = true;
    };

    byId('ppGradeEnabled')?.addEventListener('change', (e) => {
      if(e.target.checked) {
        ensureGrade();
      } else if(app.gradePass) {
        app.gradePass.enabled = false;
      }
    });

    byId('ppTonemap')?.addEventListener('change', (e) => {
      ensureGrade();
      app.gradePass?.setTonemap?.(e.target.value);
    });
    this._bindSlider('ppExposure', (v) => {ensureGrade(); app.gradePass?.setExposure?.(v);});
    this._bindSlider('ppSaturation', (v) => {ensureGrade(); app.gradePass?.setSaturation?.(v);});
    this._bindSlider('ppContrast', (v) => {ensureGrade(); app.gradePass?.setContrast?.(v);});
    this._bindSlider('ppVignette', (v) => {ensureGrade(); app.gradePass?.setVignette?.(v);});
    this._bindSlider('ppGrain', (v) => {ensureGrade(); app.gradePass?.setGrain?.(v);});
    this._bindSlider('ppChromatic', (v) => {ensureGrade(); app.gradePass?.setChromatic?.(v);});
    this._bindSlider('ppDistortion', (v) => {ensureGrade(); app.gradePass?.setDistortion?.(v);});

    // HZB / SSR
    byId('ppSSREnabled')?.addEventListener('change', (e) => {
      if(e.target.checked) {
        if(!app.ssrPass?.ssrPipeline) app.activateHZB();
        else app.ssrPass.enabled = true;
      } else if(app.ssrPass) {
        app.ssrPass.enabled = false;
      }
      this._ensurePresentBindGroup();
    });

    // FXAA
    byId('ppFXAAEnabled')?.addEventListener('change', (e) => {
      if(e.target.checked) {
        if(!app.fxaaPass?.pipeline) app.activateFXAA();
        else app.fxaaPass.enabled = true;
      } else if(app.fxaaPass) {
        app.fxaaPass.enabled = false;
      }
    });

    // Motion Blur
    const ensureMotionBlur = () => {
      if(!app.motionBlurPass?.pipeline) {
        app.activateMotionBlur({
          strength: parseFloat(byId('ppMBStrength').value),
          samples: parseInt(byId('ppMBSamples').value, 10),
          maxBlur: parseFloat(byId('ppMBMax').value)
        });
      } else {
        app.motionBlurPass.enabled = true;
      }
      const mbToggle = byId('ppMotionBlurEnabled');
      if(mbToggle && !mbToggle.checked) mbToggle.checked = true;
    };

    byId('ppMotionBlurEnabled')?.addEventListener('change', (e) => {
      if(e.target.checked) ensureMotionBlur();
      else if(app.motionBlurPass) app.motionBlurPass.enabled = false;
    });
    this._bindSlider('ppMBStrength', (v) => {ensureMotionBlur(); app.motionBlurPass?.setStrength?.(v);});
    this._bindSlider('ppMBSamples', (v) => {ensureMotionBlur(); app.motionBlurPass?.setSamples?.(v);});
    this._bindSlider('ppMBMax', (v) => {ensureMotionBlur(); app.motionBlurPass?.setMaxBlur?.(v);});

    // Atmosphere & Volumetric passes (Fog / Clouds / Texture Projection)
    this._volMode = 'texproj';
    this._cachedVolFog = null;
    this._cachedVolClouds = null;
    this._cachedVolTexProj = null;
    this._projTexCache = new Map();

    const syncVolSubPanels = (mode) => {
      const setShow = (id, on) => {
        const el = byId(id);
        if(el) el.style.display = on ? 'flex' : 'none';
      };
      setShow('ppVolSubFog', mode === 'fog');
      setShow('ppVolSubClouds', mode === 'clouds');
      setShow('ppVolSubTexProj', mode === 'texproj');
    };
    this._syncVolSubPanels = syncVolSubPanels;

    const getOrLoadProjTex = async (url) => {
      if(this._projTexCache.has(url)) return this._projTexCache.get(url);
      const view = await loadTextureView(app.device, url);
      this._projTexCache.set(url, view);
      return view;
    };

    const applyTexProjTexture = async (url) => {
      if(!this._cachedVolTexProj || !url) return;
      try {
        const view = await getOrLoadProjTex(url);
        const light = app.lightContainer?.[0];
        light?.update?.();
        this._cachedVolTexProj.setProjectionTexture(view, light?.viewProjMatrix);
      } catch(err) {
        console.warn('Projection texture load failed:', err?.message || err);
      }
    };

    const applyVolMode = (mode) => {
      this._volMode = mode;
      if(byId('ppVolMode')) byId('ppVolMode').value = mode;
      syncVolSubPanels(mode);

      if(mode === 'off') {
        if(app.volumetricPass) app.volumetricPass.enabled = false;
        app.bloomPass?._invalidateSceneBindGroups?.(app.sceneTextureView);
        return;
      }

      this._ensureBloom();
      if(byId('ppBloomEnabled')) byId('ppBloomEnabled').checked = true;

      if(mode === 'fog') {
        if(!this._cachedVolFog) {
          if(app.volumetricPass) app.volumetricPass.enabled = false;
          app.activateVolumetricEffect({
            density: parseFloat(byId('ppVolDensity').value),
            steps: parseInt(byId('ppVolSteps').value, 10),
            scatterStrength: parseFloat(byId('ppVolScatter').value),
            heightFalloff: parseFloat(byId('ppVolFalloff').value),
            lightColor: [1.0, 0.88, 0.65]
          });
          this._cachedVolFog = app.volumetricPass;
        } else {
          if(app.volumetricPass) app.volumetricPass.enabled = false;
          app.volumetricPass = this._cachedVolFog;
          app.volumetricPass.enabled = true;
          app.bloomPass?._invalidateSceneBindGroups?.(this._cachedVolFog.compositeOutputTexView);
        }
      } else if(mode === 'clouds') {
        if(!this._cachedVolClouds) {
          if(app.volumetricPass) app.volumetricPass.enabled = false;
          const base = parseFloat(byId('ppCloudBase').value);
          const top = Math.max(base + 4, parseFloat(byId('ppCloudTop').value));
          app.activateVolumetricClouds({
            qualityScale: isMobile() ? 0.28 : 0.35,
            coverage: parseFloat(byId('ppCloudCoverage').value),
            cloudBase: base,
            cloudTop: top,
            noiseScale: parseFloat(byId('ppCloudNoise').value),
            windSpeed: parseFloat(byId('ppCloudWind').value),
            steps: parseInt(byId('ppCloudSteps').value, 10),
            scatterStrength: parseFloat(byId('ppCloudScatter').value)
          });
          this._cachedVolClouds = app.volumetricPass;
          this._cachedVolClouds?.setDensity?.(parseFloat(byId('ppCloudDensity').value));
        } else {
          if(app.volumetricPass) app.volumetricPass.enabled = false;
          app.volumetricPass = this._cachedVolClouds;
          app.volumetricPass.enabled = true;
          app.bloomPass?._invalidateSceneBindGroups?.(this._cachedVolClouds.getOutputView());
        }
      } else if(mode === 'texproj') {
        if(!this._cachedVolTexProj) {
          if(app.volumetricPass) app.volumetricPass.enabled = false;
          app.activateVolumetricTexProj({
            qualityScale: isMobile() ? 0.45 : 0.75,
            density: parseFloat(byId('ppTpDensity').value),
            steps: parseInt(byId('ppTpSteps').value, 10),
            scatterStrength: parseFloat(byId('ppTpScatter').value),
            heightFalloff: parseFloat(byId('ppTpFalloff').value),
            range: parseFloat(byId('ppTpRange').value),
            temporalBlend: parseFloat(byId('ppTpTemporalBlend').value),
            useTemporalReprojection: Boolean(byId('ppTpTemporal')?.checked ?? true),
            useTextureProjection: true,
            textureProjectionIntensity: parseFloat(byId('ppTpIntensity').value),
            projectionMode: parseInt(byId('ppTpMode').value, 10),
            lightColor: [1.0, 0.85, 0.62]
          });
          this._cachedVolTexProj = app.volumetricPass;
          applyTexProjTexture(byId('ppTpTex')?.value || './res/textures/shooter/hang3d.png');
        } else {
          if(app.volumetricPass) app.volumetricPass.enabled = false;
          app.volumetricPass = this._cachedVolTexProj;
          app.volumetricPass.enabled = true;
          app.bloomPass?._invalidateSceneBindGroups?.(this._cachedVolTexProj.compositeOutputTexView);
        }
      }
    };

    byId('ppVolMode')?.addEventListener('change', (e) => applyVolMode(e.target.value));

    // Fog sliders
    this._bindSlider('ppVolDensity', (v) => {applyVolMode('fog'); this._cachedVolFog?.setDensity?.(v);});
    this._bindSlider('ppVolScatter', (v) => {applyVolMode('fog'); this._cachedVolFog?.setScatterStrength?.(v);});
    this._bindSlider('ppVolFalloff', (v) => {applyVolMode('fog'); this._cachedVolFog?.setHeightFalloff?.(v);});
    this._bindSlider('ppVolSteps', (v) => {applyVolMode('fog'); this._cachedVolFog?.setSteps?.(v);});

    // Clouds sliders
    const syncCloudLayer = () => {
      const base = parseFloat(byId('ppCloudBase').value);
      const top = Math.max(base + 4, parseFloat(byId('ppCloudTop').value));
      this._cachedVolClouds?.setCloudLayer?.(base, top);
    };
    this._bindSlider('ppCloudCoverage', (v) => {applyVolMode('clouds'); this._cachedVolClouds?.setCoverage?.(v);});
    this._bindSlider('ppCloudDensity', (v) => {applyVolMode('clouds'); this._cachedVolClouds?.setDensity?.(v);});
    this._bindSlider('ppCloudBase', () => {applyVolMode('clouds'); syncCloudLayer();});
    this._bindSlider('ppCloudTop', () => {applyVolMode('clouds'); syncCloudLayer();});
    this._bindSlider('ppCloudNoise', (v) => {applyVolMode('clouds'); this._cachedVolClouds?.setNoiseScale?.(v);});
    this._bindSlider('ppCloudWind', (v) => {applyVolMode('clouds'); this._cachedVolClouds?.setWindSpeed?.(v);});
    this._bindSlider('ppCloudScatter', (v) => {applyVolMode('clouds'); this._cachedVolClouds?.setScattering?.(v);});
    this._bindSlider('ppCloudSteps', (v) => {applyVolMode('clouds'); this._cachedVolClouds?.setSteps?.(v);});

    // Volumetric Texture Projection controls
    byId('ppTpTex')?.addEventListener('change', (e) => {
      applyVolMode('texproj');
      applyTexProjTexture(e.target.value);
    });
    byId('ppTpMode')?.addEventListener('change', (e) => {
      applyVolMode('texproj');
      if(this._cachedVolTexProj?.params) {
        this._cachedVolTexProj.params.projectionMode = parseInt(e.target.value, 10);
        this._cachedVolTexProj._updateParams?.();
      }
    });
    byId('ppTpTemporal')?.addEventListener('change', (e) => {
      applyVolMode('texproj');
      this._cachedVolTexProj?.setTemporal?.(e.target.checked);
    });
    this._bindSlider('ppTpIntensity', (v) => {applyVolMode('texproj'); this._cachedVolTexProj?.setTextureProjectionIntensity?.(v);});
    this._bindSlider('ppTpDensity', (v) => {applyVolMode('texproj'); this._cachedVolTexProj?.setDensity?.(v);});
    this._bindSlider('ppTpScatter', (v) => {applyVolMode('texproj'); this._cachedVolTexProj?.setScatterStrength?.(v);});
    this._bindSlider('ppTpFalloff', (v) => {applyVolMode('texproj'); this._cachedVolTexProj?.setHeightFalloff?.(v);});
    this._bindSlider('ppTpRange', (v) => {applyVolMode('texproj'); this._cachedVolTexProj?.setRange?.(v);});
    this._bindSlider('ppTpSteps', (v) => {applyVolMode('texproj'); this._cachedVolTexProj?.setSteps?.(v);});
    this._bindSlider('ppTpTemporalBlend', (v) => {applyVolMode('texproj'); this._cachedVolTexProj?.setTemporalBlend?.(v);});

    this.refreshVolTexProjMatrix = () => {
      const light = app.lightContainer?.[0];
      if(this._cachedVolTexProj && light?.viewProjMatrix) {
        light.update?.();
        this._cachedVolTexProj.setProjectionMatrix(light.viewProjMatrix);
      }
    };

    // Enable Texture Projection as the default volumetric setup on launch
    applyVolMode('texproj');

    // Sun Flare / Lens
    const ensureSunFlare = () => {
      if(!app.sunFlarePass?.flarePipeline) {
        app.activateSunFlare({intensity: parseFloat(byId('ppFlareIntensity').value)});
      } else {
        app.sunFlarePass.enabled = true;
      }
      const flareToggle = byId('ppSunFlareEnabled');
      if(flareToggle && !flareToggle.checked) flareToggle.checked = true;
    };

    byId('ppSunFlareEnabled')?.addEventListener('change', (e) => {
      if(e.target.checked) ensureSunFlare();
      else if(app.sunFlarePass) app.sunFlarePass.enabled = false;
    });
    this._bindSlider('ppFlareIntensity', (v) => {ensureSunFlare(); app.sunFlarePass?.setIntensity?.(v);});
    this._bindSlider('ppFlareThreshold', (v) => {ensureSunFlare(); app.sunFlarePass?.setThreshold?.(v);});

    // Reset all Post-FX to Hang3D defaults
    byId('resetPostFXBtn')?.addEventListener('click', () => {
      this._ensureBloom();
      byId('ppBloomEnabled').checked = true;
      app.bloomPass?.setIntensity?.(1.5);
      app.bloomPass?.setBlurRadius?.(6.0);
      app.bloomPass?.setThreshold?.(0.6);
      app.bloomPass?.setKnee?.(0.5);
      this._setSliderValue('ppBloomIntensity', 1.5);
      this._setSliderValue('ppBloomBlur', 6);
      this._setSliderValue('ppBloomThreshold', 0.6);
      this._setSliderValue('ppBloomKnee', 0.5);

      if(app.ssrPass) {
        if(!app.ssrPass.ssrPipeline) app.activateHZB();
        else app.ssrPass.enabled = true;
      }
      byId('ppSSREnabled').checked = true;
      this._ensurePresentBindGroup();

      if(app.gradePass) {
        app.gradePass.enabled = false;
        app.gradePass.setTonemap?.('reinhard');
        app.gradePass.setExposure?.(1.0);
        app.gradePass.setSaturation?.(1.0);
        app.gradePass.setContrast?.(1.0);
        app.gradePass.setVignette?.(0.0);
        app.gradePass.setGrain?.(0.0);
        app.gradePass.setChromatic?.(0.0);
        app.gradePass.setDistortion?.(0.0);
      }
      byId('ppGradeEnabled').checked = false;
      byId('ppTonemap').value = 'reinhard';
      this._setSliderValue('ppExposure', 1.0);
      this._setSliderValue('ppSaturation', 1.0);
      this._setSliderValue('ppContrast', 1.0);
      this._setSliderValue('ppVignette', 0);
      this._setSliderValue('ppGrain', 0);
      this._setSliderValue('ppChromatic', 0);
      this._setSliderValue('ppDistortion', 0);

      if(app.fxaaPass) app.fxaaPass.enabled = false;
      byId('ppFXAAEnabled').checked = false;

      if(app.motionBlurPass) app.motionBlurPass.enabled = false;
      byId('ppMotionBlurEnabled').checked = false;
      this._setSliderValue('ppMBStrength', 0.6);
      this._setSliderValue('ppMBSamples', 12);
      this._setSliderValue('ppMBMax', 0.03);

      this._setSliderValue('ppVolDensity', 0.03);
      this._setSliderValue('ppVolScatter', 1.2);
      this._setSliderValue('ppVolFalloff', 0.08);
      this._setSliderValue('ppVolSteps', isMobile() ? 16 : 32);
      this._setSliderValue('ppCloudCoverage', 0.58);
      this._setSliderValue('ppCloudDensity', 0.03);
      this._setSliderValue('ppCloudBase', 24);
      this._setSliderValue('ppCloudTop', 58);
      this._setSliderValue('ppCloudNoise', 0.035);
      this._setSliderValue('ppCloudWind', 0.8);
      this._setSliderValue('ppCloudScatter', 1.2);
      this._setSliderValue('ppCloudSteps', isMobile() ? 16 : 24);
      if(byId('ppTpTex')) byId('ppTpTex').value = './res/textures/shooter/hang3d.png';
      if(byId('ppTpMode')) byId('ppTpMode').value = '1';
      if(byId('ppTpTemporal')) byId('ppTpTemporal').checked = true;
      this._setSliderValue('ppTpIntensity', 1.35);
      this._setSliderValue('ppTpDensity', 0.045);
      this._setSliderValue('ppTpScatter', 1.3);
      this._setSliderValue('ppTpFalloff', 0.08);
      this._setSliderValue('ppTpRange', 95);
      this._setSliderValue('ppTpSteps', isMobile() ? 16 : 28);
      this._setSliderValue('ppTpTemporalBlend', 0.75);
      applyVolMode('texproj');
      if(this._cachedVolTexProj) {
        this._cachedVolTexProj.setTextureProjectionIntensity?.(1.35);
        this._cachedVolTexProj.setDensity?.(0.045);
        this._cachedVolTexProj.setScatterStrength?.(1.3);
        this._cachedVolTexProj.setHeightFalloff?.(0.08);
        this._cachedVolTexProj.setRange?.(95);
        this._cachedVolTexProj.setSteps?.(isMobile() ? 16 : 28);
        this._cachedVolTexProj.setTemporal?.(true);
        this._cachedVolTexProj.setTemporalBlend?.(0.75);
        if(this._cachedVolTexProj.params) {
          this._cachedVolTexProj.params.projectionMode = 1;
          this._cachedVolTexProj._updateParams?.();
        }
        applyTexProjTexture('./res/textures/shooter/hang3d.png');
      }

      if(app.sunFlarePass) app.sunFlarePass.enabled = false;
      byId('ppSunFlareEnabled').checked = false;
      this._setSliderValue('ppFlareIntensity', 1.0);
      this._setSliderValue('ppFlareThreshold', 0.02);

      app.lightContainer?.[0]?.setIntensity(24);
      this._setSliderValue('ppLightIntensity', 24);

      if(byId('settingsMobileLayout')) {
        byId('settingsMobileLayout').value = 'standard';
        localStorage.setItem('settingsMobileLayout', 'standard');
        window.dispatchEvent(new CustomEvent('mobileLayoutChanged', {detail: {layout: 'standard'}}));
      }
    });
  }

  syncPostProcessing() {
    if(byId('ppBloomEnabled')) byId('ppBloomEnabled').checked = Boolean(app.bloomPass?.enabled);
    if(byId('ppSSREnabled')) byId('ppSSREnabled').checked = Boolean(app.ssrPass?.enabled);
    if(byId('ppGradeEnabled')) byId('ppGradeEnabled').checked = Boolean(app.gradePass?.enabled);
    if(byId('ppFXAAEnabled')) byId('ppFXAAEnabled').checked = Boolean(app.fxaaPass?.enabled);
    if(byId('ppMotionBlurEnabled')) byId('ppMotionBlurEnabled').checked = Boolean(app.motionBlurPass?.enabled);
    const activeMode = app.volumetricPass?.enabled ? (this._volMode || 'off') : 'off';
    if(byId('ppVolMode')) byId('ppVolMode').value = activeMode;
    this._syncVolSubPanels?.(activeMode);
    if(byId('ppSunFlareEnabled')) byId('ppSunFlareEnabled').checked = Boolean(app.sunFlarePass?.enabled);
    if(byId('settingsMobileLayout')) {
      byId('settingsMobileLayout').value = localStorage.getItem('settingsMobileLayout') || 'standard';
    }
  }
}