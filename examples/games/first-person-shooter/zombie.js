import {randomIntFromTo, vecOf} from "../../../src/engine/utils";
import {mapParams} from "./table-params";

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

/**
 * Verified GLB animation maps:
 *   zombie-cap.glb   -> attack(0), crawl(1), dead(2), idle(3), no_no(4), zombi-walking(5)
 *   zombi-crawl1.glb -> attack(0), crawl(1), dead(2), idle(3), no_no(4), zombi-walking(5)
 *   monster.glb      -> attack(0), dead(1), idle(2), salute(3), walk(4)
 */
const ARCHETYPE_CONFIG = {
  "zombie": {
    hp: 20,
    speed: 0.044, // Player 0.066 is 50% faster (0.066 / 0.044 = 1.50)
    stepDistance: 0.32,
    touchRadius: 1.35,
    touchDamage: 12,
    attackDamage: 22,
    attackCooldownTicks: 38,
    attackRange: 1.75,
    detectFront: 28,
    detectBack: 11,
    scale: [0.8, 0.8, 0.8],
    hitboxScale: {xDiv: 3.5, yMul: 1.5, zDiv: 3.5},
    headScale: {xDiv: 4, yMul: 1.75, zDiv: 4},
    animSpeedBase: 400,
    collisionRadius: 0.65,
    maxStepUp: 0.65,
    yOffset: 0.1
  },
  "zombie-crawl": {
    hp: 14,
    speed: 0.042, // Slightly slower crawler variant
    stepDistance: 0.28,
    touchRadius: 1.25,
    touchDamage: 9,
    attackDamage: 16,
    attackCooldownTicks: 36,
    attackRange: 1.6,
    detectFront: 24,
    detectBack: 10,
    scale: [0.82, 0.82, 0.82],
    hitboxScale: {xDiv: 2.6, yMul: 0.72, zDiv: 2.6},
    headScale: {xDiv: 3.0, yMul: 0.9, zDiv: 3.0},
    animSpeedBase: 440,
    collisionRadius: 0.6,
    maxStepUp: 0.65,
    yOffset: 0.05
  },
  "mutant": {
    hp: 45,
    speed: 0.063, // Player 0.066 is ~5% faster (0.066 / 0.063 = 1.048)
    stepDistance: 0.36,
    touchRadius: 1.75,
    touchDamage: 20,
    attackDamage: 34,
    attackCooldownTicks: 34,
    attackRange: 2.25,
    detectFront: 34,
    detectBack: 14,
    scale: [1.05, 1.05, 1.05],
    hitboxScale: {xDiv: 2.8, yMul: 1.8, zDiv: 2.8},
    headScale: {xDiv: 3.2, yMul: 2.1, zDiv: 3.2},
    animSpeedBase: 320,
    collisionRadius: 0.85,
    maxStepUp: 0.7,
    yOffset: 0.1
  }
};

function flashDamageOverlay() {
  if(typeof document === 'undefined') return;
  let el = document.getElementById('h3d-damage-flash');
  if(!el) {
    el = document.createElement('div');
    el.id = 'h3d-damage-flash';
    Object.assign(el.style, {
      position: 'fixed',
      inset: '0',
      pointerEvents: 'none',
      zIndex: '9500',
      background: 'radial-gradient(circle, rgba(255,0,0,0) 40%, rgba(220,0,0,0.48) 100%)',
      opacity: '0',
      transition: 'opacity 180ms ease-out'
    });
    document.body.appendChild(el);
  }
  el.style.transition = 'none';
  el.style.opacity = '1';
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      el.style.transition = 'opacity 220ms ease-out';
      el.style.opacity = '0';
    });
  });
}

export class Zombi {

  zombieAnims = {
    crawl: null,
    dead: null,
    walk: null,
    nono: null,
    attack: null,
    idle: null,
    salute: null
  }

  creepHPReset = 20;
  creepFocusAttackOn = null;
  zombieSpeedWalk = 0.044;

  hp = this.creepHPReset;
  isDead = false;
  attackDamage = 24;
  exposeDamage = false;
  attackCooldownTicks = 38;
  _attackCooldownLeft = 0;
  _touchCooldownLeft = 0;
  _wasTouchingLocal = false;

  aiConfig = {
    detectRangeFront: 28,
    detectRangeBack: 11,
    touchRadius: 1.35,
    touchDamage: 12,
    attackRange: 1.75,
    rotationStepDeg: 35,
    stepDistance: 0.32,
    collisionRadius: 0.65,
    maxStepUp: 0.65
  }

  zombiDieEvent = new CustomEvent('zombie-die', {detail: null})
  aiState = 'idle'; // idle | chase | attack | dead | salute
  _currentAnimKey = null;
  _ready = false;
  _respawnTimer = null;
  _registeredStaticEntries = [];
  _netTarget = null;
  _spawnKey = null;
  _usesEmbeddedTexture = true;
  _normalAnimSpeed = 400;
  _deadAnimDurationSec = 2.4;
  _deadStartedAtMs = 0;
  _deadHoldActive = false;

  cam = app.getCamera();

  constructor(o, archetypes, group = "enemy", team) {
    this.name = o.name;
    this.core = o.core;
    this.group = group;
    this.team = team;
    this.o = o;

    const resolvedArchetypes = Array.isArray(archetypes) && archetypes.length
      ? archetypes
      : (Array.isArray(o.archetypes) && o.archetypes.length ? o.archetypes : ["zombie"]);
    this.archetype = resolvedArchetypes[0];
    this.modelKey = o.modelKey || (this.name.includes('mutant') ? 'mutant' : (this.name.includes('zombi-cap') ? 'zombie-cap' : 'zombi-crawl1'));
    this._usesEmbeddedTexture = o.useTextureFromGlb !== undefined
      ? o.useTextureFromGlb
      : (this.modelKey !== 'zombie-cap' && !this.name.includes('zombi-cap'));
    this._texturePaths = o.texturesPaths !== undefined
      ? o.texturesPaths
      : (this._usesEmbeddedTexture ? undefined : ['./res/meshes/glb/zombi-cap.webp']);

    const cfg = ARCHETYPE_CONFIG[this.archetype] || ARCHETYPE_CONFIG["zombie"];
    this._cfg = cfg;
    this.creepHPReset = o.hp ?? cfg.hp;
    this.hp = this.creepHPReset;
    this.zombieSpeedWalk = o.speed ?? cfg.speed;
    this.attackDamage = o.attackDamage ?? cfg.attackDamage;
    this.attackCooldownTicks = o.attackCooldownTicks ?? cfg.attackCooldownTicks ?? 38;
    this.aiConfig = {
      detectRangeFront: o.detectRangeFront ?? cfg.detectFront,
      detectRangeBack: o.detectRangeBack ?? cfg.detectBack,
      touchRadius: o.touchRadius ?? cfg.touchRadius ?? 1.35,
      touchDamage: o.touchDamage ?? cfg.touchDamage ?? 12,
      attackRange: o.attackRange ?? cfg.attackRange,
      rotationStepDeg: o.rotationStepDeg ?? 35,
      stepDistance: o.stepDistance ?? cfg.stepDistance,
      collisionRadius: cfg.collisionRadius,
      maxStepUp: cfg.maxStepUp ?? 0.65
    };

    // Networking callbacks supplied by hang3d.js
    this.isAuthority = typeof o.isAuthority === 'function' ? o.isAuthority : () => true;
    this.getTargetPlayers = typeof o.getTargetPlayers === 'function' ? o.getTargetPlayers : null;
    this.onDamageRequest = typeof o.onDamageRequest === 'function' ? o.onDamageRequest : null;
    this.onAttackTarget = typeof o.onAttackTarget === 'function' ? o.onAttackTarget : null;
    this.onStateEvent = typeof o.onStateEvent === 'function' ? o.onStateEvent : null;
    this.zombie_bodies = [];

    this.loadCreep(o);
    return this;
  }

  loadCreep = async (o) => {
    this.o = o;
    const scale = o.scale || this._cfg.scale;
    try {
      this.core.addGlbObjInctance({
        material: {type: 'standard', useTextureFromGlb: this._usesEmbeddedTexture, shared: true},
        shadowsCast: false,
        scale,
        position: o.position,
        name: o.name,
        texturesPaths: this._texturePaths,
        raycast: {enabled: true, radius: 1.1},
        pointerEffect: {
          enabled: true,
        }
      }, null, o.data);
      this._initWithRetry(o, 0);
    } catch(err) {
      throw err;
    }
  }

  _initWithRetry(o, attempt) {
    this.asyncHelper(o).catch(() => {
      if(attempt < 8) {
        setTimeout(() => this._initWithRetry(o, attempt + 1), 350);
      }
    });
  }

  _computeClipDurationSec(subMesh, animIndex, fallback = 2.4) {
    try {
      const anim = subMesh.glb?.glbJsonData?.animations?.[animIndex];
      if(!anim?.samplers?.length || typeof subMesh.getAccessorArray !== 'function') return fallback;
      let maxT = 0;
      for(const s of anim.samplers) {
        const arr = subMesh.getAccessorArray(subMesh.glb, s.input);
        if(arr?.length) {
          const t = arr[arr.length - 1];
          if(t > maxT) maxT = t;
        }
      }
      return maxT > 0.1 ? maxT : fallback;
    } catch(_) {
      return fallback;
    }
  }

  asyncHelper = async (o) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        this.zombie_bodies = this.core.mainRenderBundle.filter(obj => obj.name && obj.name.includes(o.name) === true);
        if(this.zombie_bodies.length === 0) {
          reject(new Error(`Bodies not ready for ${o.name}`));
          return;
        }
        let bPos;
        const delta_ = randomIntFromTo(0, 90);
        this._normalAnimSpeed = this._cfg.animSpeedBase + delta_;
        this._registeredStaticEntries = [];
        const hb = this._cfg.hitboxScale;
        const hd = this._cfg.headScale;
        this.zombie_bodies.forEach((subMesh, idx) => {
          subMesh.position.thrust = this.zombieSpeedWalk;
          subMesh.animationSpeed = this._normalAnimSpeed;
          subMesh.animationIndex = 0;
          const anims = subMesh.glb?.glbJsonData?.animations || [];
          anims.forEach((a, index) => {
            if(a.name === 'crawl') this.zombieAnims.crawl = index;
            if(a.name === 'dead') this.zombieAnims.dead = index;
            if(a.name === 'zombi-walking') this.zombieAnims.walk = index;
            if(a.name === 'walk') this.zombieAnims.walk = index;
            if(a.name === 'no_no') this.zombieAnims.nono = index;
            if(a.name === 'attack') this.zombieAnims.attack = index;
            if(a.name === 'idle') this.zombieAnims.idle = index;
            if(a.name === 'salute') this.zombieAnims.salute = index;
          });
          if(idx === 0 && this.zombieAnims.dead !== null) {
            this._deadAnimDurationSec = this._computeClipDurationSec(subMesh, this.zombieAnims.dead, 2.4);
          }
          subMesh.setAmbient(1, 1, 1, 1);
          if(idx === 0) {
            subMesh.sharedState.emitAnimationEvent = true;
            bPos = subMesh.position;
            const entry = this.core.collisionSystem.registerStatic(o.name, subMesh.position, 0.1, this.group, {
              x: subMesh.scale[0] / hb.xDiv,
              y: subMesh.scale[1] * hb.yMul,
              z: subMesh.scale[2] / hb.zDiv
            });
            this._registeredStaticEntries.push(entry);
          } else {
            subMesh.position = bPos;
            const headEntry = this.core.collisionSystem.registerStatic(o.name, subMesh.position, 0.2, 'zombi_head', {
              x: subMesh.scale[0] / hd.xDiv,
              y: subMesh.scale[1] * hd.yMul,
              z: subMesh.scale[2] / hd.zDiv
            });
            this._registeredStaticEntries.push(headEntry);
          }
        });
        this._ready = true;
        this.setIdle();
        this.attachEvents();
        resolve();
      }, 250);
    });
  }

  _playAnim(key, index) {
    if(index === null || index === undefined) return;
    if(this._currentAnimKey === key) return;
    this._currentAnimKey = key;
    const nowMs = performance.now();
    this.zombie_bodies.forEach(subMesh => {
      if(key === 'dead') {
        // Play death clip ONCE at natural 1x speed starting from frame 0
        subMesh.animationSpeed = 1000;
        subMesh.startTime = nowMs / subMesh.animationSpeed;
      } else {
        subMesh.animationSpeed = this._normalAnimSpeed;
        subMesh.startTime = 0;
      }
      if(subMesh.animationIndex !== index) {
        subMesh.playAnimationByIndex(index);
      }
    });
    if(key === 'dead') {
      this._deadStartedAtMs = nowMs;
      this._deadHoldActive = true;
    } else {
      this._deadHoldActive = false;
    }
  }

  // Keep corpse frozen on the final death frame instead of looping 2x–3x
  _updateDeadFreeze() {
    if(!this._deadHoldActive || !this.zombie_bodies.length) return;
    const elapsedSec = (performance.now() - this._deadStartedAtMs) * 0.001;
    const holdAtSec = Math.max(0.2, this._deadAnimDurationSec * 0.94);
    if(elapsedSec >= holdAtSec) {
      const nowMs = performance.now();
      this.zombie_bodies.forEach(subMesh => {
        subMesh.startTime = (nowMs / subMesh.animationSpeed) - holdAtSec;
      });
    }
  }

  setWalk() {
    const useCrawl = this.archetype === 'zombie-crawl' && this.zombieAnims.crawl !== null;
    if(useCrawl) {
      this._playAnim('crawl', this.zombieAnims.crawl);
    } else {
      const idx = this.zombieAnims.walk !== null ? this.zombieAnims.walk : this.zombieAnims.crawl;
      this._playAnim('walk', idx);
    }
  }

  setSalute() {
    const idx = this.zombieAnims.salute !== null ? this.zombieAnims.salute : this.zombieAnims.idle;
    this._playAnim('salute', idx);
  }

  setDead() {
    this._playAnim('dead', this.zombieAnims.dead);
  }

  setIdle() {
    this._playAnim('idle', this.zombieAnims.idle);
  }

  setAttack() {
    this._playAnim('attack', this.zombieAnims.attack);
  }

  _applyAnimKey(key) {
    if(key === 'crawl' || key === 'walk' || key === 'chase') this.setWalk();
    else if(key === 'attack') this.setAttack();
    else if(key === 'dead') this.setDead();
    else if(key === 'salute') this.setSalute();
    else this.setIdle();
  }

  setAmbientColor(r, b, g) {
    this.core.getSceneObjectIfIncludes(this.name).forEach((part) => {
      part.setAmbient(r, b, g, 1);
    });
  }

  setStartUpPosCreep() {
    const pos = mapParams.zombie.startUpPositions['north'];
    this.zombie_bodies.forEach((subMesh) => {
      subMesh.position.setPosition(pos[0], pos[1], pos[2]);
    });
  }

  _pickSpawnKey() {
    const keys = Object.keys(mapParams.zombie.startUpPositions);
    const numbered = keys.filter(k => k.startsWith('p'));
    const pool = numbered.length ? numbered : keys;
    return pool[randomIntFromTo(0, pool.length - 1)];
  }

  spawnPosZombie(idOrKey) {
    const positions = mapParams.zombie.startUpPositions;
    let key = typeof idOrKey === 'string' && positions[idOrKey]
      ? idOrKey
      : (positions['p' + idOrKey] ? 'p' + idOrKey : this._pickSpawnKey());
    const coords = positions[key];
    if(!coords) return;
    this._spawnKey = key;
    this.respawnAt(coords[0], coords[1], coords[2]);
  }

  respawnAt(x, y, z) {
    if(this._respawnTimer) {
      clearTimeout(this._respawnTimer);
      this._respawnTimer = null;
    }
    this.zombie_bodies.forEach((subMesh) => {
      subMesh.position.setPosition(x, y, z);
      subMesh.animationSpeed = this._normalAnimSpeed;
      subMesh.startTime = 0;
    });
    this.isDead = false;
    this.hp = this.creepHPReset;
    this.aiState = 'idle';
    this.exposeDamage = false;
    this._attackCooldownLeft = 0;
    this._deadHoldActive = false;
    this._currentAnimKey = null;
    this.setIdle();
    this._setCollisionEnabled(true);
  }

  _setCollisionEnabled(enabled) {
    const cs = this.core.collisionSystem;
    if(!cs) return;
    if(!enabled) {
      cs.staticEntries = cs.staticEntries.filter(e => e.id !== this.name);
      cs._staticGrid.forEach((cell, key) => {
        const filtered = cell.filter(e => e.id !== this.name);
        if(filtered.length) cs._staticGrid.set(key, filtered);
        else cs._staticGrid.delete(key);
      });
      return;
    }
    const alreadyRegistered = cs.staticEntries.some(e => e.id === this.name);
    if(alreadyRegistered || !this._registeredStaticEntries.length) return;
    this._registeredStaticEntries.forEach((entry) => {
      cs.registerStatic(entry.id, entry.pos, entry.radius, entry.group, entry.half);
    });
  }

  updateEnergyBar() {}

  takeDamage(amount = 5, opts = {}) {
    if(this.isDead) return;
    const fromRemote = Boolean(opts.fromRemote);
    if(!fromRemote && !this.isAuthority() && this.onDamageRequest) {
      this.onDamageRequest(this, amount);
      app.matrixSounds.play('zombie' + randomIntFromTo(1, 3));
      return;
    }
    this.hp = Math.max(0, this.hp - amount);
    this.updateEnergyBar();
    app.matrixSounds.play('zombie' + randomIntFromTo(1, 3));
    if(this.hp <= 0) {
      this.die({broadcast: !fromRemote && this.isAuthority(), killerId: opts.killerId || null});
      app.matrixSounds.play('zombiedead');
    } else if(this.onStateEvent && this.isAuthority()) {
      this.onStateEvent('hit', this, {hp: this.hp});
    }
  }

  die(opts = {}) {
    if(this.isDead) return;
    const shouldBroadcast = opts.broadcast !== undefined ? opts.broadcast : this.isAuthority();
    this.isDead = true;
    this.hp = 0;
    this.aiState = 'dead';
    this.exposeDamage = false;
    this.setDead();
    this._setCollisionEnabled(false);
    dispatchEvent(new CustomEvent('zombie-die', {detail: {id: this.name, killerId: opts.killerId || null}}));
    if(shouldBroadcast && this.onStateEvent) {
      this.onStateEvent('die', this, {killerId: opts.killerId || null});
    }
    // Respawn right after the single dead animation finishes (~2.35s)
    if(this.isAuthority()) {
      if(this._respawnTimer) clearTimeout(this._respawnTimer);
      const respawnDelayMs = Math.max(1200, Math.round(this._deadAnimDurationSec * 980));
      this._respawnTimer = setTimeout(() => {
        const key = this._pickSpawnKey();
        const coords = mapParams.zombie.startUpPositions[key];
        this.spawnPosZombie(key);
        if(this.onStateEvent && coords) {
          this.onStateEvent('respawn', this, {x: coords[0], y: coords[1], z: coords[2]});
        }
      }, respawnDelayMs);
    }
  }

  getPlayerPosition() {
    const target = this.getNearestTargetPlayer();
    return target ? target.pos : null;
  }

  getNearestTargetPlayer() {
    if(this.getTargetPlayers) {
      const players = this.getTargetPlayers();
      const head = this.zombie_bodies[0];
      if(!head || !players?.length) return null;
      const zp = vecOf(head.position);
      let best = null;
      let bestDistSq = Infinity;
      for(const p of players) {
        if(!p || p.isDead || !p.pos) continue;
        const dx = p.pos.x - zp.x;
        const dz = p.pos.z - zp.z;
        const d2 = dx * dx + dz * dz;
        if(d2 < bestDistSq) {
          bestDistSq = d2;
          best = p;
        }
      }
      return best;
    }
    const cam = app.getCamera();
    return cam ? {id: 'local', pos: vecOf(cam.position), isLocal: true} : null;
  }

  getNetState() {
    const head = this.zombie_bodies[0];
    if(!head) return null;
    return {
      id: this.name,
      x: Math.round(head.position.x * 100) / 100,
      y: Math.round(head.position.y * 100) / 100,
      z: Math.round(head.position.z * 100) / 100,
      r: Math.round((head.rotation.y || 0) * 10) / 10,
      s: this.aiState,
      h: Math.round(this.hp * 10) / 10,
      d: this.isDead ? 1 : 0
    };
  }

  applyNetState(state) {
    if(!state) return;
    this._netTarget = state;
    if(state.d && !this.isDead) {
      this.isDead = true;
      this.hp = 0;
      this.aiState = 'dead';
      this.exposeDamage = false;
      this.setDead();
      this._setCollisionEnabled(false);
    } else if(!state.d && this.isDead) {
      this.respawnAt(state.x, state.y, state.z);
    } else {
      this.hp = state.h;
      this.aiState = state.s || this.aiState;
    }
  }

  isPlayerInFront(zombiePos, rotYDeg, playerPos) {
    const zp = vecOf(zombiePos);
    const rad = (rotYDeg || 0) * DEG2RAD;
    const fx = Math.sin(rad);
    const fz = Math.cos(rad);
    const dx = playerPos.x - zp.x;
    const dz = playerPos.z - zp.z;
    const len = Math.sqrt(dx * dx + dz * dz) || 1;
    return ((dx / len) * fx + (dz / len) * fz) > 0;
  }

  rotateStep(current, target, maxStepDeg) {
    let diff = ((target - current + 540) % 360) - 180;
    const clamped = Math.max(-maxStepDeg, Math.min(maxStepDeg, diff));
    return (current + clamped + 360) % 360;
  }

  /**
   * Sample highest walkable floor/stair/step surface under (x, z)
   * that is below currentY or within climbable maxStepUp height.
   */
  _sampleWalkableY(x, currentY, z, radius = 0.45) {
    const cs = this.core.collisionSystem;
    cs._getNeighborCells(x, currentY, z, cs._staticGrid, cs._staticNeighbors);
    const neighbors = cs._staticNeighbors;
    const maxStepUp = this.aiConfig.maxStepUp;
    const maxDropSearch = 5.0;
    const footY = currentY - this._cfg.yOffset;
    let bestTop = -Infinity;

    for(let i = 0;i < neighbors.length;i++) {
      const entry = neighbors[i];
      if(entry.id === this.name) continue;
      if(entry.group === 'enemy' || entry.group === 'zombi_head') continue;
      const h = entry.half ?? {x: 1, y: 1, z: 1};
      if(Math.abs(x - entry.pos.x) > h.x + radius * 0.6) continue;
      if(Math.abs(z - entry.pos.z) > h.z + radius * 0.6) continue;
      const top = entry.pos.y + h.y;
      if(top <= footY + maxStepUp && top >= footY - maxDropSearch) {
        if(top > bestTop) bestTop = top;
      }
    }
    return bestTop > -Infinity ? bestTop + this._cfg.yOffset : currentY;
  }

  /**
   * Resolve horizontal wall collisions while treating stair steps (height <= maxStepUp)
   * as climbable instead of solid walls!
   */
  resolveStaticCollisionXZ(candidateX, candidateY, candidateZ, radius = 0.5) {
    const cs = this.core.collisionSystem;
    const stepUp = this.aiConfig.maxStepUp;
    const footY = candidateY - this._cfg.yOffset;
    cs._getNeighborCells(candidateX, candidateY, candidateZ, cs._staticGrid, cs._staticNeighbors);
    const fakePos = {x: candidateX, y: candidateY, z: candidateZ};
    const neighbors = cs._staticNeighbors;

    for(let i = 0;i < neighbors.length;i++) {
      const entry = neighbors[i];
      if(entry.group === 'floor') continue;
      if(entry.id === this.name) continue;
      if(entry.group === 'enemy' || entry.group === 'zombi_head') continue;
      const h = entry.half ?? {x: 1, y: 1, z: 1};
      const objTop = entry.pos.y + h.y;
      const objBottom = entry.pos.y - h.y;
      // Ignore surfaces entirely below feet or within climbable stair step height
      if(objTop <= footY + stepUp || footY + 1.2 <= objBottom) continue;
      // Horizontal push-out only against real vertical walls/pillars
      const dx = fakePos.x - entry.pos.x;
      const dz = fakePos.z - entry.pos.z;
      const overlapX = (radius + h.x) - Math.abs(dx);
      const overlapZ = (radius + h.z) - Math.abs(dz);
      if(overlapX <= 0 || overlapZ <= 0) continue;
      if(overlapX < overlapZ) {
        fakePos.x += dx < 0 ? -overlapX : overlapX;
      } else {
        fakePos.z += dz < 0 ? -overlapZ : overlapZ;
      }
    }

    // Update target Y to follow stairs / ramps / floor elevation smoothly
    fakePos.y = this._sampleWalkableY(fakePos.x, candidateY, fakePos.z, radius);
    return fakePos;
  }

  moveTowardPlayer(zombiePos, rotYDeg, playerPos) {
    const zp = vecOf(zombiePos);
    const dx = playerPos.x - zp.x;
    const dz = playerPos.z - zp.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    if(dist < 0.0001) return rotYDeg;

    const nx = dx / dist;
    const nz = dz / dist;
    const targetAngleY = (Math.atan2(nx, nz) * RAD2DEG + 360) % 360;
    const newRotY = this.rotateStep(rotYDeg || 0, targetAngleY, this.aiConfig.rotationStepDeg);

    const step = Math.min(this.aiConfig.stepDistance, Math.max(0, dist - this.aiConfig.attackRange));
    if(step > 0) {
      const rawX = zp.x + nx * step;
      const rawZ = zp.z + nz * step;
      const resolved = this.resolveStaticCollisionXZ(rawX, zp.y, rawZ, this.aiConfig.collisionRadius);
      // Smoothly clamp vertical climb per update step so zombies walk UP/DOWN stairs gracefully
      const dy = resolved.y - zp.y;
      const clampedY = zp.y + Math.max(-0.45, Math.min(0.45, dy));
      zombiePos.translateByXYZ(resolved.x, clampedY, resolved.z);
    }
    return newRotY;
  }

  _applyDamageToLocal(amount) {
    if(app.player?.isDead) return;
    app.matrixSounds.play('zombie2');
    app.player.takeDamage(amount);
    app.energy?.setValue(app.player.energy);
    flashDamageOverlay();
  }

  _checkLocalContactPunishment(head) {
    const cam = app.getCamera();
    if(!cam?.position || app.player?.isDead) return false;
    const zp = vecOf(head.position);
    const px = cam.position[0];
    const py = cam.position[1];
    const pz = cam.position[2];
    const dy = Math.abs(py - zp.y);
    // Ignore zombies on a different maze level/floor
    if(dy > 2.6) {
      this._wasTouchingLocal = false;
      return false;
    }
    const dx = px - zp.x;
    const dz = pz - zp.z;
    const touchR = this.aiConfig.touchRadius;
    const touching = (dx * dx + dz * dz) <= (touchR * touchR);
    if(this._touchCooldownLeft > 0) this._touchCooldownLeft--;

    if(touching) {
      // Every fresh touch punishes immediately; staying inside keeps punishing every cooldown
      if(!this._wasTouchingLocal && this._touchCooldownLeft <= 0) {
        this._wasTouchingLocal = true;
        this._touchCooldownLeft = Math.max(18, Math.round(this.attackCooldownTicks * 0.65));
        this._attackCooldownLeft = this.attackCooldownTicks;
        this._applyDamageToLocal(this.aiConfig.touchDamage);
      } else if(this._touchCooldownLeft <= 0) {
        this._touchCooldownLeft = this.attackCooldownTicks;
        this._attackCooldownLeft = this.attackCooldownTicks;
        this._applyDamageToLocal(this.attackDamage);
      }
      return true;
    }
    this._wasTouchingLocal = false;
    return false;
  }

  resolveAttack(target) {
    if(this._attackCooldownLeft > 0) {
      this._attackCooldownLeft--;
      return;
    }
    this._attackCooldownLeft = this.attackCooldownTicks;
    this.exposeDamage = true;
    this.setAttack();
    if(target && !target.isLocal && this.onAttackTarget) {
      app.matrixSounds.play('zombie2');
      this.onAttackTarget(target.id, this.attackDamage, this.name);
    } else if(target?.isLocal) {
      this._applyDamageToLocal(this.attackDamage);
    }
  }

  distanceXZ(a, b) {
    const dx = a.x - b.x;
    const dz = a.z - b.z;
    return Math.sqrt(dx * dx + dz * dz);
  }

  navigateStep() {
    if(!this._ready || !this.zombie_bodies.length) return;
    if(app.getCamera().position[1] < -10) {
      app.player.die();
    }

    if(this.isDead) {
      this._updateDeadFreeze();
      this._wasTouchingLocal = false;
      return;
    }

    const head = this.zombie_bodies[0];

    // Always punish local player contact directly (even on non-host peers) so nobody can phase through unscathed
    const touchingLocal = this._checkLocalContactPunishment(head);

    // Non-host peers interpolate authoritative snapshots from the host
    if(!this.isAuthority()) {
      if(this._netTarget) {
        const t = this._netTarget;
        const p = head.position;
        const blend = 0.22;
        p.setPosition(
          p.x + (t.x - p.x) * blend,
          p.y + (t.y - p.y) * blend,
          p.z + (t.z - p.z) * blend
        );
        const curY = head.rotation.y || 0;
        const diff = ((t.r - curY + 540) % 360) - 180;
        const nextY = (curY + diff * blend + 360) % 360;
        this.zombie_bodies.forEach(subMesh => {subMesh.rotation.y = nextY;});
        this._applyAnimKey(touchingLocal ? 'attack' : t.s);
      }
      return;
    }

    const target = this.getNearestTargetPlayer();
    const playerPos = target?.pos || null;
    if(!playerPos) {
      if(this.aiState !== 'idle') {
        this.aiState = 'idle';
        this.setIdle();
      }
      return;
    }
    this.creepFocusAttackOn = target;
    const zp = vecOf(head.position);
    const dy = Math.abs(playerPos.y - zp.y);
    const dist = this.distanceXZ(zp, playerPos);
    const inFront = this.isPlayerInFront(head.position, head.rotation.y, playerPos);
    const detectRange = inFront ? this.aiConfig.detectRangeFront : this.aiConfig.detectRangeBack;

    if(dist > detectRange && !touchingLocal) {
      if(this.aiState !== 'idle') {
        this.aiState = 'idle';
        this.setIdle();
      }
      this.exposeDamage = false;
      return;
    }

    if((dist <= this.aiConfig.attackRange && dy <= 2.6) || touchingLocal) {
      if(this.aiState !== 'attack') {
        this.aiState = 'attack';
        this.setAttack();
      }
      if(!(target?.isLocal && touchingLocal)) {
        this.resolveAttack(target);
      }
      return;
    }

    if(this.aiState !== 'chase') {
      this.aiState = 'chase';
      this.setWalk();
    }
    if(this._attackCooldownLeft > 0) this._attackCooldownLeft--;
    const newRotY = this.moveTowardPlayer(head.position, head.rotation.y, playerPos);
    this.zombie_bodies.forEach(subMesh => {subMesh.rotation.y = newRotY;});
    this.exposeDamage = false;
  }

  _rotAnimHandle = null;

  smoothRotateTo(subMesh, targetY, durationMs = 900) {
    if(this._rotAnimHandle) cancelAnimationFrame(this._rotAnimHandle);
    const startY = subMesh.rotation.y;
    let diff = ((targetY - startY + 540) % 360) - 180;
    const startTime = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      subMesh.rotation.y = (startY + diff * t + 360) % 360;
      if(t < 1) {
        this._rotAnimHandle = requestAnimationFrame(step);
      } else {
        this._rotAnimHandle = null;
      }
    };
    this._rotAnimHandle = requestAnimationFrame(step);
  }

  attachEvents() {
    app.autoUpdate.push({update: () => {this.navigateStep();}});
    addEventListener(`animationEnd-${this.zombie_bodies[0].name}`, () => {
      if(this.isDead || !this.isAuthority()) return;
      if(randomIntFromTo(0, 50) < 1) {
        app.matrixSounds.play('zombie' + randomIntFromTo(1, 4));
      }
    });
  }
}