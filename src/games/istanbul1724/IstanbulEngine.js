import * as THREE from 'three';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  CHARACTERS,
  LANDMARKS,
  NPC_DEFS,
  SIBLING_MEET_DISTANCE,
  WORLD_BOUNDS,
  WORLD_INTERACTABLES,
} from './constants.js';
import {
  animateCharacterRig,
  buildOttomanNpc,
  buildYasirCharacter,
  buildZeynepCharacter,
} from './characters.js';
import { buildIstanbulWorld } from './worldBuilder.js';
import { setTextureMaxAnisotropy } from './textures.js';
import { IstanbulAudioEngine } from './audio.js';

const GRAVITY = 21.0;

export class IstanbulEngine {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks; // { onHudUpdate, onInteract, onBrainstorm, onToast, onCharacterChange }
    this.disposed = false;
    this.paused = false;

    this.audio = new IstanbulAudioEngine();
    this.questState = {};
    this.lastToastTime = 0;

    // Three.js sahne, kamera ve yüksek kaliteli PBR renderer kurulumu
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#d2b08e', 0.0064);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(54, w / h, 0.15, 520);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(dpr);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    // Maksimum anizotropik doku keskinliği
    setTextureMaxAnisotropy(this.renderer.capabilities.getMaxAnisotropy());

    // Fiziksel Atmosferik Gökyüzü (Preetham + Volümetrik Bulutlar) ve IBL Ortam Yansıması
    this.sky = new Sky();
    this.sky.scale.setScalar(480);
    const skyUniforms = this.sky.material.uniforms;
    skyUniforms.turbidity.value = 5.5;
    skyUniforms.rayleigh.value = 1.85;
    skyUniforms.mieCoefficient.value = 0.0055;
    skyUniforms.mieDirectionalG.value = 0.82;
    skyUniforms.cloudCoverage.value = 0.36;
    skyUniforms.cloudDensity.value = 0.42;
    skyUniforms.cloudElevation.value = 0.55;
    const sunDir = new THREE.Vector3();
    const phi = THREE.MathUtils.degToRad(90 - 22); // Altın saat güneş açısı
    const theta = THREE.MathUtils.degToRad(138);
    sunDir.setFromSphericalCoords(1, phi, theta);
    skyUniforms.sunPosition.value.copy(sunDir);

    // PMREM IBL yansıma haritasını doğrudan gökyüzünden üret
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    pmremGenerator.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    const envSky = new Sky();
    envSky.scale.setScalar(100);
    Object.keys(skyUniforms).forEach((k) => {
      if (envSky.material.uniforms[k]) {
        envSky.material.uniforms[k].value =
          skyUniforms[k].value instanceof THREE.Vector3
            ? skyUniforms[k].value.clone()
            : skyUniforms[k].value;
      }
    });
    envSky.material.uniforms.showSunDisc.value = 0;
    envScene.add(envSky);
    this.envRT = pmremGenerator.fromScene(envScene, 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.72;
    pmremGenerator.dispose();

    skyUniforms.showSunDisc.value = 1;
    this.scene.add(this.sky);

    // Altın saat İstanbul üç noktalı sinematik ışıklandırma + yüksek çözünürlüklü gölge
    const hemi = new THREE.HemisphereLight('#ffebd2', '#524034', 0.68);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight('#ffddb0', 2.45);
    sun.position.copy(sunDir).multiplyScalar(68);
    sun.castShadow = true;
    const shadowRes = this.renderer.capabilities.maxTextureSize >= 4096 ? 4096 : 2048;
    sun.shadow.mapSize.set(shadowRes, shadowRes);
    sun.shadow.camera.near = 6;
    sun.shadow.camera.far = 160;
    const d = 46;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.00035;
    sun.shadow.normalBias = 0.028;
    sun.shadow.radius = 2.4;
    this.scene.add(sun);

    const fillLight = new THREE.DirectionalLight('#93c5fd', 0.42);
    fillLight.position.set(-34, 22, 30);
    this.scene.add(fillLight);

    // 4x MSAA + Sinematik Bloom + ACES Filmic OutputPass
    const rt = new THREE.WebGLRenderTarget(Math.max(1, w * dpr), Math.max(1, h * dpr), {
      type: THREE.HalfFloatType,
      samples: this.renderer.capabilities.isWebGL2 ? 4 : 0,
    });
    this.composer = new EffectComposer(this.renderer, rt);
    this.composer.setPixelRatio(dpr);
    this.composer.setSize(w, h);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.24, 0.5, 0.92);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    // 1724 İstanbul mahallesini kur
    const { colliders, animated } = buildIstanbulWorld(this.scene);
    this.colliders = colliders;
    this.animated = animated;

    // Güneş ışığında süzülen atmosferik altın toz zerrecikleri
    this.dustMotes = this.createAmbientDust();
    this.scene.add(this.dustMotes);

    // Zaman geçidi açıldığında fırlayacak yıldız parçacıkları
    this.portalParticles = this.createPortalParticles();
    this.portalParticles.visible = false;
    this.animated.portalGroup.add(this.portalParticles);

    // Oynanabilir kardeşler: Yasir & Zeynep
    this.rigs = {
      yasir: buildYasirCharacter(),
      zeynep: buildZeynepCharacter(),
    };
    this.scene.add(this.rigs.yasir.root);
    this.scene.add(this.rigs.zeynep.root);

    this.charStates = {
      yasir: {
        ...CHARACTERS.yasir.spawn,
        vy: 0,
        isGrounded: true,
        isCrouching: false,
        speedRatio: 0,
        isRunning: false,
        reachTimer: 0,
        talkTimer: 0,
        stepAccum: 0,
      },
      zeynep: {
        ...CHARACTERS.zeynep.spawn,
        vy: 0,
        isGrounded: true,
        isCrouching: false,
        speedRatio: 0,
        isRunning: false,
        reachTimer: 0,
        talkTimer: 0,
        stepAccum: 0,
      },
    };
    this.activeCharId = 'yasir';
    this.syncCharacterMeshes();

    // 1700'ler Mahalle NPC'leri
    this.npcs = NPC_DEFS.map((def) => {
      const npc = buildOttomanNpc(def);
      npc.root.position.set(def.x, 0, def.z);
      npc.root.rotation.y = def.yaw || 0;
      this.scene.add(npc.root);
      return npc;
    });

    // Üçüncü şahıs kamera durumu (açılışta Yasir'in arkasından Büyük Meydan'a bakar)
    this.camYaw = -2.45;
    this.camPitch = 0.28;
    this.camDistance = 5.2;
    this.camLookPos = new THREE.Vector3(
      this.charStates.yasir.x,
      1.3,
      this.charStates.yasir.z
    );
    this.isDragging = false;
    this.lastMouse = { x: 0, y: 0 };

    // Girdi durumları
    this.keys = {};
    this.virtualInput = { x: 0, z: 0, run: false };
    this.nearestPrompt = null;
    this.hudSyncAccum = 0;
    this.elapsedTime = 0;
    this.lastFrameTime = performance.now();

    this.bindEvents();
    this.animate = this.animate.bind(this);
    this.rafId = requestAnimationFrame(this.animate);
  }

  createAmbientDust() {
    const count = 160;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 72;
      positions[i * 3 + 1] = 0.6 + Math.random() * 11;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 70;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: '#ffe8b6',
      size: 0.09,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    return new THREE.Points(geo, mat);
  }

  createPortalParticles() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 0.4 + Math.random() * 2.1;
      positions[i * 3] = Math.cos(ang) * rad;
      positions[i * 3 + 1] = Math.random() * 5.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: '#fef08a',
      size: 0.19,
      transparent: true,
      opacity: 0.9,
    });
    return new THREE.Points(geo, mat);
  }

  emitToast(msg) {
    const now = performance.now();
    if (now - this.lastToastTime < 2400) return;
    this.lastToastTime = now;
    this.callbacks.onToast?.(msg);
  }

  setPaused(flag) {
    this.paused = Boolean(flag);
    if (this.paused) {
      this.keys = {};
      this.isDragging = false;
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock?.();
      }
    }
  }

  setMuted(flag) {
    this.audio.setMuted(flag);
  }

  startAudio() {
    this.audio.startAmbience();
  }

  setVirtualMove(x, z, run = false) {
    this.virtualInput.x = x;
    this.virtualInput.z = z;
    this.virtualInput.run = run;
  }

  triggerJump() {
    if (this.paused) return;
    this.audio.startAmbience();
    const st = this.charStates[this.activeCharId];
    const spec = CHARACTERS[this.activeCharId];
    if (st.isGrounded) {
      if (st.isCrouching && !this.canStandUp(this.activeCharId)) {
        this.emitToast('Başının üstünde alçak kemer var, önce geçitten çık!');
        return;
      }
      st.isCrouching = false;
      st.vy = spec.jumpVelocity;
      st.isGrounded = false;
      this.audio.playSfx('jump');

      // Zeynep sandıkların hemen yanındayken zıplarsa yardımcı ipucu ver
      if (this.activeCharId === 'zeynep') {
        const distCrate = Math.hypot(st.x - 21.8, st.z - 12.2);
        if (distCrate < 2.6 && st.y < 0.2) {
          this.emitToast(
            'Bu sandıklar bana biraz yüksek! TAB ile Yasir abime geçip (SPACE) zıplayarak tırmanabilirsin.'
          );
        }
      }
    }
  }

  toggleCrouch() {
    if (this.paused) return;
    const st = this.charStates[this.activeCharId];
    if (st.isCrouching) {
      if (!this.canStandUp(this.activeCharId)) {
        this.emitToast('Kemerin altındayken ayağa kalkılamaz, önce dışarı çık!');
        return;
      }
      st.isCrouching = false;
    } else {
      st.isCrouching = true;
    }
  }

  switchCharacter(targetId = null) {
    const nextId =
      targetId || (this.activeCharId === 'yasir' ? 'zeynep' : 'yasir');
    if (nextId === this.activeCharId) return;
    this.activeCharId = nextId;
    this.audio.startAmbience();
    this.audio.playSfx('switch');
    this.callbacks.onCharacterChange?.(nextId);
  }

  triggerReachAnimation(charId = null) {
    const id = charId || this.activeCharId;
    if (this.charStates[id]) {
      this.charStates[id].reachTimer = 0.55;
    }
  }

  triggerInteract() {
    if (this.paused) return;
    this.audio.startAmbience();
    this.triggerReachAnimation(this.activeCharId);
    if (!this.nearestPrompt) {
      this.emitToast('Yakında etkileşime girilecek bir kişi ya da nesne yok.');
      return;
    }
    const st = this.charStates[this.activeCharId];
    if (this.nearestPrompt.x != null && this.nearestPrompt.z != null) {
      st.yaw = Math.atan2(
        this.nearestPrompt.x - st.x,
        this.nearestPrompt.z - st.z
      );
    }
    if (this.nearestPrompt.kind === 'npc') {
      st.talkTimer = 1.6;
      const npcObj = this.npcs.find((n) => n.def.id === this.nearestPrompt.id);
      if (npcObj) {
        npcObj.root.rotation.y = Math.atan2(
          st.x - npcObj.root.position.x,
          st.z - npcObj.root.position.z
        );
      }
      this.audio.playSfx('talk');
    }
    this.callbacks.onInteract?.(this.nearestPrompt, this.activeCharId);
  }

  triggerBrainstorm() {
    if (this.paused) return;
    this.audio.startAmbience();
    const y = this.charStates.yasir;
    const z = this.charStates.zeynep;
    const dist = Math.hypot(y.x - z.x, y.z - z.z);
    if (dist > SIBLING_MEET_DISTANCE) {
      this.emitToast(
        'Fikir alışverişi için Yasir ve Zeynep yan yana olmalı! TAB ile diğer kardeşe geçip yanına getir.'
      );
      return;
    }
    // İki kardeş birbirine döner ve konuşma hareketi yapar
    y.yaw = Math.atan2(z.x - y.x, z.z - y.z);
    z.yaw = Math.atan2(y.x - z.x, y.z - z.z);
    y.talkTimer = 2.2;
    z.talkTimer = 2.2;
    this.audio.playSfx('brainstorm');
    const nearLandmark = this.findNearestLandmark((y.x + z.x) / 2, (y.z + z.z) / 2);
    this.callbacks.onBrainstorm?.(nearLandmark?.id || null);
  }

  syncQuestState(q) {
    this.questState = q || {};
    if (this.animated.floatingRelics.usturlab_pedestal) {
      this.animated.floatingRelics.usturlab_pedestal.visible = !q.gotUsturlab;
    }
    if (this.animated.floatingRelics.durbun_shelf) {
      this.animated.floatingRelics.durbun_shelf.visible = !q.gotSpyglass;
    }
    if (this.animated.chestLid) {
      this.animated.chestLid.rotation.x = q.gotTulipSeal ? -1.7 : 0;
    }
    // Portal soketleri toplanan her yadigarla yanar
    const flags = [Boolean(q.gotUsturlab), Boolean(q.gotCompass), Boolean(q.gotTulipSeal)];
    this.animated.portalSockets.forEach((sock, i) => {
      const lit = flags[i];
      sock.material.color.set(lit ? '#fde047' : '#334155');
      sock.material.emissive.set(lit ? '#f59e0b' : '#0284c7');
      sock.material.emissiveIntensity = lit ? 1.8 : 0.2;
    });

    if (this.portalParticles) {
      this.portalParticles.visible = Boolean(q.portalActivated);
    }
    if (this.animated.portalVortex) {
      const active = Boolean(q.portalActivated);
      this.animated.portalVortex.disc.material.opacity = active ? 0.78 : 0.16;
      this.animated.portalVortex.ring1.material.opacity = active ? 0.95 : 0.45;
      this.animated.portalVortex.ring2.material.opacity = active ? 0.95 : 0.55;
    }
    if (this.animated.portalLight) {
      this.animated.portalLight.intensity = q.portalActivated ? 6.5 : 1.8;
    }
  }

  playSound(type) {
    this.audio.playSfx(type);
  }

  requestPointerLock() {
    this.audio.startAmbience();
    this.renderer.domElement.requestPointerLock?.();
  }

  bindEvents() {
    this.onKeyDown = (e) => {
      if (this.paused) return;
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      const code = e.code;
      this.keys[code] = true;

      if (code === 'Space') {
        e.preventDefault();
        this.triggerJump();
      } else if (code === 'KeyC' || code === 'ControlLeft') {
        if (!e.repeat) this.toggleCrouch();
      } else if (code === 'Tab' || code === 'KeyQ') {
        e.preventDefault();
        if (!e.repeat) this.switchCharacter();
      } else if (code === 'KeyF' || code === 'KeyE' || code === 'KeyR') {
        if (!e.repeat) this.triggerInteract();
      } else if (code === 'KeyB' || code === 'KeyG') {
        if (!e.repeat) this.triggerBrainstorm();
      } else if (code === 'KeyV') {
        if (!e.repeat) {
          const st = this.charStates[this.activeCharId];
          this.camYaw = st.yaw + Math.PI;
          this.camPitch = 0.28;
        }
      }
    };

    this.onKeyUp = (e) => {
      this.keys[e.code] = false;
    };

    this.onMouseDown = (e) => {
      if (this.paused) return;
      this.audio.startAmbience();
      if (e.button === 0 || e.button === 2) {
        this.isDragging = true;
        this.lastMouse = { x: e.clientX, y: e.clientY };
      }
    };

    this.onMouseUp = () => {
      this.isDragging = false;
    };

    this.onMouseMove = (e) => {
      if (this.paused) return;
      const locked = document.pointerLockElement === this.renderer.domElement;
      if (!locked && !this.isDragging) return;

      const dx = locked ? e.movementX : e.clientX - this.lastMouse.x;
      const dy = locked ? e.movementY : e.clientY - this.lastMouse.y;
      this.lastMouse = { x: e.clientX, y: e.clientY };

      this.camYaw -= dx * 0.0055;
      this.camPitch = Math.max(0.08, Math.min(1.15, this.camPitch + dy * 0.0045));
    };

    this.onWheel = (e) => {
      if (this.paused) return;
      this.camDistance = Math.max(
        2.6,
        Math.min(9.5, this.camDistance + e.deltaY * 0.004)
      );
    };

    this.onResize = () => {
      if (!this.container || this.disposed) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.composer?.setSize(w, h);
      this.bloomPass?.setSize(w, h);
    };

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.renderer.domElement.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('mousemove', this.onMouseMove);
    this.renderer.domElement.addEventListener('wheel', this.onWheel, { passive: true });
    window.addEventListener('resize', this.onResize);
  }

  getCharacterHeight(charId) {
    const spec = CHARACTERS[charId];
    return this.charStates[charId].isCrouching ? spec.crouchHeightM : spec.heightM;
  }

  canStandUp(charId) {
    const st = this.charStates[charId];
    const spec = CHARACTERS[charId];
    const r = spec.radius;
    const standTop = st.y + spec.heightM;

    for (const col of this.colliders) {
      const overlapsXZ =
        st.x + r > col.minX &&
        st.x - r < col.maxX &&
        st.z + r > col.minZ &&
        st.z - r < col.maxZ;
      if (overlapsXZ && col.minY > st.y + 0.1 && col.minY < standTop) {
        return false;
      }
    }
    return true;
  }

  resolveMovement(charId, dx, dz, dt) {
    const st = this.charStates[charId];
    const spec = CHARACTERS[charId];
    const r = spec.radius;
    const h = this.getCharacterHeight(charId);

    // X ekseni hareket & çarpışma kontrolü
    let nextX = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, st.x + dx));
    let hitArch = false;
    for (const col of this.colliders) {
      const overlapsY = st.y + h > col.minY + 0.04 && st.y < col.maxY - 0.14;
      if (!overlapsY) continue;
      if (
        nextX + r > col.minX &&
        nextX - r < col.maxX &&
        st.z + r > col.minZ &&
        st.z - r < col.maxZ
      ) {
        if (col.tag === 'low_arch') hitArch = true;
        nextX = st.x;
        break;
      }
    }
    st.x = nextX;

    // Z ekseni hareket & çarpışma kontrolü
    let nextZ = Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.maxZ, st.z + dz));
    for (const col of this.colliders) {
      const overlapsY = st.y + h > col.minY + 0.04 && st.y < col.maxY - 0.14;
      if (!overlapsY) continue;
      if (
        st.x + r > col.minX &&
        st.x - r < col.maxX &&
        nextZ + r > col.minZ &&
        nextZ - r < col.maxZ
      ) {
        if (col.tag === 'low_arch') hitArch = true;
        nextZ = st.z;
        break;
      }
    }
    st.z = nextZ;

    if (hitArch) {
      this.audio.playSfx('bump');
      if (charId === 'yasir') {
        this.emitToast(
          'Burası çok alçak, sığamıyorum! TAB ile Zeynep’e geçip C ile eğilerek girebilirsin!'
        );
      } else if (!st.isCrouching) {
        this.emitToast(
          'Alçak taş kemer! C tuşuna basıp eğilerek bu gizli geçitten rahatça geçebilirim!'
        );
      }
    }

    // Dikey fizik (yerçekimi, platformlara iniş & tavan kontrolü)
    st.vy -= GRAVITY * dt;
    let nextY = st.y + st.vy * dt;
    let groundY = 0;

    for (const col of this.colliders) {
      if (!col.walkableTop) continue;
      const insideXZ =
        st.x + r * 0.72 > col.minX &&
        st.x - r * 0.72 < col.maxX &&
        st.z + r * 0.72 > col.minZ &&
        st.z - r * 0.72 < col.maxZ;
      if (insideXZ && st.y >= col.maxY - 0.22 && nextY <= col.maxY) {
        groundY = Math.max(groundY, col.maxY);
      }
    }

    if (nextY <= groundY) {
      st.y = groundY;
      st.vy = 0;
      st.isGrounded = true;
    } else {
      st.y = nextY;
      st.isGrounded = false;
    }
  }

  findNearestLandmark(x, z) {
    let best = null;
    let bestDist = Infinity;
    for (const lm of LANDMARKS) {
      const d = Math.hypot(x - lm.x, z - lm.z);
      if (d < bestDist) {
        bestDist = d;
        best = { ...lm, distance: d };
      }
    }
    return bestDist < 10 ? best : null;
  }

  computeNearestPrompt() {
    const st = this.charStates[this.activeCharId];
    const range = CHARACTERS[this.activeCharId].reachRange;
    let best = null;
    let bestDist = Infinity;

    // 1) NPC'ler
    for (const npc of this.npcs) {
      const d = Math.hypot(
        st.x - npc.root.position.x,
        st.z - npc.root.position.z
      );
      if (d < range + 0.7 && d < bestDist) {
        bestDist = d;
        best = {
          kind: 'npc',
          id: npc.def.id,
          label: `${npc.def.name} ile Konuş`,
          icon: '💬',
          x: npc.root.position.x,
          z: npc.root.position.z,
        };
      }
    }

    // 2) Etkileşimli Dünya Objeleri (Kitabe, Usturlab, Dürbün, Bronz Sandık, Zaman Geçidi)
    const q = this.questState;
    Object.values(WORLD_INTERACTABLES).forEach((obj) => {
      if (obj.id === 'usturlab_pedestal' && q.gotUsturlab) return;
      if (obj.id === 'durbun_shelf' && q.gotSpyglass) return;

      if (obj.id === 'durbun_shelf' && st.y < 1.75) return;

      const dXZ = Math.hypot(st.x - obj.x, st.z - obj.z);
      const dY = Math.abs(st.y + 0.9 - obj.y);
      const maxXZ = obj.id === 'zaman_gecidi' ? 4.4 : range + 0.4;
      const maxY = obj.id === 'durbun_shelf' ? 1.6 : 2.3;

      if (dXZ < maxXZ && dY < maxY && dXZ < bestDist) {
        bestDist = dXZ;
        let label = `${obj.name} — İncele`;
        if (obj.id === 'usturlab_pedestal') label = 'Altın Usturlab Çarkını Al';
        else if (obj.id === 'durbun_shelf') label = 'Bakır Dürbünü Uzanıp Al';
        else if (obj.id === 'cesme_sandik')
          label = q.gotTulipSeal ? 'Açık Bronz Sandık' : 'Kadim Bronz Sandığı Aç';
        else if (obj.id === 'zaman_gecidi')
          label = q.portalActivated
            ? 'Zaman Geçidi Açık!'
            : 'Gizli Zaman Geçidini İncele / Aç';

        best = {
          kind: 'object',
          id: obj.id,
          label,
          icon: obj.icon,
          x: obj.x,
          z: obj.z,
        };
      }
    });

    this.nearestPrompt = best;
    return best;
  }

  syncCharacterMeshes() {
    ['yasir', 'zeynep'].forEach((id) => {
      const st = this.charStates[id];
      const rig = this.rigs[id];
      rig.root.position.set(st.x, st.y, st.z);
      rig.root.rotation.y = st.yaw;
      // Aktif olmayan kardeşin üstünde uzaktan görünür isim etiketi durur
      rig.marker.visible = id !== this.activeCharId;
    });
  }

  updateWorldAnimations(dt) {
    const t = this.elapsedTime;

    // Volümetrik bulut akışı & güneş tozu zerrecikleri
    if (this.sky?.material?.uniforms?.time) {
      this.sky.material.uniforms.time.value = t * 0.65;
    }
    if (this.dustMotes) {
      this.dustMotes.rotation.y = t * 0.015;
      this.dustMotes.position.y = Math.sin(t * 0.45) * 0.25;
    }

    // Akan çeşme suları
    this.animated.waterStreams.forEach(({ mesh, phase }) => {
      const s = 0.88 + Math.sin(t * 14 + phase) * 0.14;
      mesh.scale.set(s, 1, s);
    });

    // Kestane ocağı dumanları
    this.animated.smokePuffs.forEach(({ mesh, offset }) => {
      const cycle = (t * 0.65 + offset) % 1;
      mesh.position.y = 1.45 + cycle * 1.9;
      mesh.position.x = -0.2 + Math.sin(t * 2 + offset * 4) * 0.14;
      const sc = 0.65 + cycle * 1.45;
      mesh.scale.setScalar(sc);
      mesh.material.opacity = (1 - cycle) * 0.36;
    });

    // Lalelerin boğaz rüzgarında sallanışı
    this.animated.tulips.forEach(({ group, phase }) => {
      group.rotation.z = Math.sin(t * 2.1 + phase) * 0.08;
    });

    // Havada dönen yadigarlar (Usturlab & Dürbün)
    Object.entries(this.animated.floatingRelics).forEach(([key, mesh]) => {
      if (!mesh.visible) return;
      mesh.rotation.y = t * 1.4;
      const baseY = key === 'durbun_shelf' ? 2.55 : 1.05;
      mesh.position.y = baseY + Math.sin(t * 2.8) * 0.09;
    });

    // Sokak fenerleri & köz ışığı titreşimi
    this.animated.lanternLights.forEach(({ light, base, phase }) => {
      light.intensity = base + Math.sin(t * 7.5 + phase) * 0.2;
    });

    // Gökyüzünde süzülen İstanbul Martıları
    this.animated.seagulls.forEach((g) => {
      const ang = t * g.speed + g.offset;
      const gx = Math.cos(ang) * g.radius;
      const gz = Math.sin(ang) * g.radius;
      g.group.position.set(gx, g.height + Math.sin(t * 1.5 + g.offset) * 1.1, gz);
      g.group.rotation.y = -ang;
      const flap = Math.sin(t * 5.5 + g.offset * 2) * 0.35;
      g.lw.rotation.z = flap;
      g.rw.rotation.z = -flap;
    });

    // Simitçi Yusuf'un meydan çevresinde gezintisi + NPC canlı nefes hareketi
    this.npcs.forEach((npc, idx) => {
      if (npc.def.patrolRadius) {
        npc.patrolAngle += dt * npc.def.patrolSpeed;
        const nx =
          npc.def.patrolCenter.x + Math.cos(npc.patrolAngle) * npc.def.patrolRadius;
        const nz =
          npc.def.patrolCenter.z + Math.sin(npc.patrolAngle) * npc.def.patrolRadius;
        npc.root.position.set(nx, 0, nz);
        npc.root.rotation.y = -npc.patrolAngle;
        npc.body.position.y = Math.abs(Math.sin(t * 7)) * 0.035;
      } else {
        npc.body.position.y = Math.sin(t * 2 + idx) * 0.012;
      }
    });

    // Zaman Geçidi Girdabı & Parçacık Akışı
    if (this.animated.portalVortex) {
      const speed = this.questState.portalActivated ? 2.4 : 0.45;
      this.animated.portalVortex.ring1.rotation.z += dt * speed;
      this.animated.portalVortex.ring2.rotation.z -= dt * speed * 1.4;
      this.animated.portalVortex.disc.rotation.z += dt * speed * 0.7;
    }
    if (this.portalParticles && this.portalParticles.visible) {
      this.portalParticles.rotation.y += dt * 1.1;
      const posAttr = this.portalParticles.geometry.attributes.position;
      for (let i = 0; i < posAttr.count; i += 1) {
        let py = posAttr.getY(i) + dt * 1.8;
        if (py > 5.4) py = 0.2;
        posAttr.setY(i, py);
      }
      posAttr.needsUpdate = true;
    }
  }

  animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);

    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
    this.lastFrameTime = now;
    this.elapsedTime += dt;

    // Hareket girdisi (klavye + dokunmatik)
    let moveRight = this.virtualInput.x;
    let moveForward = this.virtualInput.z;
    if (!this.paused) {
      if (this.keys.KeyW || this.keys.ArrowUp) moveForward += 1;
      if (this.keys.KeyS || this.keys.ArrowDown) moveForward -= 1;
      if (this.keys.KeyD || this.keys.ArrowRight) moveRight += 1;
      if (this.keys.KeyA || this.keys.ArrowLeft) moveRight -= 1;
    }

    const len = Math.hypot(moveRight, moveForward);
    const activeId = this.activeCharId;
    const st = this.charStates[activeId];
    const spec = CHARACTERS[activeId];

    const isRunning =
      !st.isCrouching &&
      (Boolean(this.keys.ShiftLeft || this.keys.ShiftRight) || this.virtualInput.run);

    let dx = 0;
    let dz = 0;
    if (!this.paused && len > 0.05) {
      const nx = moveRight / Math.max(1, len);
      const nz = moveForward / Math.max(1, len);

      // Kamera yönüne göre dünya X-Z hareketi
      const forwardX = -Math.sin(this.camYaw);
      const forwardZ = -Math.cos(this.camYaw);
      const rightX = Math.cos(this.camYaw);
      const rightZ = -Math.sin(this.camYaw);

      const dirX = forwardX * nz + rightX * nx;
      const dirZ = forwardZ * nz + rightZ * nx;
      const moveSpeed = st.isCrouching
        ? spec.crouchSpeed
        : isRunning
        ? spec.runSpeed
        : spec.walkSpeed;

      dx = dirX * moveSpeed * dt;
      dz = dirZ * moveSpeed * dt;

      const targetYaw = Math.atan2(dirX, dirZ);
      let diff = targetYaw - st.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      st.yaw += diff * Math.min(1, dt * 13);

      st.speedRatio = isRunning ? 1.0 : 0.62;
      st.isRunning = isRunning;

      if (st.isGrounded) {
        st.stepAccum += dt * (isRunning ? 3.2 : st.isCrouching ? 1.6 : 2.1);
        if (st.stepAccum >= 1) {
          st.stepAccum = 0;
          this.audio.playStep(activeId === 'zeynep', isRunning, st.isCrouching);
        }
      }
    } else {
      st.speedRatio = 0;
      st.isRunning = false;
    }

    this.resolveMovement(activeId, dx, dz, dt);

    // Diğer kardeş de yerçekimine tabi kalsın & idle nefes alsın
    const otherId = activeId === 'yasir' ? 'zeynep' : 'yasir';
    const otherSt = this.charStates[otherId];
    otherSt.speedRatio = 0;
    otherSt.isRunning = false;
    this.resolveMovement(otherId, 0, 0, dt);

    // Uzanma / konuşma sayaçları ve eklemli animasyonlar
    ['yasir', 'zeynep'].forEach((id) => {
      const s = this.charStates[id];
      if (s.reachTimer > 0) s.reachTimer = Math.max(0, s.reachTimer - dt);
      if (s.talkTimer > 0) s.talkTimer = Math.max(0, s.talkTimer - dt);
      animateCharacterRig(
        this.rigs[id],
        {
          speedRatio: s.speedRatio,
          isRunning: s.isRunning,
          isCrouching: s.isCrouching,
          isGrounded: s.isGrounded,
          reachTimer: s.reachTimer,
          talkTimer: s.talkTimer,
          time: this.elapsedTime,
        },
        dt
      );
    });

    this.syncCharacterMeshes();
    this.updateWorldAnimations(dt);

    // Çeşmeye göre 3B su sesi seviyesi
    const distFountain = Math.hypot(st.x, st.z);
    this.audio.updateSpatialFountain(distFountain);

    // Üçüncü şahıs yumuşak kamera takibi
    const targetHeight = st.y + (activeId === 'zeynep' ? 0.85 : 1.28) - (st.isCrouching ? 0.25 : 0);
    const desiredLook = new THREE.Vector3(st.x, targetHeight, st.z);
    this.camLookPos.lerp(desiredLook, Math.min(1, dt * 8.5));

    const horizDist = Math.cos(this.camPitch) * this.camDistance;
    const vertOffset = Math.sin(this.camPitch) * this.camDistance;
    const camX = Math.max(
      WORLD_BOUNDS.minX + 0.8,
      Math.min(WORLD_BOUNDS.maxX - 0.8, this.camLookPos.x + Math.sin(this.camYaw) * horizDist)
    );
    const camZ = Math.max(
      WORLD_BOUNDS.minZ + 0.8,
      Math.min(WORLD_BOUNDS.maxZ - 0.8, this.camLookPos.z + Math.cos(this.camYaw) * horizDist)
    );
    const camY = Math.max(0.55, this.camLookPos.y + vertOffset);

    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(this.camLookPos);

    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    // HUD verilerini düzenli senkronize et (~10Hz)
    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.1) {
      this.hudSyncAccum = 0;
      const prompt = this.computeNearestPrompt();
      const ySt = this.charStates.yasir;
      const zSt = this.charStates.zeynep;
      const siblingDist = Math.hypot(ySt.x - zSt.x, ySt.z - zSt.z);
      const nearLandmark = this.findNearestLandmark(st.x, st.z);

      let posture = 'Duruyor';
      if (!st.isGrounded) posture = 'Zıplıyor';
      else if (st.isCrouching) posture = st.speedRatio > 0 ? 'Eğilerek Yürüyor' : 'Eğilmiş';
      else if (st.isRunning && st.speedRatio > 0) posture = 'Koşuyor';
      else if (st.speedRatio > 0) posture = 'Yürüyor';

      this.callbacks.onHudUpdate?.({
        activeCharId: activeId,
        posture,
        isCrouching: st.isCrouching,
        prompt,
        siblingDist,
        siblingsNear: siblingDist <= SIBLING_MEET_DISTANCE,
        nearLandmark,
        positions: {
          yasir: { x: ySt.x, z: ySt.z, yaw: ySt.yaw },
          zeynep: { x: zSt.x, z: zSt.z, yaw: zSt.yaw },
        },
        camYaw: this.camYaw,
      });
    }
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('resize', this.onResize);
    this.renderer.domElement.removeEventListener('mousedown', this.onMouseDown);
    this.renderer.domElement.removeEventListener('wheel', this.onWheel);
    this.audio.dispose();
    this.envRT?.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
