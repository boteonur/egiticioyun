import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  COLS,
  JOKER_COLOR,
  KARMA_EXCHANGE_COST,
  RANK_MILESTONES,
  ROWS,
  getDropIntervalMs,
  getLevelFromScore,
  getRankInfoFromScore,
  rollNextJokerCountdown,
} from './constants.js';
import {
  applyGravity,
  assignJokerLetterToGrid,
  assignJokerLetterToPiece,
  canPlacePiece,
  clearCellsFromGrid,
  createEmptyGrid,
  createPiece,
  findWordsOnBoard,
  getPerCubeDropTargets,
  replaceLetterInGrid,
  replaceLetterInPiece,
  rotatePieceShape,
  shiftPieceLetters,
  shuffleSettledGridLetters,
  stepPieceDownWithDetach,
} from './logic.js';
import { KelimeKupuSound } from './sound.js';

const CELL_SIZE = 1;
const BOARD_W = COLS * CELL_SIZE;
const BOARD_H = ROWS * CELL_SIZE;

function colToX(col) {
  return col - (COLS - 1) / 2;
}

function rowToY(row) {
  return (ROWS - 1) / 2 - row;
}

function adjustHex(hex, factor) {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, Math.min(1, hsl.s * 1.04), Math.max(0, Math.min(1, hsl.l * factor)));
  return `#${c.getHexString()}`;
}

function lightenHex(hex, amount = 0.25) {
  const c = new THREE.Color(hex);
  const white = new THREE.Color('#fff5e0');
  c.lerp(white, amount);
  return `#${c.getHexString()}`;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// Deterministik basit pseudo-rastgele sayı (aynı harf dokusu her zaman aynı estetik damara sahip olsun)
function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawWoodGrainOverlay(ctx, size, seed, darkAlpha = 0.14, lightAlpha = 0.08) {
  const rng = seededRand(seed);
  // İnce dalgalı ahşap damarları
  for (let i = 0; i < 42; i += 1) {
    const baseY = rng() * size;
    const amp = 2 + rng() * 9;
    const freq = 0.008 + rng() * 0.018;
    const phase = rng() * Math.PI * 2;
    const isLight = rng() > 0.62;
    ctx.beginPath();
    ctx.lineWidth = 0.9 + rng() * 2.4;
    ctx.strokeStyle = isLight
      ? `rgba(255, 240, 210, ${lightAlpha * (0.5 + rng() * 0.8)})`
      : `rgba(24, 13, 6, ${darkAlpha * (0.5 + rng() * 0.85)})`;
    for (let x = 0; x <= size; x += 12) {
      const y = baseY + Math.sin(x * freq + phase) * amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Hafif mikro gözenekler
  ctx.fillStyle = `rgba(22, 12, 5, ${darkAlpha * 0.65})`;
  for (let i = 0; i < 90; i += 1) {
    const x = rng() * size;
    const y = rng() * size;
    const w = 6 + rng() * 22;
    ctx.fillRect(x, y, w, 1.1);
  }
}

export class KelimeKupuEngine {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.dictionarySet = new Set();
    this.sound = new KelimeKupuSound();

    // Oyun durumu
    this.state = 'IDLE'; // IDLE | FALLING | FAST_DROPPING | LOCK_BOUNCE | WORD_HIGHLIGHT | WORD_VANISH | GRAVITY_CASCADE | JOKER_PICK | PAUSED | GAME_OVER
    this.prevStateBeforePause = 'FALLING';
    this.prevStateBeforeJoker = 'FALLING';
    this.grid = createEmptyGrid();
    this.activePiece = null;
    this.nextQueue = [];
    this.piecesUntilJoker = rollNextJokerCountdown();
    this.idCounter = 1;
    this.jokerSparkleTimer = 0;
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();

    this.score = 0;
    this.level = 1;
    this.wordsFoundCount = 0;
    this.bestChain = 0;
    this.currentWave = 0;
    this.wordLog = [];
    this.longestWord = '';
    this.rankJokers = 0;
    this.shuffleJokers = 0;
    this.highestRankIndex = -1;
    this.hoveredCubeUid = null;
    this.shuffleAnim = null;
    this.sweepBeamMesh = null;

    // Zamanlayıcılar ve animasyon durumları
    this.fallAccumulatorMs = 0;
    this.softDropActive = false;
    this.fastDropStepTimer = 0;
    this.fastDropTrailTimer = 0;
    this.detachComboCounter = 0;
    this.lockBounceTimer = 0;
    this.highlightTimer = 0;
    this.vanishTimer = 0;
    this.cascadeTimer = 0;
    this.pendingWordResult = null;
    this.cascadeMoves = [];
    this.shiftAnim = null;
    this.rotateAnim = null;
    this.singleSpinAnim = null;
    this.activeVisualX = 0;
    this.activeVisualY = 0;
    this.activeTiltZ = 0;
    this.shakeIntensity = 0;
    this.elapsedTime = 0;
    this.pointerX = 0;
    this.pointerY = 0;
    this.smoothPointerX = 0;
    this.smoothPointerY = 0;

    // Three.js nesneleri
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.boardGroup = null;
    this.settledGroup = null;
    this.activeGroup = null;
    this.ghostGroup = null;
    this.fxGroup = null;
    this.dangerLineMesh = null;
    this.ambientParticles = null;
    this.flashLights = [];

    // Paylaşılan geometriler & dokular
    this.cubeGeo = null;
    this.faceGeo = null;
    this.shardGeo = null;
    this.ghostSquareGeo = null;
    this.ghostSquareOutlineGeo = null;
    this.woodBumpTexture = null;
    this.oakTexture = null;
    this.textureCache = new Map();

    // Mesh haritaları
    this.settledMeshes = new Map();
    this.activeMeshes = [];
    this.ghostEntries = []; // [{ group, fillMat, edgeMat, uid, col, row }]
    this.shards = [];
    this.rings = [];
    this.trails = [];

    this.rafId = null;
    this.lastFrameTime = 0;
    this.resizeObserver = null;
    this.disposed = false;

    this.initScene();
    this.seedDemoBackdrop();
    this.resize();
    this.lastFrameTime = performance.now();
    this.animate(this.lastFrameTime);
  }

  nextId() {
    const id = `c${this.idCounter}`;
    this.idCounter += 1;
    return id;
  }

  setDictionary(dictionarySet) {
    if (dictionarySet instanceof Set) {
      this.dictionarySet = dictionarySet;
    }
  }

  setMuted(muted) {
    this.sound.setMuted(muted);
  }

  setPointerParallax(nx, ny) {
    this.pointerX = Math.max(-1, Math.min(1, nx || 0));
    this.pointerY = Math.max(-1, Math.min(1, ny || 0));
  }

  createWoodBumpTexture() {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    const rng = seededRand(4207);
    for (let i = 0; i < 110; i += 1) {
      const baseY = rng() * size;
      const amp = 2 + rng() * 10;
      const freq = 0.008 + rng() * 0.02;
      const phase = rng() * Math.PI * 2;
      const shade = Math.floor(96 + rng() * 68);
      ctx.beginPath();
      ctx.lineWidth = 1 + rng() * 3;
      ctx.strokeStyle = `rgb(${shade},${shade},${shade})`;
      for (let x = 0; x <= size; x += 10) {
        const y = baseY + Math.sin(x * freq + phase) * amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }

  createOakTexture() {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#e3b982');
    grad.addColorStop(0.5, '#d19d61');
    grad.addColorStop(1, '#ba8246');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    drawWoodGrainOverlay(ctx, size, 9913, 0.14, 0.16);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }

  initScene() {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    this.camera.position.set(0, 0.1, 25);
    this.camera.lookAt(0, -0.05, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    // Ferah gün ışığı stüdyo aydınlatması
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe0f2fe, 1.65);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffdf5, 1.95);
    keyLight.position.set(8, 13, 14);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 40;
    keyLight.shadow.camera.left = -9;
    keyLight.shadow.camera.right = 9;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.radius = 3;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.85);
    rimLight.position.set(-10, 6, 8);
    this.scene.add(rimLight);

    const warmFill = new THREE.DirectionalLight(0xfef08a, 0.42);
    warmFill.position.set(0, -10, 7);
    this.scene.add(warmFill);

    // Patlama anları için geçici PointLight havuzu
    for (let i = 0; i < 3; i += 1) {
      const pl = new THREE.PointLight(0xfbbf24, 0, 11, 1.5);
      pl.position.set(0, 0, 2.2);
      this.scene.add(pl);
      this.flashLights.push({ light: pl, intensity: 0 });
    }

    // Paylaşılan geometriler & açık meşe ahşap dokular
    this.woodBumpTexture = this.createWoodBumpTexture();
    this.oakTexture = this.createOakTexture();
    this.cubeGeo = new RoundedBoxGeometry(0.92, 0.92, 0.92, 4, 0.11);
    this.faceGeo = new THREE.PlaneGeometry(0.81, 0.81);
    this.shardGeo = new RoundedBoxGeometry(0.22, 0.15, 0.12, 2, 0.03);
    this.ghostSquareGeo = new THREE.PlaneGeometry(0.8, 0.8);
    const hs = 0.42;
    this.ghostSquareOutlineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-hs, -hs, 0),
      new THREE.Vector3(hs, -hs, 0),
      new THREE.Vector3(hs, hs, 0),
      new THREE.Vector3(-hs, hs, 0),
      new THREE.Vector3(-hs, -hs, 0),
    ]);

    // Sahne grupları
    this.boardGroup = new THREE.Group();
    this.scene.add(this.boardGroup);

    this.settledGroup = new THREE.Group();
    this.boardGroup.add(this.settledGroup);

    this.ghostGroup = new THREE.Group();
    this.boardGroup.add(this.ghostGroup);

    this.activeGroup = new THREE.Group();
    this.boardGroup.add(this.activeGroup);

    this.fxGroup = new THREE.Group();
    this.boardGroup.add(this.fxGroup);

    this.buildBoardFrame();
    this.buildAmbientParticles();

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.container);
    }
    this.onWindowResize = () => this.resize();
    window.addEventListener('resize', this.onWindowResize);

    // 3B Joker küpü tıklama / hover algılama
    this.onCanvasPointerMove = (e) => this.handleCanvasPointerMove(e);
    this.onCanvasPointerDown = (e) => this.handleCanvasPointerDown(e);
    this.renderer.domElement.addEventListener('pointermove', this.onCanvasPointerMove);
    this.renderer.domElement.addEventListener('pointerdown', this.onCanvasPointerDown);
  }

  buildBoardFrame() {
    const halfW = BOARD_W / 2;
    const halfH = BOARD_H / 2;

    // Ferah buzlu fildişi-gökyüzü iç arka panel
    const backGeo = new THREE.BoxGeometry(BOARD_W + 0.36, BOARD_H + 0.36, 0.28);
    const backMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.78,
      metalness: 0.04,
      transparent: true,
      opacity: 0.82,
    });
    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.position.set(0, 0, -0.64);
    backMesh.receiveShadow = true;
    this.boardGroup.add(backMesh);

    // İnce temiz ızgara çizgileri
    const gridPoints = [];
    for (let c = 1; c < COLS; c += 1) {
      const x = -halfW + c * CELL_SIZE;
      gridPoints.push(new THREE.Vector3(x, -halfH, -0.492));
      gridPoints.push(new THREE.Vector3(x, halfH, -0.492));
    }
    for (let r = 1; r < ROWS; r += 1) {
      const y = -halfH + r * CELL_SIZE;
      gridPoints.push(new THREE.Vector3(-halfW, y, -0.492));
      gridPoints.push(new THREE.Vector3(halfW, y, -0.492));
    }
    const gridLineGeo = new THREE.BufferGeometry().setFromPoints(gridPoints);
    const gridLineMat = new THREE.LineBasicMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.28,
    });
    this.boardGroup.add(new THREE.LineSegments(gridLineGeo, gridLineMat));

    // Hafif neşeli satranç dokusu
    const tileGeo = new THREE.PlaneGeometry(0.95, 0.95);
    const tileMatA = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.38,
    });
    const tileMatB = new THREE.MeshBasicMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.24,
    });
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const tile = new THREE.Mesh(tileGeo, (r + c) % 2 === 0 ? tileMatA : tileMatB);
        tile.position.set(colToX(c), rowToY(r), -0.498);
        this.boardGroup.add(tile);
      }
    }

    // Sıcak bal-meşe ahşap dış çerçeve rayları
    const oakMat = new THREE.MeshStandardMaterial({
      map: this.oakTexture,
      bumpMap: this.woodBumpTexture,
      bumpScale: 0.022,
      roughness: 0.42,
      metalness: 0.04,
    });

    const sideRailGeo = new RoundedBoxGeometry(0.42, BOARD_H + 0.84, 1.24, 3, 0.09);
    const leftRail = new THREE.Mesh(sideRailGeo, oakMat);
    leftRail.position.set(-halfW - 0.25, -0.02, -0.08);
    leftRail.receiveShadow = true;
    this.boardGroup.add(leftRail);

    const rightRail = new THREE.Mesh(sideRailGeo, oakMat);
    rightRail.position.set(halfW + 0.25, -0.02, -0.08);
    rightRail.receiveShadow = true;
    this.boardGroup.add(rightRail);

    const bottomRailGeo = new RoundedBoxGeometry(BOARD_W + 0.96, 0.48, 1.32, 3, 0.1);
    const bottomRail = new THREE.Mesh(bottomRailGeo, oakMat);
    bottomRail.position.set(0, -halfH - 0.26, -0.08);
    bottomRail.receiveShadow = true;
    this.boardGroup.add(bottomRail);

    // Şampanya altın iç şeritler ve köşe perçinleri
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xf0c97a,
      emissive: 0xd97706,
      emissiveIntensity: 0.14,
      roughness: 0.28,
      metalness: 0.65,
    });

    const sideStripGeo = new THREE.BoxGeometry(0.06, BOARD_H + 0.24, 0.08);
    const leftStrip = new THREE.Mesh(sideStripGeo, brassMat);
    leftStrip.position.set(-halfW - 0.05, 0, 0.51);
    this.boardGroup.add(leftStrip);

    const rightStrip = new THREE.Mesh(sideStripGeo, brassMat);
    rightStrip.position.set(halfW + 0.05, 0, 0.51);
    this.boardGroup.add(rightStrip);

    const bottomStripGeo = new THREE.BoxGeometry(BOARD_W + 0.22, 0.06, 0.08);
    const bottomStrip = new THREE.Mesh(bottomStripGeo, brassMat);
    bottomStrip.position.set(0, -halfH - 0.04, 0.54);
    this.boardGroup.add(bottomStrip);

    // Dekoratif pirinç köşe düğmeleri
    const pinGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.09, 16);
    pinGeo.rotateX(Math.PI / 2);
    const pins = [
      [-halfW - 0.26, halfH + 0.16],
      [halfW + 0.26, halfH + 0.16],
      [-halfW - 0.26, -halfH - 0.26],
      [halfW + 0.26, -halfH - 0.26],
    ];
    pins.forEach(([px, py]) => {
      const pin = new THREE.Mesh(pinGeo, brassMat);
      pin.position.set(px, py, 0.56);
      this.boardGroup.add(pin);
    });

    // Üst tehlike çizgisi
    const dangerGeo = new THREE.PlaneGeometry(BOARD_W, 0.08);
    const dangerMat = new THREE.MeshBasicMaterial({
      color: 0xe15b4f,
      transparent: true,
      opacity: 0.18,
    });
    this.dangerLineMesh = new THREE.Mesh(dangerGeo, dangerMat);
    this.dangerLineMesh.position.set(0, rowToY(1.5), -0.44);
    this.boardGroup.add(this.dangerLineMesh);
  }

  buildAmbientParticles() {
    // Havada süzülen güneşli ve pastel bokeh zerrecikleri
    const count = 68;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#fde68a'),
      new THREE.Color('#bae6fd'),
      new THREE.Color('#fed7aa'),
      new THREE.Color('#bbf7d0'),
    ];

    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 2] = -2 - Math.random() * 8;
      const col = palette[i % palette.length];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.24,
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    });

    this.ambientParticles = new THREE.Points(geo, mat);
    this.scene.add(this.ambientParticles);
  }

  seedDemoBackdrop() {
    // Başlangıç ekranında sahnede süzülen canlı 3B ahşap "LETTRIS" küpleri ve yıldızlı Joker küpü
    const baseRow = ROWS - 1;
    const demoTiles = [
      { col: 1, row: baseRow, letter: 'L', color: '#3b82f6', isVowel: false, isJoker: false },
      { col: 2, row: baseRow, letter: 'E', color: '#fb7185', isVowel: true, isJoker: false },
      { col: 3, row: baseRow, letter: 'T', color: '#10b981', isVowel: false, isJoker: false },
      { col: 4, row: baseRow, letter: 'T', color: '#06b6d4', isVowel: false, isJoker: false },
      { col: 5, row: baseRow, letter: 'R', color: '#8b5cf6', isVowel: false, isJoker: false },
      { col: 6, row: baseRow, letter: 'İ', color: '#f43f5e', isVowel: true, isJoker: false },
      { col: 7, row: baseRow, letter: 'S', color: '#0ea5e9', isVowel: false, isJoker: false },
      { col: 4, row: baseRow - 2, letter: '', color: JOKER_COLOR, isVowel: false, isJoker: true },
    ];
    demoTiles.forEach((t, idx) => {
      const id = `demo-${idx}`;
      const meshObj = this.createCubeVisual(t.letter, t.color, t.isVowel, t.isJoker);
      meshObj.group.position.set(colToX(t.col), rowToY(t.row), 0);
      this.settledGroup.add(meshObj.group);
      this.settledMeshes.set(id, {
        ...meshObj,
        isJoker: t.isJoker,
        cell: { id, letter: t.letter, color: t.color, isVowel: t.isVowel, isJoker: t.isJoker },
        targetX: colToX(t.col),
        targetY: rowToY(t.row),
        fromY: rowToY(t.row),
        toY: rowToY(t.row),
        col: t.col,
        row: t.row,
      });
    });
  }

  getJokerTexture() {
    const key = '__JOKER_STAR__';
    const existing = this.textureCache.get(key);
    if (existing) return existing;

    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);

    const pad = 16;
    const radius = 66;
    ctx.save();
    drawRoundedRect(ctx, pad, pad, size - pad * 2, size - pad * 2, radius);
    ctx.clip();

    // Kraliyet altını - koyu kehribar ahşap taban
    const grad = ctx.createRadialGradient(size / 2, size / 2, 24, size / 2, size / 2, size * 0.65);
    grad.addColorStop(0, '#f5c75d');
    grad.addColorStop(0.45, '#c78824');
    grad.addColorStop(1, '#5e380d');
    ctx.fillStyle = grad;
    ctx.fillRect(pad, pad, size - pad * 2, size - pad * 2);

    drawWoodGrainOverlay(ctx, size, 7771, 0.16, 0.14);

    // Işıltılı arka hale
    const burst = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, 200);
    burst.addColorStop(0, 'rgba(255, 251, 235, 0.92)');
    burst.addColorStop(0.35, 'rgba(253, 224, 71, 0.45)');
    burst.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = burst;
    ctx.fillRect(0, 0, size, size);

    // Üst parlak vernik yansıması
    const sheen = ctx.createLinearGradient(0, pad, 0, size * 0.45);
    sheen.addColorStop(0, 'rgba(255, 251, 235, 0.42)');
    sheen.addColorStop(1, 'rgba(255, 251, 235, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(pad, pad, size - pad * 2, size * 0.44);
    ctx.restore();

    // Çift antik pirinç çerçeve
    drawRoundedRect(ctx, pad + 18, pad + 18, size - (pad + 18) * 2, size - (pad + 18) * 2, radius - 14);
    ctx.strokeStyle = 'rgba(254, 243, 199, 0.88)';
    ctx.lineWidth = 8;
    ctx.stroke();

    drawRoundedRect(ctx, pad + 32, pad + 32, size - (pad + 32) * 2, size - (pad + 32) * 2, radius - 22);
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.52)';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Merkezde fasetli ışıltılı 5 köşeli yıldız
    const cx = size / 2;
    const cy = size / 2;
    const outerR = 132;
    const innerR = 54;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();

    ctx.shadowColor = 'rgba(255, 248, 200, 0.95)';
    ctx.shadowBlur = 24;
    const starGrad = ctx.createLinearGradient(cx, cy - outerR, cx, cy + outerR);
    starGrad.addColorStop(0, '#fffdf5');
    starGrad.addColorStop(0.5, '#fef08a');
    starGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = starGrad;
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.lineWidth = 7;
    ctx.strokeStyle = 'rgba(92, 50, 8, 0.55)';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    // Köşe minik elmas parıltıları
    const drawSparkle = (sx, sy, sr) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.fillStyle = 'rgba(255, 253, 240, 0.95)';
      ctx.beginPath();
      ctx.moveTo(0, -sr);
      ctx.quadraticCurveTo(0, 0, sr, 0);
      ctx.quadraticCurveTo(0, 0, 0, sr);
      ctx.quadraticCurveTo(0, 0, -sr, 0);
      ctx.quadraticCurveTo(0, 0, 0, -sr);
      ctx.fill();
      ctx.restore();
    };
    drawSparkle(98, 102, 22);
    drawSparkle(416, 108, 19);
    drawSparkle(108, 408, 16);
    drawSparkle(406, 404, 24);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;

    this.textureCache.set(key, texture);
    return texture;
  }

  getLetterTexture(letter, baseHex, isVowel) {
    const key = `${letter}|${baseHex}|${isVowel ? 'V' : 'C'}`;
    const existing = this.textureCache.get(key);
    if (existing) return existing;

    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, size, size);

    const pad = 16;
    const radius = 66;
    ctx.save();
    drawRoundedRect(ctx, pad, pad, size - pad * 2, size - pad * 2, radius);
    ctx.clip();

    // Saten vernikli ahşap taban rengi
    const grad = ctx.createLinearGradient(0, pad, size * 0.25, size - pad);
    grad.addColorStop(0, adjustHex(baseHex, 1.24));
    grad.addColorStop(0.5, baseHex);
    grad.addColorStop(1, adjustHex(baseHex, 0.72));
    ctx.fillStyle = grad;
    ctx.fillRect(pad, pad, size - pad * 2, size - pad * 2);

    // Organik hafif akçaağaç/kayın damarları
    const seed = letter.charCodeAt(0) * 131 + parseInt(baseHex.slice(1), 16) % 997;
    drawWoodGrainOverlay(ctx, size, seed, 0.1, 0.14);

    // Üst saten cila parlaması
    const sheen = ctx.createLinearGradient(0, pad, 0, size * 0.44);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.36)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(pad, pad, size - pad * 2, size * 0.42);
    ctx.restore();

    // Oyulmuş zarif iç çerçeve
    drawRoundedRect(ctx, pad + 20, pad + 20, size - (pad + 20) * 2, size - (pad + 20) * 2, radius - 16);
    ctx.strokeStyle = isVowel ? 'rgba(254, 240, 198, 0.62)' : 'rgba(255, 244, 222, 0.28)';
    ctx.lineWidth = 6.5;
    ctx.stroke();

    // İç gölge çizgisi (oyma derinlik hissi)
    drawRoundedRect(ctx, pad + 26, pad + 26, size - (pad + 26) * 2, size - (pad + 26) * 2, radius - 20);
    ctx.strokeStyle = 'rgba(20, 10, 4, 0.28)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Sesli harf için sağ üst köşede küçük altın-pirinç elmas
    if (isVowel) {
      ctx.save();
      ctx.translate(size - 82, 82);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = 'rgba(253, 230, 138, 0.92)';
      ctx.fillRect(-11, -11, 22, 22);
      ctx.strokeStyle = 'rgba(84, 42, 12, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-11, -11, 22, 22);
      ctx.restore();
    }

    // Fildişi kakma / sıcak oyma Türkçe harf
    ctx.font = '800 292px "Segoe UI", "Inter", system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Oyma alt gölge
    ctx.fillStyle = 'rgba(28, 14, 5, 0.56)';
    ctx.fillText(letter, size / 2 + 2, size / 2 + 24);

    // Dış kontur net okunabilirlik için
    ctx.strokeStyle = 'rgba(32, 16, 6, 0.34)';
    ctx.lineWidth = 9;
    ctx.lineJoin = 'round';
    ctx.strokeText(letter, size / 2, size / 2 + 16);

    // Sıcak fildişi harf dolgusu
    ctx.fillStyle = '#fffdf7';
    ctx.fillText(letter, size / 2, size / 2 + 16);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;

    this.textureCache.set(key, texture);
    return texture;
  }

  createCubeVisual(letter, color, isVowel, isJoker = false) {
    const group = new THREE.Group();

    const bodyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(isJoker ? '#e5b13a' : adjustHex(color, 0.94)),
      emissive: new THREE.Color(isJoker ? '#f59e0b' : color),
      emissiveIntensity: isJoker ? 0.3 : 0.04,
      bumpMap: this.woodBumpTexture,
      bumpScale: 0.022,
      roughness: isJoker ? 0.28 : 0.42,
      metalness: isJoker ? 0.34 : 0.06,
    });

    const bodyMesh = new THREE.Mesh(this.cubeGeo, bodyMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    const faceMat = new THREE.MeshBasicMaterial({
      map: isJoker ? this.getJokerTexture() : this.getLetterTexture(letter, color, isVowel),
      transparent: true,
    });
    const faceMesh = new THREE.Mesh(this.faceGeo, faceMat);
    faceMesh.position.set(0, 0, 0.464);
    group.add(faceMesh);

    return { group, bodyMesh, bodyMat, faceMesh, faceMat, isJoker };
  }

  disposeCubeVisual(meshObj) {
    if (!meshObj) return;
    if (meshObj.bodyMat) meshObj.bodyMat.dispose();
    if (meshObj.faceMat) meshObj.faceMat.dispose();
  }

  clearAllBoardMeshes() {
    this.settledMeshes.forEach((m) => {
      this.settledGroup.remove(m.group);
      this.disposeCubeVisual(m);
    });
    this.settledMeshes.clear();

    this.clearActiveMeshes();
    this.clearGhostMeshes();
  }

  clearActiveMeshes() {
    this.activeMeshes.forEach((m) => {
      this.activeGroup.remove(m.group);
      this.disposeCubeVisual(m);
    });
    this.activeMeshes = [];
  }

  clearGhostMeshes() {
    this.ghostEntries.forEach((g) => {
      this.ghostGroup.remove(g.group);
      g.fillMat.dispose();
      g.edgeMat.dispose();
    });
    this.ghostEntries = [];
  }

  rebuildActiveMeshes() {
    this.clearActiveMeshes();
    this.clearGhostMeshes();
    if (!this.activePiece) return;

    this.activeVisualX = colToX(this.activePiece.col);
    this.activeVisualY = rowToY(this.activePiece.row);
    this.activeTiltZ = 0;

    this.activePiece.cells.forEach((cell) => {
      const vis = this.createCubeVisual(cell.letter, cell.color, cell.isVowel, Boolean(cell.isJoker));
      vis.bodyMesh.userData.cubeUid = cell.uid;
      vis.faceMesh.userData.cubeUid = cell.uid;
      vis.bodyMesh.userData.jokerUid = cell.isJoker ? cell.uid : null;
      vis.faceMesh.userData.jokerUid = cell.isJoker ? cell.uid : null;
      vis.group.position.set(cell.dc, -cell.dr, 0);
      this.activeGroup.add(vis.group);
      this.activeMeshes.push({
        ...vis,
        uid: cell.uid,
        dc: cell.dc,
        dr: cell.dr,
        letter: cell.letter,
        color: cell.color,
        isVowel: cell.isVowel,
        isJoker: Boolean(cell.isJoker),
      });
    });

    this.activeGroup.position.set(this.activeVisualX, this.activeVisualY, 0);
    this.rebuildGhostProjection();
  }

  // Sade, tek kareli kesik çizgili düşüş izdüşümü (dikey kılavuz çizgisi ve çift kare yok)
  rebuildGhostProjection() {
    this.clearGhostMeshes();

    if (
      !this.activePiece ||
      this.state === 'WORD_HIGHLIGHT' ||
      this.state === 'WORD_VANISH' ||
      this.state === 'GRAVITY_CASCADE' ||
      this.state === 'GAME_OVER' ||
      this.state === 'IDLE'
    ) {
      this.ghostGroup.visible = false;
      return;
    }

    const activeOccupied = new Set(
      this.activePiece.cells.map((c) => `${this.activePiece.row + c.dr},${this.activePiece.col + c.dc}`),
    );
    const targets = getPerCubeDropTargets(this.grid, this.activePiece);
    this.ghostGroup.visible = true;

    targets.forEach((target) => {
      if (target.row <= target.fromRow) return;
      if (activeOccupied.has(`${target.row},${target.col}`)) return;

      const gx = colToX(target.col);
      const gy = rowToY(target.row);
      const strokeHex = target.isJoker ? '#d97706' : adjustHex(target.color, 0.88);

      const gGroup = new THREE.Group();
      gGroup.position.set(gx, gy, -0.46);

      // Tek sade yarı saydam kare dolgu
      const fillMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(target.color),
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      });
      const fillMesh = new THREE.Mesh(this.ghostSquareGeo, fillMat);
      gGroup.add(fillMesh);

      // Tek sade kesik çizgili kare çerçeve
      const edgeMat = new THREE.LineDashedMaterial({
        color: new THREE.Color(strokeHex),
        dashSize: 0.14,
        gapSize: 0.09,
        transparent: true,
        opacity: 0.8,
      });
      const outline = new THREE.Line(this.ghostSquareOutlineGeo, edgeMat);
      outline.position.z = 0.01;
      outline.computeLineDistances();
      gGroup.add(outline);

      this.ghostGroup.add(gGroup);

      this.ghostEntries.push({
        group: gGroup,
        fillMat,
        edgeMat,
        uid: target.uid,
        col: target.col,
        row: target.row,
      });
    });
  }

  syncActiveMeshesFromPiece() {
    if (!this.activePiece) return;
    const byUid = new Map(this.activeMeshes.map((m) => [m.uid, m]));
    const ordered = [];

    for (let i = 0; i < this.activePiece.cells.length; i += 1) {
      const cell = this.activePiece.cells[i];
      const m = byUid.get(cell.uid) || this.activeMeshes[i];
      if (!m) continue;
      m.dc = cell.dc;
      m.dr = cell.dr;
      m.letter = cell.letter;
      m.color = cell.color;
      m.isVowel = cell.isVowel;
      m.isJoker = Boolean(cell.isJoker);
      m.bodyMesh.userData.cubeUid = cell.uid;
      m.faceMesh.userData.cubeUid = cell.uid;
      m.bodyMesh.userData.jokerUid = m.isJoker ? cell.uid : null;
      m.faceMesh.userData.jokerUid = m.isJoker ? cell.uid : null;
      m.bodyMat.color.set(m.isJoker ? '#e5b13a' : adjustHex(cell.color, 0.94));
      m.bodyMat.emissive.set(m.isJoker ? '#f59e0b' : cell.color);
      m.bodyMat.emissiveIntensity = m.isJoker ? 0.3 : 0.04;
      m.bodyMat.roughness = m.isJoker ? 0.28 : 0.42;
      m.bodyMat.metalness = m.isJoker ? 0.34 : 0.06;
      m.faceMat.map = m.isJoker
        ? this.getJokerTexture()
        : this.getLetterTexture(cell.letter, cell.color, cell.isVowel);
      m.faceMat.needsUpdate = true;
      ordered.push(m);
    }

    this.activeMeshes = ordered;
  }

  fillQueue() {
    while (this.nextQueue.length < 3) {
      this.piecesUntilJoker -= 1;
      const includeJoker = this.piecesUntilJoker <= 0;
      if (includeJoker) {
        this.piecesUntilJoker = rollNextJokerCountdown();
      }
      this.nextQueue.push(createPiece(() => this.nextId(), Math.random, { includeJoker }));
    }
  }

  hasAnyJokerCube() {
    if (this.activePiece && this.activePiece.cells.some((c) => c.isJoker)) {
      return true;
    }
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const cell = this.grid[r][c];
        if (cell && cell.isJoker) return true;
      }
    }
    return false;
  }

  emitSnapshot() {
    if (this.callbacks.onStateChange) {
      this.callbacks.onStateChange({
        status: this.state,
        score: this.score,
        level: this.level,
        wordsFoundCount: this.wordsFoundCount,
        bestChain: this.bestChain,
        longestWord: this.longestWord,
        wordLog: this.wordLog,
        hasJokerAvailable: this.hasAnyJokerCube(),
        rankJokers: this.rankJokers,
        shuffleJokers: this.shuffleJokers,
        nextQueue: this.nextQueue.map((p) => ({
          shapeId: p.shapeId,
          name: p.name,
          color: p.color,
          cells: p.cells.map((c) => ({
            dc: c.dc,
            dr: c.dr,
            letter: c.letter,
            color: c.color,
            isVowel: c.isVowel,
            isJoker: Boolean(c.isJoker),
          })),
        })),
      });
    }
  }

  startNewGame() {
    this.sound.ensureContext();
    this.clearAllBoardMeshes();
    this.clearEffects();
    this.disposeSweepBeam();

    this.grid = createEmptyGrid();
    this.idCounter = 1;
    this.score = 0;
    this.level = 1;
    this.wordsFoundCount = 0;
    this.bestChain = 0;
    this.currentWave = 0;
    this.wordLog = [];
    this.longestWord = '';
    this.rankJokers = 0;
    this.shuffleJokers = 0;
    this.highestRankIndex = -1;
    this.hoveredCubeUid = null;
    this.shuffleAnim = null;
    this.sweepBeamMesh = null;
    this.nextQueue = [];
    this.piecesUntilJoker = rollNextJokerCountdown();
    this.fallAccumulatorMs = 0;
    this.softDropActive = false;
    this.detachComboCounter = 0;
    this.pendingWordResult = null;
    this.cascadeMoves = [];
    this.shiftAnim = null;
    this.rotateAnim = null;
    this.singleSpinAnim = null;

    this.fillQueue();
    this.spawnNextPiece();
    this.emitSnapshot();
  }

  spawnNextPiece() {
    this.fillQueue();
    const piece = this.nextQueue.shift();
    this.fillQueue();

    if (!canPlacePiece(this.grid, piece.cells, piece.col, piece.row)) {
      this.activePiece = null;
      this.clearActiveMeshes();
      this.clearGhostMeshes();
      this.state = 'GAME_OVER';
      this.sound.playGameOver();
      this.emitSnapshot();
      return false;
    }

    this.activePiece = piece;
    this.state = 'FALLING';
    this.fallAccumulatorMs = 0;
    this.currentWave = 0;
    this.detachComboCounter = 0;
    this.rotateAnim = null;
    this.shiftAnim = null;
    this.singleSpinAnim = null;
    this.rebuildActiveMeshes();
    this.emitSnapshot();
    return true;
  }

  getJokerRaycastTargets() {
    const targets = [];
    this.activeMeshes.forEach((m) => {
      if (m.isJoker) {
        targets.push(m.bodyMesh, m.faceMesh);
      }
    });
    this.settledMeshes.forEach((m) => {
      if (m.cell && m.cell.isJoker) {
        targets.push(m.bodyMesh, m.faceMesh);
      }
    });
    return targets;
  }

  getAllCubeRaycastTargets() {
    const targets = [];
    this.activeMeshes.forEach((m) => {
      targets.push(m.bodyMesh, m.faceMesh);
    });
    this.settledMeshes.forEach((m) => {
      if (m.cell) {
        targets.push(m.bodyMesh, m.faceMesh);
      }
    });
    return targets;
  }

  pickCubeAtClientPoint(clientX, clientY) {
    if (!this.renderer || !this.camera || this.state !== 'FALLING') return null;

    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -(((clientY - rect.top) / rect.height) * 2 - 1);

    this.boardGroup.updateMatrixWorld(true);
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    const jokerTargets = this.getJokerRaycastTargets();
    if (jokerTargets.length > 0) {
      const hits = this.raycaster.intersectObjects(jokerTargets, false);
      if (hits.length > 0 && hits[0].object.userData.jokerUid) {
        return { uid: hits[0].object.userData.jokerUid, isJoker: true };
      }
    }

    if (this.rankJokers > 0) {
      const allTargets = this.getAllCubeRaycastTargets();
      if (allTargets.length > 0) {
        const hits = this.raycaster.intersectObjects(allTargets, false);
        if (hits.length > 0 && hits[0].object.userData.cubeUid) {
          return { uid: hits[0].object.userData.cubeUid, isJoker: false };
        }
      }
    }

    return null;
  }

  pickCubeAtEvent(event) {
    return this.pickCubeAtClientPoint(event.clientX, event.clientY);
  }

  handleCanvasPointerMove(event) {
    if (event.pointerType === 'touch') return;
    const hit = this.pickCubeAtEvent(event);
    this.hoveredCubeUid = hit ? hit.uid : null;
    if (this.renderer && this.renderer.domElement) {
      this.renderer.domElement.style.cursor = hit ? 'pointer' : 'default';
    }
  }

  handleCanvasPointerDown(event) {
    // Dokunmatik tıklamalar touchend üzerinde kaydırma olup olmadığı doğrulandıktan sonra işlenir
    if (event.pointerType === 'touch') return;
    const hit = this.pickCubeAtEvent(event);
    if (!hit) return;
    event.preventDefault();
    if (hit.isJoker) {
      this.openJokerPicker(hit.uid);
    } else if (this.rankJokers > 0) {
      this.openLetterReplacePicker(hit.uid);
    }
  }

  handleTouchTap(clientX, clientY) {
    if (this.state !== 'FALLING') return 'ignored';
    const hit = this.pickCubeAtClientPoint(clientX, clientY);
    if (hit) {
      if (hit.isJoker) {
        this.openJokerPicker(hit.uid);
        return 'joker';
      }
      if (this.rankJokers > 0) {
        this.openLetterReplacePicker(hit.uid);
        return 'replace';
      }
    }
    this.shiftLetters(true);
    return 'shift';
  }

  findCubeInfo(uid) {
    if (this.activePiece) {
      const ac = this.activePiece.cells.find((c) => c.uid === uid);
      if (ac) {
        return { uid, location: 'active', currentLetter: ac.letter };
      }
    }
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const cell = this.grid[r][c];
        if (cell && cell.id === uid) {
          return { uid, location: 'settled', currentLetter: cell.letter };
        }
      }
    }
    return null;
  }

  openLetterReplacePicker(uid) {
    if (this.state !== 'FALLING' || this.rankJokers <= 0) return false;
    const info = this.findCubeInfo(uid);
    if (!info) return false;

    this.prevStateBeforeJoker = this.state;
    this.state = 'JOKER_PICK';
    this.softDropActive = false;
    this.hoveredCubeUid = null;
    if (this.renderer?.domElement) {
      this.renderer.domElement.style.cursor = 'default';
    }
    this.sound.playJokerOpen();
    if (this.callbacks.onJokerRequest) {
      this.callbacks.onJokerRequest({
        uid: info.uid,
        location: info.location,
        mode: 'replace-letter',
        currentLetter: info.currentLetter,
      });
    }
    this.emitSnapshot();
    return true;
  }

  findJokerTarget(preferredUid = null) {
    if (preferredUid) {
      if (this.activePiece && this.activePiece.cells.some((c) => c.uid === preferredUid && c.isJoker)) {
        return { uid: preferredUid, location: 'active' };
      }
      for (let r = 0; r < ROWS; r += 1) {
        for (let c = 0; c < COLS; c += 1) {
          const cell = this.grid[r][c];
          if (cell && cell.id === preferredUid && cell.isJoker) {
            return { uid: preferredUid, location: 'settled' };
          }
        }
      }
    }

    // Tercihen aktif düşen bloktaki jokeri, yoksa tahtadaki ilk jokeri seç
    if (this.activePiece) {
      const activeJoker = this.activePiece.cells.find((c) => c.isJoker);
      if (activeJoker) {
        return { uid: activeJoker.uid, location: 'active' };
      }
    }
    for (let r = ROWS - 1; r >= 0; r -= 1) {
      for (let c = 0; c < COLS; c += 1) {
        const cell = this.grid[r][c];
        if (cell && cell.isJoker) {
          return { uid: cell.id, location: 'settled' };
        }
      }
    }
    return null;
  }

  openJokerPicker(preferredUid = null) {
    if (this.state !== 'FALLING') return false;
    const target = this.findJokerTarget(preferredUid);
    if (!target) return false;

    this.prevStateBeforeJoker = this.state;
    this.state = 'JOKER_PICK';
    this.softDropActive = false;
    if (this.renderer?.domElement) {
      this.renderer.domElement.style.cursor = 'default';
    }
    this.sound.playJokerOpen();
    if (this.callbacks.onJokerRequest) {
      this.callbacks.onJokerRequest({ ...target, mode: 'star-joker' });
    }
    this.emitSnapshot();
    return true;
  }

  confirmJokerLetter(uid, rawLetter, mode = 'star-joker') {
    if (this.state !== 'JOKER_PICK') return false;

    const isReplace = mode === 'replace-letter';
    if (isReplace && this.rankJokers <= 0) return false;

    const activeMatch = this.activePiece && this.activePiece.cells.some(
      (c) => c.uid === uid && (isReplace || c.isJoker),
    );
    if (activeMatch) {
      const { piece, updatedCell } = isReplace
        ? replaceLetterInPiece(this.activePiece, uid, rawLetter)
        : assignJokerLetterToPiece(this.activePiece, uid, rawLetter);
      if (!updatedCell) return false;

      if (isReplace) {
        this.rankJokers = Math.max(0, this.rankJokers - 1);
      }
      this.activePiece = piece;
      this.syncActiveMeshesFromPiece();
      this.spawnEnergyRing(
        colToX(this.activePiece.col + updatedCell.dc),
        rowToY(this.activePiece.row + updatedCell.dr),
        0xfde047,
      );
      this.sound.playJokerConfirm();
      this.state = 'FALLING';
      this.rebuildGhostProjection();
      this.emitSnapshot();
      return true;
    }

    const { nextGrid, found } = isReplace
      ? replaceLetterInGrid(this.grid, uid, rawLetter)
      : assignJokerLetterToGrid(this.grid, uid, rawLetter);
    if (!found) return false;

    if (isReplace) {
      this.rankJokers = Math.max(0, this.rankJokers - 1);
    }
    this.grid = nextGrid;
    const m = this.settledMeshes.get(uid);
    if (m) {
      m.cell = found.cell;
      m.isJoker = false;
      m.bodyMesh.userData.cubeUid = uid;
      m.faceMesh.userData.cubeUid = uid;
      m.bodyMesh.userData.jokerUid = null;
      m.faceMesh.userData.jokerUid = null;
      m.bodyMat.color.set(adjustHex(found.cell.color, 0.94));
      m.bodyMat.emissive.set(found.cell.color);
      m.bodyMat.emissiveIntensity = 0.08;
      m.bodyMat.roughness = 0.42;
      m.bodyMat.metalness = 0.06;
      m.faceMat.map = this.getLetterTexture(found.cell.letter, found.cell.color, found.cell.isVowel);
      m.faceMat.needsUpdate = true;
      m.group.scale.setScalar(1.22);
    }

    this.spawnEnergyRing(colToX(found.col), rowToY(found.row), 0xfde047);
    this.sound.playJokerConfirm();
    this.state = 'FALLING';
    this.evaluateWordsOrSpawn();
    return true;
  }

  cancelJokerPicker() {
    if (this.state !== 'JOKER_PICK') return;
    this.state = this.prevStateBeforeJoker || 'FALLING';
    this.emitSnapshot();
  }

  createSweepBeamMesh() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const hGrad = ctx.createLinearGradient(0, 0, 256, 0);
    hGrad.addColorStop(0, 'rgba(253, 224, 71, 0)');
    hGrad.addColorStop(0.35, 'rgba(253, 224, 71, 0.42)');
    hGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.92)');
    hGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.48)');
    hGrad.addColorStop(1, 'rgba(236, 72, 153, 0)');
    ctx.fillStyle = hGrad;
    ctx.fillRect(0, 0, 256, 512);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;

    const geo = new THREE.PlaneGeometry(2.8, BOARD_H + 1.2);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(-BOARD_W / 2 - 1.2, 0, 1.15);
    return { mesh, geo, mat, tex };
  }

  disposeSweepBeam() {
    if (!this.sweepBeamMesh) return;
    const { mesh, geo, mat, tex } = this.sweepBeamMesh;
    this.fxGroup.remove(mesh);
    geo.dispose();
    mat.dispose();
    tex.dispose();
    this.sweepBeamMesh = null;
  }

  exchangeForKarmaJoker() {
    if (this.state !== 'FALLING' && this.state !== 'PAUSED') return false;
    if (this.rankJokers < KARMA_EXCHANGE_COST) return false;

    this.rankJokers -= KARMA_EXCHANGE_COST;
    this.shuffleJokers += 1;
    this.sound.playKarmaExchange();
    this.emitSnapshot();
    return true;
  }

  activateKarmaShuffle() {
    if (this.state !== 'FALLING' || this.shuffleJokers <= 0) {
      return { ok: false, reason: 'unavailable' };
    }

    const { nextGrid, moves, shuffled } = shuffleSettledGridLetters(this.grid);
    if (!shuffled || moves.length < 2) {
      return { ok: false, reason: 'too_few_cubes' };
    }

    this.shuffleJokers -= 1;
    this.grid = nextGrid;
    this.softDropActive = false;
    this.hoveredCubeUid = null;
    if (this.ghostGroup) {
      this.ghostGroup.visible = false;
    }

    const animEntries = moves.map((mv, idx) => {
      const m = this.settledMeshes.get(mv.id);
      return {
        id: mv.id,
        meshObj: m,
        fromRow: mv.fromRow,
        fromCol: mv.fromCol,
        toRow: mv.toRow,
        toCol: mv.toCol,
        fromX: colToX(mv.fromCol),
        fromY: rowToY(mv.fromRow),
        toX: colToX(mv.toCol),
        toY: rowToY(mv.toRow),
        phaseOffset: (idx % 5) * 0.03,
      };
    });

    this.disposeSweepBeam();
    this.sweepBeamMesh = this.createSweepBeamMesh();
    this.fxGroup.add(this.sweepBeamMesh.mesh);

    this.shuffleAnim = {
      timer: 0,
      duration: 1.18,
      sparkTimer: 0,
      entries: animEntries,
    };

    this.currentWave = 0;
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.08);
    this.sound.playKarmaShuffle();
    this.state = 'SHUFFLE_SWEEP';
    this.emitSnapshot();
    return { ok: true };
  }

  togglePause() {
    if (this.state === 'IDLE' || this.state === 'GAME_OVER' || this.state === 'JOKER_PICK' || this.state === 'SHUFFLE_SWEEP') return;
    if (this.state === 'PAUSED') {
      this.state = this.prevStateBeforePause || 'FALLING';
    } else {
      this.prevStateBeforePause = this.state;
      this.state = 'PAUSED';
    }
    this.emitSnapshot();
  }

  setSoftDrop(active) {
    this.softDropActive = Boolean(active);
  }

  moveHorizontal(dir) {
    if (this.state !== 'FALLING' || !this.activePiece) return;
    const nextCol = this.activePiece.col + dir;
    if (canPlacePiece(this.grid, this.activePiece.cells, nextCol, this.activePiece.row)) {
      this.activePiece.col = nextCol;
      this.activeTiltZ = -dir * 0.08;
      this.sound.playMove();
      this.rebuildGhostProjection();
    }
  }

  shiftLetters(clockwise = true) {
    if (this.state !== 'FALLING' || !this.activePiece) return;
    if (this.activePiece.cells.length <= 1) return;

    const { piece, moves } = shiftPieceLetters(this.activePiece, clockwise);
    this.activePiece = piece;
    this.syncActiveMeshesFromPiece();
    this.shiftAnim = {
      timer: 0,
      duration: 0.16,
      moves,
    };
    this.rotateAnim = null;
    this.sound.playShift(clockwise);
    this.rebuildGhostProjection();
  }

  rotateShape() {
    if (this.state !== 'FALLING' || !this.activePiece) return;

    if (this.activePiece.cells.length <= 1) {
      this.singleSpinAnim = { timer: 0, duration: 0.24 };
      this.sound.playRotate();
      return;
    }

    const oldPositions = new Map();
    const oldCol = this.activePiece.col;
    this.activePiece.cells.forEach((cell) => {
      oldPositions.set(cell.uid, {
        dc: cell.dc,
        dr: cell.dr,
      });
    });

    const rotated = rotatePieceShape(this.activePiece, this.grid);
    if (rotated && rotated !== this.activePiece) {
      const colDelta = oldCol - rotated.col;
      this.activePiece = rotated;
      this.syncActiveMeshesFromPiece();

      const transitions = this.activePiece.cells.map((cell) => {
        const prev = oldPositions.get(cell.uid) || { dc: cell.dc, dr: cell.dr };
        return {
          uid: cell.uid,
          fromX: prev.dc + colDelta,
          fromY: -prev.dr,
          toX: cell.dc,
          toY: -cell.dr,
        };
      });

      this.rotateAnim = {
        timer: 0,
        duration: 0.14,
        transitions,
      };
      this.shiftAnim = null;
      this.activeTiltZ = 0.08;
      this.sound.playRotate();
      this.rebuildGhostProjection();
    }
  }

  fastDrop() {
    if (this.state !== 'FALLING' || !this.activePiece) return;
    this.fastDropStepTimer = 0;
    this.fastDropTrailTimer = 0;
    this.state = 'FAST_DROPPING';
    this.sound.playDropStart();
  }

  // Bağımsız küp düşüş adımını çalıştırır; yere oturan küpleri sahnede settledMeshes'e aktarır
  advanceOneRowWithDetach() {
    if (!this.activePiece) return false;
    const { nextGrid, nextPiece, lockedCells } = stepPieceDownWithDetach(
      this.grid,
      this.activePiece,
    );
    this.grid = nextGrid;

    if (lockedCells.length > 0) {
      const lockedSet = new Set(lockedCells.map((lc) => lc.uid));

      lockedCells.forEach((lc) => {
        const idx = this.activeMeshes.findIndex((m) => m.uid === lc.uid);
        if (idx === -1) return;
        const m = this.activeMeshes.splice(idx, 1)[0];
        this.activeGroup.remove(m.group);
        m.group.position.set(colToX(lc.col), rowToY(lc.row), 0);
        m.group.rotation.set(0, 0, 0);
        m.group.scale.set(1.09, 0.9, 1.05);
        this.settledGroup.add(m.group);
        m.bodyMesh.userData.cubeUid = lc.uid;
        m.faceMesh.userData.cubeUid = lc.uid;
        m.bodyMesh.userData.jokerUid = lc.cell.isJoker ? lc.uid : null;
        m.faceMesh.userData.jokerUid = lc.cell.isJoker ? lc.uid : null;
        this.settledMeshes.set(lc.uid, {
          ...m,
          isJoker: Boolean(lc.cell.isJoker),
          cell: lc.cell,
          col: lc.col,
          row: lc.row,
          targetX: colToX(lc.col),
          targetY: rowToY(lc.row),
          fromY: rowToY(lc.row),
          toY: rowToY(lc.row),
        });

        this.spawnLandingDust(colToX(lc.col), rowToY(lc.row) - 0.44, lc.cell.color);
      });

      // Küp kopma/oturma sesi
      if (nextPiece === null) {
        this.sound.playLand();
        this.shakeIntensity = Math.max(this.shakeIntensity, 0.085);
      } else {
        this.sound.playDetachLand(this.detachComboCounter);
        this.detachComboCounter += 1;
        this.shakeIntensity = Math.max(this.shakeIntensity, 0.045);
      }

      // Aktif gruptan kalan küpleri temizle ve senkronla
      if (lockedSet.size > 0 && nextPiece) {
        this.activePiece = nextPiece;
        this.syncActiveMeshesFromPiece();
        this.activeMeshes.forEach((m) => {
          m.group.position.set(m.dc, -m.dr, 0);
        });
      }
    }

    if (nextPiece === null) {
      this.activePiece = null;
      this.clearActiveMeshes();
      this.clearGhostMeshes();
      this.state = 'LOCK_BOUNCE';
      this.lockBounceTimer = 0;
      return false;
    }

    this.activePiece = nextPiece;
    this.rebuildGhostProjection();
    return true;
  }

  spawnLandingDust(x, y, hexColor) {
    const col = new THREE.Color(lightenHex(hexColor, 0.45));
    for (let i = 0; i < 6; i += 1) {
      const mat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.55,
      });
      const mesh = new THREE.Mesh(this.shardGeo, mat);
      mesh.position.set(x + (Math.random() - 0.5) * 0.65, y, 0.25 + (Math.random() - 0.5) * 0.3);
      mesh.scale.setScalar(0.32 + Math.random() * 0.22);
      this.fxGroup.add(mesh);
      this.shards.push({
        mesh,
        mat,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 0.7 + Math.random() * 1.4,
        vz: 0.5 + Math.random() * 1.2,
        rx: (Math.random() - 0.5) * 6,
        ry: (Math.random() - 0.5) * 6,
        life: 0,
        maxLife: 0.32 + Math.random() * 0.14,
      });
    }
  }

  evaluateWordsOrSpawn() {
    const result = findWordsOnBoard(this.grid, this.dictionarySet);
    if (result.words.length === 0) {
      if (this.activePiece) {
        // Yerleşmiş joker harfe çevrildikten sonra aktif düşen blok hâlâ havadaysa devam et
        this.state = 'FALLING';
        this.rebuildGhostProjection();
        this.emitSnapshot();
      } else {
        this.spawnNextPiece();
      }
      return;
    }

    this.currentWave += 1;
    if (this.currentWave > this.bestChain) {
      this.bestChain = this.currentWave;
    }
    this.pendingWordResult = result;

    let maxLen = 3;
    const popupPayloads = [];
    result.words.forEach((w) => {
      this.score += w.total;
      this.wordsFoundCount += 1;
      if (w.word.length > maxLen) maxLen = w.word.length;
      if (w.word.length > this.longestWord.length) {
        this.longestWord = w.word;
      }
      this.wordLog.unshift({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        word: w.word,
        direction: w.direction,
        length: w.word.length,
        base: w.base,
        bonus: w.bonus,
        total: w.total,
        wave: this.currentWave,
      });

      const first = w.cells[0];
      const last = w.cells[w.cells.length - 1];
      const midWorld = new THREE.Vector3(
        colToX((first.col + last.col) / 2),
        rowToY((first.row + last.row) / 2),
        0.75,
      );
      const screen = this.worldToScreenPercent(midWorld);
      popupPayloads.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        word: w.word,
        total: w.total,
        bonus: w.bonus,
        wave: this.currentWave,
        xPct: screen.xPct,
        yPct: screen.yPct,
      });

      this.spawnEnergyRing(midWorld.x, midWorld.y, w.bonus > 0 ? 0xfbbf24 : 0xfde68a);
    });

    if (this.wordLog.length > 60) {
      this.wordLog.length = 60;
    }

    this.level = getLevelFromScore(this.score);
    const { rankIndex: newRankIndex } = getRankInfoFromScore(this.score);
    if (newRankIndex > this.highestRankIndex) {
      const gained = newRankIndex - this.highestRankIndex;
      this.rankJokers += gained;
      this.highestRankIndex = newRankIndex;
      const reached = RANK_MILESTONES[newRankIndex];
      this.sound.playRankUp();
      if (this.callbacks.onRankUp) {
        this.callbacks.onRankUp({
          title: reached.title,
          points: reached.points,
          gained,
          totalRankJokers: this.rankJokers,
        });
      }
    }

    this.sound.playWordFound(maxLen, this.currentWave);
    this.state = 'WORD_HIGHLIGHT';
    this.highlightTimer = 0;

    if (this.callbacks.onWordsScored) {
      this.callbacks.onWordsScored(popupPayloads, this.currentWave);
    }
    this.emitSnapshot();
  }

  triggerVanishEffects() {
    if (!this.pendingWordResult) return;
    const { uniqueCellKeys, words } = this.pendingWordResult;
    const hasBigWord = words.some((w) => w.word.length >= 5) || this.currentWave >= 2;

    uniqueCellKeys.forEach((key) => {
      const [rStr, cStr] = key.split(',');
      const r = Number(rStr);
      const c = Number(cStr);
      const cell = this.grid[r][c];
      if (!cell) return;
      this.spawnShardBurst(colToX(c), rowToY(r), cell.color, hasBigWord ? 18 : 13);
    });

    if (this.flashLights.length > 0 && words.length > 0) {
      const first = words[0].cells[0];
      const fl = this.flashLights[0];
      fl.light.color.set(hasBigWord ? 0xfbbf24 : 0xfde68a);
      fl.light.position.set(colToX(first.col), rowToY(first.row), 2.5);
      fl.intensity = hasBigWord ? 7.0 : 4.6;
    }

    this.shakeIntensity = Math.max(this.shakeIntensity, hasBigWord ? 0.24 : 0.14);
    this.sound.playVanish(hasBigWord);
  }

  spawnShardBurst(x, y, hexColor, count = 14) {
    const baseColor = new THREE.Color(hexColor);
    const goldColor = new THREE.Color('#fde68a');

    for (let i = 0; i < count; i += 1) {
      const isSpark = i % 3 === 0;
      const mat = new THREE.MeshStandardMaterial({
        color: isSpark ? goldColor : baseColor,
        emissive: isSpark ? goldColor : baseColor,
        emissiveIntensity: isSpark ? 1.35 : 0.22,
        roughness: isSpark ? 0.18 : 0.5,
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(this.shardGeo, mat);
      mesh.position.set(
        x + (Math.random() - 0.5) * 0.45,
        y + (Math.random() - 0.5) * 0.45,
        0.15 + Math.random() * 0.45,
      );
      const scale = isSpark ? 0.34 + Math.random() * 0.3 : 0.72 + Math.random() * 0.65;
      mesh.scale.setScalar(scale);

      const angle = Math.random() * Math.PI * 2;
      const speed = 2.6 + Math.random() * 5.2;
      this.fxGroup.add(mesh);
      this.shards.push({
        mesh,
        mat,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + 2.3,
        vz: 1.5 + Math.random() * 4.5,
        rx: (Math.random() - 0.5) * 14,
        ry: (Math.random() - 0.5) * 14,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.34,
      });
    }
  }

  spawnEnergyRing(x, y, hexColor) {
    const geo = new THREE.RingGeometry(0.45, 0.62, 32);
    const mat = new THREE.MeshBasicMaterial({
      color: hexColor,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, 0.58);
    this.fxGroup.add(mesh);
    this.rings.push({
      mesh,
      geo,
      mat,
      life: 0,
      maxLife: 0.58,
    });
  }

  spawnDropTrail() {
    if (!this.activePiece) return;
    for (let i = 0; i < this.activeMeshes.length; i += 1) {
      const m = this.activeMeshes[i];
      const worldX = this.activeGroup.position.x + m.dc;
      const worldY = this.activeGroup.position.y - m.dr + 0.35;
      const mat = new THREE.MeshBasicMaterial({
        color: lightenHex(m.color, 0.35),
        transparent: true,
        opacity: 0.36,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this.shardGeo, mat);
      mesh.position.set(worldX, worldY, -0.05);
      mesh.scale.set(1.4, 2.4, 0.55);
      this.fxGroup.add(mesh);
      this.trails.push({
        mesh,
        mat,
        life: 0,
        maxLife: 0.2,
      });
    }
  }

  clearEffects() {
    this.shards.forEach((s) => {
      this.fxGroup.remove(s.mesh);
      s.mat.dispose();
    });
    this.shards = [];

    this.rings.forEach((r) => {
      this.fxGroup.remove(r.mesh);
      r.geo.dispose();
      r.mat.dispose();
    });
    this.rings = [];

    this.trails.forEach((t) => {
      this.fxGroup.remove(t.mesh);
      t.mat.dispose();
    });
    this.trails = [];
  }

  finishVanishAndStartCascade() {
    if (!this.pendingWordResult) {
      this.spawnNextPiece();
      return;
    }

    const { uniqueCellKeys } = this.pendingWordResult;

    uniqueCellKeys.forEach((key) => {
      const [rStr, cStr] = key.split(',');
      const r = Number(rStr);
      const c = Number(cStr);
      const cell = this.grid[r][c];
      if (!cell) return;
      const m = this.settledMeshes.get(cell.id);
      if (m) {
        this.settledGroup.remove(m.group);
        this.disposeCubeVisual(m);
        this.settledMeshes.delete(cell.id);
      }
    });

    const clearedGrid = clearCellsFromGrid(this.grid, uniqueCellKeys);
    const { nextGrid, moves } = applyGravity(clearedGrid);
    this.grid = nextGrid;
    this.pendingWordResult = null;

    if (moves.length === 0) {
      this.evaluateWordsOrSpawn();
      return;
    }

    this.cascadeMoves = moves;
    moves.forEach((mv) => {
      const m = this.settledMeshes.get(mv.id);
      if (m) {
        m.fromY = rowToY(mv.fromRow);
        m.toY = rowToY(mv.toRow);
        m.row = mv.toRow;
        m.col = mv.col;
      }
    });

    this.cascadeTimer = 0;
    this.state = 'GRAVITY_CASCADE';
  }

  worldToScreenPercent(worldPos) {
    const projected = worldPos.clone().project(this.camera);
    return {
      xPct: (projected.x * 0.5 + 0.5) * 100,
      yPct: (-projected.y * 0.5 + 0.5) * 100,
    };
  }

  update(dt) {
    this.elapsedTime += dt;

    // Yumuşak fare paralaksı
    this.smoothPointerX += (this.pointerX - this.smoothPointerX) * Math.min(1, dt * 4);
    this.smoothPointerY += (this.pointerY - this.smoothPointerY) * Math.min(1, dt * 4);

    if (this.ambientParticles) {
      this.ambientParticles.rotation.z = Math.sin(this.elapsedTime * 0.08) * 0.06;
      this.ambientParticles.position.y = Math.sin(this.elapsedTime * 0.25) * 0.35;
    }

    // Kesik çizgili tek kare izdüşümde hafif nefes alma efekti
    if (this.ghostEntries.length > 0) {
      const breath = 0.64 + 0.2 * Math.sin(this.elapsedTime * 4.2);
      for (let i = 0; i < this.ghostEntries.length; i += 1) {
        this.ghostEntries[i].edgeMat.opacity = breath;
      }
    }

    // Tehlike çizgisi nabzı
    let hasDanger = false;
    for (let r = 0; r <= 3; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        if (this.grid[r][c] !== null) {
          hasDanger = true;
          break;
        }
      }
      if (hasDanger) break;
    }
    if (this.dangerLineMesh) {
      this.dangerLineMesh.material.opacity = hasDanger
        ? 0.48 + 0.36 * Math.sin(this.elapsedTime * 6.5)
        : 0.14;
    }

    // Flash ışıkları
    this.flashLights.forEach((fl) => {
      if (fl.intensity > 0.01) {
        fl.intensity = Math.max(0, fl.intensity - dt * 13);
        fl.light.intensity = fl.intensity;
      }
    });

    this.updateEffects(dt);

    // Kamera mikro sarsıntısı + hafif derinlik paralaksı
    const camOffsetX = this.smoothPointerX * (this.state === 'IDLE' ? 0.45 : 0.18);
    const camOffsetY = this.smoothPointerY * (this.state === 'IDLE' ? 0.22 : 0.08);
    if (this.shakeIntensity > 0.002) {
      const sx = (Math.random() - 0.5) * this.shakeIntensity;
      const sy = (Math.random() - 0.5) * this.shakeIntensity;
      this.camera.position.x = camOffsetX + sx;
      this.camera.position.y = 0.1 + camOffsetY + sy;
      this.shakeIntensity *= Math.pow(0.02, dt);
    } else {
      this.camera.position.x = camOffsetX;
      this.camera.position.y = 0.1 + camOffsetY;
      this.shakeIntensity = 0;
    }
    this.camera.lookAt(0, -0.05, 0);

    if (this.state === 'IDLE') {
      // Başlangıç ekranında tahta şık biçimde 3B açıyla süzülür ve demo Joker yıldızı ışıldar
      this.boardGroup.rotation.y = Math.sin(this.elapsedTime * 0.4) * 0.14 + this.smoothPointerX * 0.08;
      this.boardGroup.rotation.x = Math.sin(this.elapsedTime * 0.28) * 0.035 - this.smoothPointerY * 0.04;
      const idlePulse = 0.26 + 0.3 * (0.5 + 0.5 * Math.sin(this.elapsedTime * 4.5));
      this.settledMeshes.forEach((m) => {
        if (m.cell && m.cell.isJoker) {
          m.bodyMat.emissiveIntensity = idlePulse;
          m.group.position.y = rowToY(m.row) + Math.sin(this.elapsedTime * 2.2) * 0.12;
        }
      });
      return;
    }

    this.boardGroup.rotation.y += (0 - this.boardGroup.rotation.y) * Math.min(1, dt * 8);
    this.boardGroup.rotation.x += (0 - this.boardGroup.rotation.x) * Math.min(1, dt * 8);

    // Joker küpleri canlı biçimde ışıldasın ve arada altın kıvılcım saçsın
    const jokerPulse = 0.22 + 0.28 * (0.5 + 0.5 * Math.sin(this.elapsedTime * 4.8));
    this.jokerSparkleTimer += dt;
    const emitSpark = this.jokerSparkleTimer >= 0.42;
    if (emitSpark) this.jokerSparkleTimer = 0;

    const sparkleJokerMesh = (m, worldX, worldY) => {
      if (this.state !== 'WORD_HIGHLIGHT' && this.state !== 'WORD_VANISH') {
        m.bodyMat.emissiveIntensity = jokerPulse;
      }
      if (emitSpark && this.state !== 'PAUSED') {
        const mat = new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0.9,
        });
        const sp = new THREE.Mesh(this.shardGeo, mat);
        sp.position.set(
          worldX + (Math.random() - 0.5) * 0.72,
          worldY + (Math.random() - 0.5) * 0.65,
          0.52,
        );
        sp.scale.setScalar(0.24 + Math.random() * 0.16);
        this.fxGroup.add(sp);
        this.shards.push({
          mesh: sp,
          mat,
          vx: (Math.random() - 0.5) * 0.6,
          vy: 1.2 + Math.random() * 1.1,
          vz: 0.3,
          rx: 4,
          ry: 4,
          life: 0,
          maxLife: 0.55,
        });
      }
    };

    this.activeMeshes.forEach((m) => {
      if (m.isJoker) {
        sparkleJokerMesh(m, this.activeGroup.position.x + m.dc, this.activeGroup.position.y - m.dr);
      } else if (this.state !== 'WORD_HIGHLIGHT' && this.state !== 'WORD_VANISH' && this.state !== 'SHUFFLE_SWEEP') {
        m.bodyMat.emissiveIntensity = (this.rankJokers > 0 && this.hoveredCubeUid === m.uid) ? 0.34 : 0.04;
      }
    });
    this.settledMeshes.forEach((m) => {
      if (m.cell && m.cell.isJoker) {
        sparkleJokerMesh(m, colToX(m.col), rowToY(m.row));
      } else if (this.state !== 'WORD_HIGHLIGHT' && this.state !== 'WORD_VANISH' && this.state !== 'SHUFFLE_SWEEP' && m.cell) {
        m.bodyMat.emissiveIntensity = (this.rankJokers > 0 && this.hoveredCubeUid === m.cell.id) ? 0.34 : 0.04;
      }
    });

    if (this.state === 'PAUSED' || this.state === 'GAME_OVER' || this.state === 'JOKER_PICK') {
      return;
    }

    if (this.state !== 'WORD_HIGHLIGHT' && this.state !== 'WORD_VANISH') {
      this.settledMeshes.forEach((m) => {
        m.group.scale.x += (1 - m.group.scale.x) * Math.min(1, dt * 14);
        m.group.scale.y += (1 - m.group.scale.y) * Math.min(1, dt * 14);
        m.group.scale.z += (1 - m.group.scale.z) * Math.min(1, dt * 14);
      });
    }

    // 3B blok içi harf kaydırma animasyonu
    if (this.shiftAnim) {
      this.shiftAnim.timer += dt;
      const t = Math.min(1, this.shiftAnim.timer / this.shiftAnim.duration);
      const ease = 1 - Math.pow(1 - t, 3);
      for (let i = 0; i < this.activeMeshes.length; i += 1) {
        const m = this.activeMeshes[i];
        const mv = this.shiftAnim.moves[i];
        if (!mv) continue;
        m.group.position.x = mv.fromDc + (mv.toDc - mv.fromDc) * ease;
        m.group.position.y = -mv.fromDr + (-mv.toDr - (-mv.fromDr)) * ease;
        m.group.position.z = Math.sin(t * Math.PI) * 0.26;
        m.group.scale.setScalar(1 + Math.sin(t * Math.PI) * 0.12);
      }
      if (t >= 1) {
        this.activeMeshes.forEach((m) => {
          m.group.position.set(m.dc, -m.dr, 0);
          m.group.scale.setScalar(1);
        });
        this.shiftAnim = null;
      }
    }

    // 3B şekil döndürme (Boşluk tuşu) yay animasyonu
    if (this.rotateAnim) {
      this.rotateAnim.timer += dt;
      const t = Math.min(1, this.rotateAnim.timer / this.rotateAnim.duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const transMap = new Map(this.rotateAnim.transitions.map((tr) => [tr.uid, tr]));
      this.activeMeshes.forEach((m) => {
        const tr = transMap.get(m.uid);
        if (!tr) return;
        m.group.position.x = tr.fromX + (tr.toX - tr.fromX) * ease;
        m.group.position.y = tr.fromY + (tr.toY - tr.fromY) * ease;
        m.group.position.z = Math.sin(t * Math.PI) * 0.28;
        m.group.rotation.z = (1 - ease) * 0.35;
      });
      if (t >= 1) {
        this.activeMeshes.forEach((m) => {
          m.group.position.set(m.dc, -m.dr, 0);
          m.group.rotation.z = 0;
        });
        this.rotateAnim = null;
      }
    }

    // Tek küp kaldığında Boşluk tuşuna basılırsa eğlenceli 3B kendi etrafında dönüş
    if (this.singleSpinAnim) {
      this.singleSpinAnim.timer += dt;
      const t = Math.min(1, this.singleSpinAnim.timer / this.singleSpinAnim.duration);
      const ease = 1 - Math.pow(1 - t, 3);
      this.activeMeshes.forEach((m) => {
        m.group.rotation.y = ease * Math.PI * 2;
      });
      if (t >= 1) {
        this.activeMeshes.forEach((m) => {
          m.group.rotation.y = 0;
        });
        this.singleSpinAnim = null;
      }
    }

    if (this.state === 'FALLING' && this.activePiece) {
      const targetX = colToX(this.activePiece.col);
      const targetY = rowToY(this.activePiece.row);
      this.activeVisualX += (targetX - this.activeVisualX) * Math.min(1, dt * 22);
      this.activeVisualY += (targetY - this.activeVisualY) * Math.min(1, dt * 16);
      this.activeTiltZ += (0 - this.activeTiltZ) * Math.min(1, dt * 14);
      this.activeGroup.position.set(this.activeVisualX, this.activeVisualY, 0);
      this.activeGroup.rotation.z = this.activeTiltZ;

      const interval = this.softDropActive
        ? Math.min(120, getDropIntervalMs(this.level) * 0.22)
        : getDropIntervalMs(this.level);

      this.fallAccumulatorMs += dt * 1000;
      if (this.fallAccumulatorMs >= interval) {
        this.fallAccumulatorMs = 0;
        this.advanceOneRowWithDetach();
      }
    } else if (this.state === 'FAST_DROPPING' && this.activePiece) {
      // Hızlı ama görsel olarak pürüzsüz satır satır düşüş (kopan küpler anında yerine oturur!)
      const targetX = colToX(this.activePiece.col);
      const targetY = rowToY(this.activePiece.row);
      this.activeVisualX += (targetX - this.activeVisualX) * Math.min(1, dt * 26);
      this.activeVisualY += (targetY - this.activeVisualY) * Math.min(1, dt * 34);
      this.activeGroup.position.set(this.activeVisualX, this.activeVisualY, 0);
      this.activeGroup.rotation.z = 0;

      this.fastDropTrailTimer += dt;
      if (this.fastDropTrailTimer >= 0.025) {
        this.fastDropTrailTimer = 0;
        this.spawnDropTrail();
      }

      this.fastDropStepTimer += dt;
      const stepInterval = 0.032; // ~31 satır/saniye akıcı düşüş
      while (this.fastDropStepTimer >= stepInterval && this.state === 'FAST_DROPPING') {
        this.fastDropStepTimer -= stepInterval;
        const stillFalling = this.advanceOneRowWithDetach();
        if (!stillFalling) break;
      }
    } else if (this.state === 'LOCK_BOUNCE') {
      this.lockBounceTimer += dt;
      if (this.lockBounceTimer >= 0.14) {
        this.evaluateWordsOrSpawn();
      }
    } else if (this.state === 'WORD_HIGHLIGHT') {
      this.highlightTimer += dt;
      const t = Math.min(1, this.highlightTimer / 0.44);
      const pulse = Math.sin(t * Math.PI);
      if (this.pendingWordResult) {
        this.pendingWordResult.uniqueCellKeys.forEach((key) => {
          const [rStr, cStr] = key.split(',');
          const cell = this.grid[Number(rStr)][Number(cStr)];
          if (!cell) return;
          const m = this.settledMeshes.get(cell.id);
          if (!m) return;
          m.group.position.z = 0.46 * Math.sin(t * Math.PI * 0.5);
          m.group.scale.setScalar(1 + 0.15 * pulse);
          m.bodyMat.emissive.setHex(0xfbbf24);
          m.bodyMat.emissiveIntensity = 0.35 + 1.05 * pulse;
        });
      }
      if (t >= 1) {
        this.state = 'WORD_VANISH';
        this.vanishTimer = 0;
        this.triggerVanishEffects();
      }
    } else if (this.state === 'WORD_VANISH') {
      this.vanishTimer += dt;
      const t = Math.min(1, this.vanishTimer / 0.38);
      const shrink = Math.max(0.001, 1 - t * t);
      if (this.pendingWordResult) {
        this.pendingWordResult.uniqueCellKeys.forEach((key) => {
          const [rStr, cStr] = key.split(',');
          const cell = this.grid[Number(rStr)][Number(cStr)];
          if (!cell) return;
          const m = this.settledMeshes.get(cell.id);
          if (!m) return;
          m.group.scale.setScalar(shrink);
          m.group.rotation.z = t * Math.PI * 1.15;
          m.group.rotation.y = t * Math.PI * 0.65;
          m.bodyMat.emissiveIntensity = 1.45 * (1 - t);
        });
      }
      if (t >= 1) {
        this.finishVanishAndStartCascade();
      }
    } else if (this.state === 'GRAVITY_CASCADE') {
      this.cascadeTimer += dt;
      const t = Math.min(1, this.cascadeTimer / 0.3);
      const ease = t < 0.85
        ? Math.pow(t / 0.85, 2)
        : 1 + Math.sin(((t - 0.85) / 0.15) * Math.PI) * 0.04;

      for (let i = 0; i < this.cascadeMoves.length; i += 1) {
        const mv = this.cascadeMoves[i];
        const m = this.settledMeshes.get(mv.id);
        if (!m) continue;
        m.group.position.y = m.fromY + (m.toY - m.fromY) * Math.min(1.02, ease);
      }

      if (t >= 1) {
        for (let i = 0; i < this.cascadeMoves.length; i += 1) {
          const mv = this.cascadeMoves[i];
          const m = this.settledMeshes.get(mv.id);
          if (m) {
            m.group.position.y = m.toY;
            m.group.scale.set(1.06, 0.94, 1.03);
          }
        }
        this.cascadeMoves = [];
        this.sound.playCascadeLand();
        this.evaluateWordsOrSpawn();
      }
    } else if (this.state === 'SHUFFLE_SWEEP' && this.shuffleAnim) {
      this.shuffleAnim.timer += dt;
      const t = Math.min(1, this.shuffleAnim.timer / this.shuffleAnim.duration);
      const sweepX = (-BOARD_W / 2 - 1.2) + (BOARD_W + 2.4) * t;

      // Sihirli ışık perdesini ve flash ışığını ilerlet
      if (this.sweepBeamMesh) {
        this.sweepBeamMesh.mesh.position.x = sweepX;
        this.sweepBeamMesh.mat.opacity = Math.sin(t * Math.PI) * 0.96;
      }
      if (this.flashLights.length > 1) {
        const fl = this.flashLights[1];
        fl.light.color.setHex(0x67e8f9);
        fl.light.position.set(sweepX, 0, 2.8);
        fl.intensity = Math.sin(t * Math.PI) * 5.2;
      }

      // Süpürme çizgisi boyunca ışıltılı yıldız/kıvılcım saç
      this.shuffleAnim.sparkTimer += dt;
      if (this.shuffleAnim.sparkTimer >= 0.028) {
        this.shuffleAnim.sparkTimer = 0;
        const palette = [0xfef08a, 0x67e8f9, 0xf9a8d4, 0xffffff];
        for (let k = 0; k < 3; k += 1) {
          const spMat = new THREE.MeshBasicMaterial({
            color: palette[Math.floor(Math.random() * palette.length)],
            transparent: true,
            opacity: 0.95,
          });
          const sp = new THREE.Mesh(this.shardGeo, spMat);
          sp.position.set(
            sweepX + (Math.random() - 0.5) * 0.7,
            (Math.random() - 0.5) * BOARD_H,
            0.75 + Math.random() * 0.4,
          );
          sp.scale.setScalar(0.32 + Math.random() * 0.3);
          this.fxGroup.add(sp);
          this.shards.push({
            mesh: sp,
            mat: spMat,
            vx: -1.6 + Math.random() * 2.2,
            vy: (Math.random() - 0.5) * 2.8 + 0.8,
            vz: 0.8 + Math.random() * 1.4,
            rx: 8,
            ry: 8,
            life: 0,
            maxLife: 0.48 + Math.random() * 0.25,
          });
        }
      }

      // Her yerleşmiş küpü sihirli yay ve 360° dönüşle yeni yerine kaydır
      for (let i = 0; i < this.shuffleAnim.entries.length; i += 1) {
        const e = this.shuffleAnim.entries[i];
        if (!e.meshObj) continue;
        const localT = Math.max(0, Math.min(1, (t - e.phaseOffset) / (1 - e.phaseOffset)));
        const ease = localT < 0.5
          ? 4 * localT * localT * localT
          : 1 - Math.pow(-2 * localT + 2, 3) / 2;

        const m = e.meshObj;
        m.group.position.x = e.fromX + (e.toX - e.fromX) * ease;
        m.group.position.y = e.fromY + (e.toY - e.fromY) * ease;
        m.group.position.z = Math.sin(localT * Math.PI) * 0.95;
        m.group.rotation.y = ease * Math.PI * 2;
        m.group.rotation.z = Math.sin(localT * Math.PI) * 0.22;
        m.bodyMat.emissive.setHex(0xfbbf24);
        m.bodyMat.emissiveIntensity = 0.08 + Math.sin(localT * Math.PI) * 0.82;
      }

      if (t >= 1) {
        for (let i = 0; i < this.shuffleAnim.entries.length; i += 1) {
          const e = this.shuffleAnim.entries[i];
          const m = e.meshObj;
          if (!m) continue;
          m.col = e.toCol;
          m.row = e.toRow;
          m.targetX = e.toX;
          m.targetY = e.toY;
          m.fromY = e.toY;
          m.toY = e.toY;
          m.group.position.set(e.toX, e.toY, 0);
          m.group.rotation.set(0, 0, 0);
          m.group.scale.set(1.06, 0.94, 1.03);
          m.bodyMat.emissive.set(m.cell?.isJoker ? '#f59e0b' : (m.cell?.color || '#38bdf8'));
          m.bodyMat.emissiveIntensity = m.cell?.isJoker ? 0.3 : 0.04;
        }
        this.disposeSweepBeam();
        this.shuffleAnim = null;
        this.sound.playCascadeLand();
        this.evaluateWordsOrSpawn();
      }
    }
  }

  updateEffects(dt) {
    for (let i = this.shards.length - 1; i >= 0; i -= 1) {
      const s = this.shards[i];
      s.life += dt;
      const t = s.life / s.maxLife;
      if (t >= 1) {
        this.fxGroup.remove(s.mesh);
        s.mat.dispose();
        this.shards.splice(i, 1);
        continue;
      }
      s.vy -= 14 * dt;
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y += s.vy * dt;
      s.mesh.position.z += s.vz * dt;
      s.mesh.rotation.x += s.rx * dt;
      s.mesh.rotation.y += s.ry * dt;
      s.mat.opacity = 1 - t;
      s.mesh.scale.multiplyScalar(Math.pow(0.28, dt));
    }

    for (let i = this.rings.length - 1; i >= 0; i -= 1) {
      const r = this.rings[i];
      r.life += dt;
      const t = r.life / r.maxLife;
      if (t >= 1) {
        this.fxGroup.remove(r.mesh);
        r.geo.dispose();
        r.mat.dispose();
        this.rings.splice(i, 1);
        continue;
      }
      r.mesh.scale.setScalar(0.8 + t * 3.6);
      r.mat.opacity = (1 - t) * 0.85;
    }

    for (let i = this.trails.length - 1; i >= 0; i -= 1) {
      const tr = this.trails[i];
      tr.life += dt;
      const t = tr.life / tr.maxLife;
      if (t >= 1) {
        this.fxGroup.remove(tr.mesh);
        tr.mat.dispose();
        this.trails.splice(i, 1);
        continue;
      }
      tr.mat.opacity = (1 - t) * 0.36;
      tr.mesh.scale.y *= 1 + dt * 2.2;
    }
  }

  animate(now) {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame((t) => this.animate(t));
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    this.update(dt);
    this.renderer.render(this.scene, this.camera);
  }

  resize() {
    if (this.disposed || !this.container || !this.renderer || !this.camera) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    const aspect = width / height;

    this.camera.aspect = aspect;

    const fovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const fitH = BOARD_H + 1.8;
    const fitW = BOARD_W + 2.1;
    const distV = fitH / (2 * Math.tan(fovRad / 2));
    const distH = fitW / (2 * Math.tan(fovRad / 2) * aspect);
    this.camera.position.z = Math.max(distV, distH) + 0.65;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
  }

  dispose() {
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.onWindowResize) {
      window.removeEventListener('resize', this.onWindowResize);
    }
    if (this.renderer && this.renderer.domElement) {
      if (this.onCanvasPointerMove) {
        this.renderer.domElement.removeEventListener('pointermove', this.onCanvasPointerMove);
      }
      if (this.onCanvasPointerDown) {
        this.renderer.domElement.removeEventListener('pointerdown', this.onCanvasPointerDown);
      }
    }

    this.clearAllBoardMeshes();
    this.clearEffects();
    this.disposeSweepBeam();

    this.textureCache.forEach((tex) => tex.dispose());
    this.textureCache.clear();
    if (this.woodBumpTexture) this.woodBumpTexture.dispose();
    if (this.oakTexture) this.oakTexture.dispose();

    if (this.cubeGeo) this.cubeGeo.dispose();
    if (this.faceGeo) this.faceGeo.dispose();
    if (this.shardGeo) this.shardGeo.dispose();
    if (this.ghostSquareGeo) this.ghostSquareGeo.dispose();
    if (this.ghostSquareOutlineGeo) this.ghostSquareOutlineGeo.dispose();

    if (this.scene) {
      this.scene.traverse((obj) => {
        if (obj.geometry && typeof obj.geometry.dispose === 'function') {
          obj.geometry.dispose();
        }
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((mat) => mat && mat.dispose());
          } else if (typeof obj.material.dispose === 'function') {
            obj.material.dispose();
          }
        }
      });
    }

    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement && this.renderer.domElement.parentNode) {
        this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
      }
      this.renderer = null;
    }
  }
}
