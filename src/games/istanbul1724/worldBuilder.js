import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createBarkPBR,
  createCarpetTexture,
  createCarvedMarbleReliefPBR,
  createCobblestoneTextures,
  createIznikTilePBR,
  createLeadDomePBR,
  createMarblePBR,
  createOttomanStoneBrickPBR,
  createOttomanTimberPlankPBR,
  createPlaneTreeFoliageTexture,
  createRoofTilePBR,
  createSignTexture,
  createStripedAwningTexture,
  createWoodCratePBR,
} from './textures.js';
import { WORLD_INTERACTABLES } from './constants.js';

/**
 * 1724 Lale Devri İstanbul Mahallesini gerçekçi 3B mimari, botanik yapraklı
 * Ulu Çınar, oymalı meydan çeşmesi, çarşı tezgahları, güvercinler ve
 * kademeli İstanbul yamaç panoramasıyla inşa eder.
 */
export function buildIstanbulWorld(scene) {
  const colliders = [];
  const animated = {
    waterStreams: [],
    smokePuffs: [],
    seagulls: [],
    pigeons: [],
    tulips: [],
    floatingRelics: {},
    portalGroup: null,
    portalSockets: [],
    portalVortex: null,
    portalLight: null,
    chestLid: null,
    lanternLights: [],
  };

  const addBoxCollider = (cx, cz, w, d, minY, maxY, opts = {}) => {
    colliders.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
      minY,
      maxY,
      walkableTop: Boolean(opts.walkableTop),
      tag: opts.tag || '',
    });
  };

  // --- DOĞAL ESKİTİLMİŞ 1724 OSMANLI PBR MATERYALLERİ ---
  const cobblePBR = createCobblestoneTextures(24);
  const stoneBrickPBR = createOttomanStoneBrickPBR(3, 2);
  const marblePBR = createMarblePBR(2, 2);
  const reliefPBR = createCarvedMarbleReliefPBR();
  const iznikPBR = createIznikTilePBR(2, 1);
  const roofPBR = createRoofTilePBR(3, 2);
  const leadPBR = createLeadDomePBR();
  const cratePBR = createWoodCratePBR();
  const barkPBR = createBarkPBR(2, 3, false);
  const planeBarkPBR = createBarkPBR(2, 3, true);
  const planeLeafTex = createPlaneTreeFoliageTexture();
  const carpetTex = createCarpetTexture();
  const linenAwningTex = createStripedAwningTexture('#d8ccb6', '#c9baa0');

  const stoneBrickMat = new THREE.MeshStandardMaterial({
    map: stoneBrickPBR.map,
    bumpMap: stoneBrickPBR.bumpMap,
    bumpScale: 0.05,
    roughnessMap: stoneBrickPBR.roughnessMap,
    roughness: 0.9,
  });
  const marbleMat = new THREE.MeshStandardMaterial({
    map: marblePBR.map,
    bumpMap: marblePBR.bumpMap,
    bumpScale: 0.018,
    roughnessMap: marblePBR.roughnessMap,
    roughness: 0.62,
    metalness: 0.03,
  });
  const carvedMarbleMat = new THREE.MeshStandardMaterial({
    map: reliefPBR.map,
    bumpMap: reliefPBR.bumpMap,
    bumpScale: 0.045,
    roughness: 0.68,
  });
  const iznikMat = new THREE.MeshPhysicalMaterial({
    map: iznikPBR.map,
    bumpMap: iznikPBR.bumpMap,
    bumpScale: 0.02,
    roughnessMap: iznikPBR.roughnessMap,
    roughness: 0.28,
    clearcoat: 0.72,
    clearcoatRoughness: 0.14,
  });
  const leadMat = new THREE.MeshStandardMaterial({
    map: leadPBR.map,
    bumpMap: leadPBR.bumpMap,
    bumpScale: 0.035,
    roughnessMap: leadPBR.roughnessMap,
    roughness: 0.56,
    metalness: 0.45,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: roofPBR.map,
    bumpMap: roofPBR.bumpMap,
    bumpScale: 0.055,
    roughness: 0.86,
  });
  const woodDarkMat = new THREE.MeshStandardMaterial({
    color: '#3a2a1d',
    bumpMap: barkPBR.bumpMap,
    bumpScale: 0.02,
    roughness: 0.88,
  });
  const woodWarmMat = new THREE.MeshStandardMaterial({
    color: '#6b4d32',
    bumpMap: barkPBR.bumpMap,
    bumpScale: 0.018,
    roughness: 0.84,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#cfa03c',
    metalness: 0.84,
    roughness: 0.28,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: '#7a451e',
    metalness: 0.75,
    roughness: 0.36,
  });
  const copperMat = new THREE.MeshStandardMaterial({
    color: '#9c522c',
    metalness: 0.8,
    roughness: 0.32,
  });
  const terracottaMat = new THREE.MeshStandardMaterial({
    color: '#a35638',
    roughness: 0.82,
    bumpMap: barkPBR.bumpMap,
    bumpScale: 0.01,
  });
  const burlapMat = new THREE.MeshStandardMaterial({
    color: '#b59d78',
    roughness: 0.96,
    bumpMap: cratePBR.bumpMap,
    bumpScale: 0.025,
  });
  const wickerMat = new THREE.MeshStandardMaterial({
    color: '#916e42',
    roughness: 0.92,
    bumpMap: cratePBR.bumpMap,
    bumpScale: 0.03,
  });
  const crateMat = new THREE.MeshStandardMaterial({
    map: cratePBR.map,
    bumpMap: cratePBR.bumpMap,
    bumpScale: 0.035,
    roughness: 0.88,
  });
  const barkMat = new THREE.MeshStandardMaterial({
    map: barkPBR.map,
    bumpMap: barkPBR.bumpMap,
    bumpScale: 0.06,
    roughness: 0.94,
  });
  const planeBarkMat = new THREE.MeshStandardMaterial({
    map: planeBarkPBR.map,
    bumpMap: planeBarkPBR.bumpMap,
    bumpScale: 0.055,
    roughness: 0.92,
  });
  const windowGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#211c17',
    roughness: 0.16,
    metalness: 0.2,
    clearcoat: 0.8,
    clearcoatRoughness: 0.12,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: '#22262b',
    metalness: 0.78,
    roughness: 0.45,
  });
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: '#2c8a99',
    transparent: true,
    opacity: 0.78,
    roughness: 0.08,
    metalness: 0.08,
    clearcoat: 0.95,
  });

  // --- YARDIMCI: TOPRAK TESTİ, BAKIR KOVA, ÇUVAL, SEPET, 3B PENCERE ---
  const createClayJug = (scale = 1) => {
    const pts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.085, 0.01),
      new THREE.Vector2(0.145, 0.16),
      new THREE.Vector2(0.135, 0.3),
      new THREE.Vector2(0.055, 0.4),
      new THREE.Vector2(0.065, 0.48),
      new THREE.Vector2(0.048, 0.49),
    ];
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), terracottaMat);
    m.scale.setScalar(scale);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  const createCopperBucket = (scale = 1) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.26, 18), copperMat);
    body.position.y = 0.13;
    body.castShadow = true;
    g.add(body);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.012, 8, 20), copperMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.26;
    g.add(rim);
    g.scale.setScalar(scale);
    return g;
  };

  const createBurlapSack = (contentColor = null) => {
    const g = new THREE.Group();
    const pts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.24, 0.04),
      new THREE.Vector2(0.28, 0.26),
      new THREE.Vector2(0.24, 0.5),
      new THREE.Vector2(0.2, 0.62),
      new THREE.Vector2(0.23, 0.68),
    ];
    const sack = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), burlapMat);
    sack.castShadow = true;
    sack.receiveShadow = true;
    g.add(sack);
    if (contentColor) {
      const mound = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new THREE.MeshStandardMaterial({ color: contentColor, roughness: 0.95 })
      );
      mound.position.y = 0.56;
      g.add(mound);
    }
    return g;
  };

  const createWickerBasket = (fruitColor = '#b45309') => {
    const g = new THREE.Group();
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.19, 0.28, 16), wickerMat);
    basket.position.y = 0.14;
    basket.castShadow = true;
    g.add(basket);
    const content = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: fruitColor, roughness: 0.86 })
    );
    content.position.y = 0.24;
    g.add(content);
    return g;
  };

  /**
   * Gerçek 3B çıkıntılı pervazlı, camlı ve alt kafesli Osmanlı Penceresi
   */
  const create3DOttomanWindow = (w = 0.95, h = 1.55) => {
    const g = new THREE.Group();
    const frameDepth = 0.12;
    const frameThick = 0.08;

    // Koyu cam yüzeyi (derinde)
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, h - 0.08), windowGlassMat);
    pane.position.z = 0.02;
    g.add(pane);

    // 4 kenar ahşap pervaz
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, frameThick, frameDepth), woodDarkMat);
    topBar.position.set(0, h / 2, frameDepth / 2);
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, frameThick * 1.2, frameDepth + 0.04), woodDarkMat);
    botBar.position.set(0, -h / 2, frameDepth / 2 + 0.02);
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(frameThick, h, frameDepth), woodDarkMat);
    leftBar.position.set(-w / 2, 0, frameDepth / 2);
    const rightBar = new THREE.Mesh(new THREE.BoxGeometry(frameThick, h, frameDepth), woodDarkMat);
    rightBar.position.set(w / 2, 0, frameDepth / 2);
    g.add(topBar, botBar, leftBar, rightBar);

    // Orta pencere çıtaları
    const midV = new THREE.Mesh(new THREE.BoxGeometry(0.04, h - 0.08, 0.05), woodDarkMat);
    midV.position.z = 0.045;
    const midH = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 0.04, 0.05), woodDarkMat);
    midH.position.set(0, h * 0.14, 0.045);
    g.add(midV, midH);

    // Alt cumbalı kafes / eğimli ahşap kepenk
    const kafes = new THREE.Mesh(
      new THREE.BoxGeometry(w - 0.08, h * 0.36, 0.04),
      woodWarmMat
    );
    kafes.position.set(0, -h * 0.3, 0.09);
    kafes.rotation.x = -0.18;
    g.add(kafes);

    return g;
  };

  // =========================================================================
  // 1. ZEMİN (1024px ARNAVUT KALDIRIMI) & KADEMELİ İSTANBUL YAMAÇ PANORAMASI
  // =========================================================================
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 160),
    new THREE.MeshStandardMaterial({
      map: cobblePBR.map,
      bumpMap: cobblePBR.bumpMap,
      bumpScale: 0.06,
      roughnessMap: cobblePBR.roughnessMap,
      roughness: 0.88,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Meydan taş döşeme kenarlığı (abartısız, doğal kumtaşı)
  const plazaRing = new THREE.Mesh(
    new THREE.RingGeometry(4.6, 12.8, 64),
    new THREE.MeshStandardMaterial({
      map: cobblePBR.map,
      bumpMap: cobblePBR.bumpMap,
      bumpScale: 0.04,
      color: '#c9bfb0',
      roughness: 0.88,
    })
  );
  plazaRing.rotation.x = -Math.PI / 2;
  plazaRing.position.y = 0.012;
  plazaRing.receiveShadow = true;
  scene.add(plazaRing);

  // Mahalle duvarları ardında Yeditepe İstanbul Yamaçları, Evler, Selviler & Uzak Camiler
  const hillMat = new THREE.MeshStandardMaterial({ color: '#6b7059', roughness: 0.96 });
  const distantHouseMat = new THREE.MeshStandardMaterial({ color: '#84715c', roughness: 0.92 });
  const distantRoofMat = new THREE.MeshStandardMaterial({ color: '#7d4732', roughness: 0.9 });
  const distCypressMat = new THREE.MeshStandardMaterial({ color: '#273f2c', roughness: 0.92 });
  const distDomeMat = new THREE.MeshStandardMaterial({ color: '#90989e', roughness: 0.82 });

  const hillCoords = [
    [-76, -68, 38, 17],
    [-18, -82, 46, 20],
    [48, -76, 42, 18],
    [82, -26, 40, 15],
    [-84, 16, 42, 16],
    [76, 66, 38, 14],
    [-64, 72, 40, 15],
  ];
  hillCoords.forEach(([hx, hz, hr, hh], idx) => {
    const hill = new THREE.Mesh(
      new THREE.SphereGeometry(hr, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
      hillMat
    );
    hill.scale.set(1.25, hh / hr, 0.95);
    hill.position.set(hx, -0.5, hz);
    scene.add(hill);

    // Yamaç üzerine dizili kademeli ahşap Osmanlı evleri ve selviler
    for (let h = 0; h < 5; h += 1) {
      const ox = hx + (h - 2) * 9.5;
      const oz = hz + ((h % 2) * 8 - 4);
      const oy = hh * 0.45 + (h % 3) * 1.8;
      const dHouse = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.8, 4.2), distantHouseMat);
      dHouse.position.set(ox, oy, oz);
      scene.add(dHouse);
      const dRoof = new THREE.Mesh(new THREE.ConeGeometry(3.7, 1.4, 4), distantRoofMat);
      dRoof.rotation.y = Math.PI / 4;
      dRoof.position.set(ox, oy + 2.6, oz);
      scene.add(dRoof);

      const dCyp = new THREE.Mesh(new THREE.ConeGeometry(1.1, 7.5, 8), distCypressMat);
      dCyp.position.set(ox + 3.8, oy + 3.2, oz - 1.2);
      scene.add(dCyp);
    }

    // Uzak tepelerde zarif selatin camii kubbesi & minareleri
    if (idx === 1 || idx === 2) {
      const silDome = new THREE.Mesh(
        new THREE.SphereGeometry(4.8, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
        distDomeMat
      );
      silDome.position.set(hx, hh * 0.88, hz);
      scene.add(silDome);
      [-6.2, 6.2].forEach((mx) => {
        const silMin = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 15, 10), distDomeMat);
        silMin.position.set(hx + mx, hh * 0.88 + 6.5, hz);
        scene.add(silMin);
      });
    }
  });

  // =========================================================================
  // 2. BÜYÜK MEYDAN ÇEŞMESİ (0, 0) — OYMALI MERMER, SİVRİ KEMERLER & TESTİLER
  // =========================================================================
  const fountainGroup = new THREE.Group();
  scene.add(fountainGroup);

  const makeAlem = (x, y, z, scale = 1) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.036, 0.82, 16), goldMat);
    pole.position.y = 0.38;
    g.add(pole);
    const orb1 = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 14), goldMat);
    orb1.position.y = 0.24;
    g.add(orb1);
    const orb2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 14), goldMat);
    orb2.position.y = 0.48;
    g.add(orb2);
    const cres = new THREE.Mesh(
      new THREE.TorusGeometry(0.112, 0.023, 12, 26, Math.PI * 1.48),
      goldMat
    );
    cres.position.y = 0.79;
    cres.rotation.z = Math.PI * 0.74;
    g.add(cres);
    return g;
  };

  // Sekizgen iki kademeli taş kaide (çıkılabilir platform!)
  const fBase = new THREE.Mesh(new THREE.CylinderGeometry(4.25, 4.5, 0.28, 8), marbleMat);
  fBase.position.y = 0.14;
  fBase.receiveShadow = true;
  fBase.castShadow = true;
  fountainGroup.add(fBase);
  addBoxCollider(0, 0, 7.6, 7.6, 0, 0.28, { walkableTop: true });

  // Ana oymalı mermer çeşme gövdesi (kare prizma + pahlı köşelerde mermer sütunlar!)
  const fCore = new THREE.Mesh(new THREE.BoxGeometry(3.85, 3.25, 3.85), marbleMat);
  fCore.position.y = 1.9;
  fCore.castShadow = true;
  fCore.receiveShadow = true;
  fountainGroup.add(fCore);
  addBoxCollider(0, 0, 5.2, 5.2, 0.28, 4.6, { tag: 'fountain' });

  // 4 köşede gömme mermer sütunlar ve başlıklar
  [
    [-1.92, -1.92],
    [1.92, -1.92],
    [-1.92, 1.92],
    [1.92, 1.92],
  ].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 3.2, 20), marbleMat);
    col.position.set(cx, 1.9, cz);
    col.castShadow = true;
    fountainGroup.add(col);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.2, 0.28, 8), marbleMat);
    cap.position.set(cx, 3.45, cz);
    fountainGroup.add(cap);
  });

  // Üst çini friz & kademeli mermer korniş
  const fIznikBand = new THREE.Mesh(new THREE.BoxGeometry(4.02, 0.42, 4.02), iznikMat);
  fIznikBand.position.y = 3.26;
  fountainGroup.add(fIznikBand);

  const fCornice = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 2.95, 0.24, 8), marbleMat);
  fCornice.position.y = 3.6;
  fountainGroup.add(fCornice);

  // Geniş ahşap saçak + 8 dilimli kaburgalı kurşun çatı (örnek görseldeki çeşme çatısı!)
  const fEaves = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.7, 0.24, 8), woodDarkMat);
  fEaves.position.y = 3.78;
  fEaves.castShadow = true;
  fountainGroup.add(fEaves);

  const fRoof = new THREE.Mesh(new THREE.ConeGeometry(4.65, 1.65, 8), leadMat);
  fRoof.position.y = 4.68;
  fRoof.castShadow = true;
  fRoof.receiveShadow = true;
  fountainGroup.add(fRoof);

  // 8 adet 3B kabartma kurşun çatı kaburgası
  for (let r = 0; r < 8; r += 1) {
    const ang = (r / 8) * Math.PI * 2 + Math.PI / 8;
    const ribCurve = new THREE.LineCurve3(
      new THREE.Vector3(0, 5.5, 0),
      new THREE.Vector3(Math.cos(ang) * 4.62, 3.88, Math.sin(ang) * 4.62)
    );
    const rib = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 4, 0.042, 8, false), leadMat);
    fountainGroup.add(rib);
  }
  fountainGroup.add(makeAlem(0, 5.48, 0, 1.1));

  // 4 yüzde oymalı sivri kemer rölyefi, mermer yalak, pirinç musluk ve akan su!
  [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].forEach((ang, idx) => {
    const dirX = Math.cos(ang);
    const dirZ = Math.sin(ang);

    const relief = new THREE.Mesh(new THREE.PlaneGeometry(3.15, 2.75), carvedMarbleMat);
    relief.position.set(dirX * 1.94, 1.72, dirZ * 1.94);
    relief.rotation.y = -ang + Math.PI / 2;
    fountainGroup.add(relief);

    const trough = new THREE.Mesh(
      new RoundedBoxGeometry(1.65, 0.62, 0.85, 4, 0.06),
      marbleMat
    );
    trough.position.set(dirX * 2.38, 0.58, dirZ * 2.38);
    trough.rotation.y = -ang + Math.PI / 2;
    trough.castShadow = true;
    trough.receiveShadow = true;
    fountainGroup.add(trough);

    const pool = new THREE.Mesh(new RoundedBoxGeometry(1.38, 0.08, 0.6, 2, 0.02), waterMat);
    pool.position.set(dirX * 2.38, 0.86, dirZ * 2.38);
    pool.rotation.y = -ang + Math.PI / 2;
    fountainGroup.add(pool);

    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.044, 0.34, 14), bronzeMat);
    spout.position.set(dirX * 2.12, 1.42, dirZ * 2.12);
    spout.rotation.z = -dirX * (Math.PI / 2);
    spout.rotation.x = dirZ * (Math.PI / 2);
    fountainGroup.add(spout);

    const arcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dirX * 2.26, 1.41, dirZ * 2.26),
      new THREE.Vector3(dirX * 2.38, 1.2, dirZ * 2.38),
      new THREE.Vector3(dirX * 2.42, 0.86, dirZ * 2.42),
    ]);
    const stream = new THREE.Mesh(
      new THREE.TubeGeometry(arcCurve, 14, 0.024, 10, false),
      waterMat
    );
    fountainGroup.add(stream);
    animated.waterStreams.push({ mesh: stream, phase: idx * 1.4 });
  });

  // Çeşme basamaklarında toprak testiler ve bakır kovalar (örnek görsel detayı!)
  [
    [-1.4, 0.28, 3.3, 1.05],
    [-1.05, 0.28, 3.45, 0.88],
    [1.65, 0.28, 3.1, 0.96],
    [3.2, 0.28, -1.3, 1.0],
    [-3.15, 0.28, -1.5, 0.9],
  ].forEach(([jx, jy, jz, sc]) => {
    const jug = createClayJug(sc);
    jug.position.set(jx, jy, jz);
    fountainGroup.add(jug);
  });
  [
    [1.2, 0.28, 3.4, 1.0],
    [-2.8, 0.28, 1.8, 0.92],
  ].forEach(([bx, by, bz, sc]) => {
    const bkt = createCopperBucket(sc);
    bkt.position.set(bx, by, bz);
    fountainGroup.add(bkt);
  });

  // Çeşme Yanı Kadim Bronz Sandık (5.8, 2.2) — 3. Zaman Parçası
  const chestGroup = new THREE.Group();
  chestGroup.position.set(
    WORLD_INTERACTABLES.cesme_sandik.x,
    0,
    WORLD_INTERACTABLES.cesme_sandik.z
  );
  chestGroup.rotation.y = -0.6;
  scene.add(chestGroup);

  const chestBody = new THREE.Mesh(
    new RoundedBoxGeometry(1.06, 0.56, 0.68, 4, 0.04),
    bronzeMat
  );
  chestBody.position.y = 0.28;
  chestBody.castShadow = true;
  chestBody.receiveShadow = true;
  chestGroup.add(chestBody);

  [-0.36, 0, 0.36].forEach((bx) => {
    const strap = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.58, 0.71, 2, 0.015), goldMat);
    strap.position.set(bx, 0.28, 0);
    chestGroup.add(strap);
  });

  const chestLock = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.2, 0.06, 2, 0.02), goldMat);
  chestLock.position.set(0, 0.38, 0.36);
  chestGroup.add(chestLock);

  const chestLid = new THREE.Group();
  chestLid.position.set(0, 0.56, -0.34);
  chestGroup.add(chestLid);
  const lidMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 1.05, 24, 1, false, 0, Math.PI),
    bronzeMat
  );
  lidMesh.rotation.z = Math.PI / 2;
  lidMesh.position.set(0, 0, 0.34);
  lidMesh.castShadow = true;
  chestLid.add(lidMesh);
  animated.chestLid = chestLid;

  const chestGlow = new THREE.Mesh(
    new THREE.RingGeometry(0.66, 0.84, 36),
    new THREE.MeshBasicMaterial({
      color: '#e6b84c',
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    })
  );
  chestGlow.rotation.x = -Math.PI / 2;
  chestGlow.position.y = 0.024;
  chestGroup.add(chestGlow);
  addBoxCollider(5.8, 2.2, 1.2, 0.9, 0, 0.9);

  // =========================================================================
  // 3. LALE KÜLLİYESİ CAMİİ, AVLU DUVARI, MİNARE, ŞADIRVAN & KİTABE (-24, -22)
  // =========================================================================
  const mosqueGroup = new THREE.Group();
  mosqueGroup.position.set(-25, 0, -24);
  scene.add(mosqueGroup);

  const mMain = new THREE.Mesh(new RoundedBoxGeometry(14, 7.2, 13, 3, 0.08), stoneBrickMat);
  mMain.position.y = 3.6;
  mMain.castShadow = true;
  mMain.receiveShadow = true;
  mosqueGroup.add(mMain);
  addBoxCollider(-25, -24, 14.2, 13.2, 0, 9);

  // Cami ön ve yan cephelerde gerçek 3B kemerli çift sıra pencereler
  [-4.0, 0, 4.0].forEach((wx) => {
    [2.3, 5.1].forEach((wy) => {
      const winFrame = new THREE.Mesh(new RoundedBoxGeometry(1.25, 1.7, 0.24, 2, 0.04), marbleMat);
      winFrame.position.set(wx, wy, 6.55);
      mosqueGroup.add(winFrame);
      const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.4), windowGlassMat);
      winGlass.position.set(wx, wy, 6.68);
      mosqueGroup.add(winGlass);
    });
  });

  const mCornice = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.36, 13.5), marbleMat);
  mCornice.position.y = 7.25;
  mosqueGroup.add(mCornice);

  // Büyük Kurşun Kubbe + Pencereli Kasnak
  const mDrum = new THREE.Mesh(new THREE.CylinderGeometry(5.35, 5.55, 1.5, 32), stoneBrickMat);
  mDrum.position.y = 7.95;
  mosqueGroup.add(mDrum);

  for (let w = 0; w < 16; w += 1) {
    const a = (w / 16) * Math.PI * 2;
    const win = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.88, 0.16, 2, 0.08), windowGlassMat);
    win.position.set(Math.cos(a) * 5.44, 7.98, Math.sin(a) * 5.44);
    win.rotation.y = -a + Math.PI / 2;
    mosqueGroup.add(win);
  }

  const mDome = new THREE.Mesh(
    new THREE.SphereGeometry(5.38, 44, 28, 0, Math.PI * 2, 0, Math.PI * 0.5),
    leadMat
  );
  mDome.position.y = 8.62;
  mDome.castShadow = true;
  mosqueGroup.add(mDome);
  mosqueGroup.add(makeAlem(0, 13.98, 0, 1.6));

  // Son Cemaat Yeri (Mermer sütunlu & başlıklı revak + 3 küçük kubbe)
  [-4.5, -1.5, 1.5, 4.5].forEach((cx) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.36, 0.72), marbleMat);
    base.position.set(cx, 0.18, 8.2);
    mosqueGroup.add(base);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.1, 24), marbleMat);
    col.position.set(cx, 2.25, 8.2);
    col.castShadow = true;
    mosqueGroup.add(col);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.25, 0.35, 8), marbleMat);
    cap.position.set(cx, 4.32, 8.2);
    mosqueGroup.add(cap);
  });
  const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.45, 3.6), marbleMat);
  porticoRoof.position.set(0, 4.55, 7.8);
  porticoRoof.castShadow = true;
  mosqueGroup.add(porticoRoof);
  [-3.2, 0, 3.2].forEach((dx) => {
    const miniDome = new THREE.Mesh(
      new THREE.SphereGeometry(1.38, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.5),
      leadMat
    );
    miniDome.position.set(dx, 4.76, 7.8);
    miniDome.castShadow = true;
    mosqueGroup.add(miniDome);
    mosqueGroup.add(makeAlem(dx, 6.12, 7.8, 0.55));
  });

  // Zarif İnce Osmanlı Minaresi
  const minX = 8.2;
  const minZ = 4.6;
  const minBase = new THREE.Mesh(new THREE.BoxGeometry(2.3, 4.8, 2.3), stoneBrickMat);
  minBase.position.set(minX, 2.4, minZ);
  minBase.castShadow = true;
  mosqueGroup.add(minBase);
  addBoxCollider(-25 + minX, -24 + minZ, 2.5, 2.5, 0, 10);

  const minTrans = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.48, 1.3, 8), marbleMat);
  minTrans.position.set(minX, 5.4, minZ);
  mosqueGroup.add(minTrans);

  const minShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.92, 11.2, 28), marbleMat);
  minShaft.position.set(minX, 10.6, minZ);
  minShaft.castShadow = true;
  mosqueGroup.add(minShaft);

  const serefe = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 0.84, 0.85, 24), marbleMat);
  serefe.position.set(minX, 15.65, minZ);
  mosqueGroup.add(serefe);

  const serefeRail = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.08, 10, 28), marbleMat);
  serefeRail.rotation.x = Math.PI / 2;
  serefeRail.position.set(minX, 16.12, minZ);
  mosqueGroup.add(serefeRail);

  const minUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 3.2, 24), marbleMat);
  minUpper.position.set(minX, 17.55, minZ);
  mosqueGroup.add(minUpper);

  const kulah = new THREE.Mesh(new THREE.ConeGeometry(0.68, 4.0, 24), leadMat);
  kulah.position.set(minX, 21.15, minZ);
  mosqueGroup.add(kulah);
  mosqueGroup.add(makeAlem(minX, 23.08, minZ, 1.1));

  // Cami Avlu Taş Duvarı & Ferforje Hacet Pencereleri (örnek görsel detayı!)
  const makeCourtyardWallSegment = (wx, wz, len, rotY = 0) => {
    const cg = new THREE.Group();
    cg.position.set(wx, 0, wz);
    cg.rotation.y = rotY;
    const wMesh = new THREE.Mesh(new THREE.BoxGeometry(len, 1.9, 0.52), stoneBrickMat);
    wMesh.position.y = 0.95;
    wMesh.castShadow = true;
    wMesh.receiveShadow = true;
    cg.add(wMesh);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(len + 0.14, 0.14, 0.64), marbleMat);
    cap.position.y = 1.96;
    cg.add(cap);
    scene.add(cg);
    const cw = Math.abs(Math.cos(rotY)) > 0.5 ? len : 0.6;
    const cd = Math.abs(Math.cos(rotY)) > 0.5 ? 0.6 : len;
    addBoxCollider(wx, wz, cw, cd, 0, 2.1);
  };
  makeCourtyardWallSegment(-28.5, -10.8, 7.5, 0);
  makeCourtyardWallSegment(-12.5, -24.5, 7.5, Math.PI / 2);

  // Avlu Şadırvanı (-17, -14)
  const sadirvan = new THREE.Group();
  sadirvan.position.set(-17, 0, -14);
  scene.add(sadirvan);
  const sBasin = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.88, 0.92, 8), marbleMat);
  sBasin.position.y = 0.46;
  sBasin.castShadow = true;
  sBasin.receiveShadow = true;
  sadirvan.add(sBasin);
  const sWater = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.06, 16), waterMat);
  sWater.position.y = 0.9;
  sadirvan.add(sWater);
  const sCone = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.38, 8), leadMat);
  sCone.position.y = 3.56;
  sCone.castShadow = true;
  sadirvan.add(sCone);
  sadirvan.add(makeAlem(0, 4.24, 0, 0.65));
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 2.35, 16), marbleMat);
    p.position.set(Math.cos(a) * 1.62, 1.88, Math.sin(a) * 1.62);
    p.castShadow = true;
    sadirvan.add(p);
  }
  addBoxCollider(-17, -14, 3.4, 3.4, 0, 4);

  // Yüksek Cami Kitabesi (-17.5, -18.5)
  const kitabeGroup = new THREE.Group();
  kitabeGroup.position.set(
    WORLD_INTERACTABLES.cami_kitabe.x,
    0,
    WORLD_INTERACTABLES.cami_kitabe.z
  );
  scene.add(kitabeGroup);

  const kitabePillar = new THREE.Mesh(
    new RoundedBoxGeometry(1.34, 2.75, 0.56, 4, 0.05),
    marbleMat
  );
  kitabePillar.position.y = 1.375;
  kitabePillar.castShadow = true;
  kitabeGroup.add(kitabePillar);

  const kitabeCap = new THREE.Mesh(new RoundedBoxGeometry(1.52, 0.18, 0.72, 3, 0.04), marbleMat);
  kitabeCap.position.y = 2.78;
  kitabeGroup.add(kitabeCap);

  const kitabeTex = createSignTexture('1724 • LALE DEVRİ', 'SULTAN III. AHMED', '#212b38', '#d4a650');
  const kitabePlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(1.16, 0.54),
    new THREE.MeshStandardMaterial({ map: kitabeTex, roughness: 0.42 })
  );
  kitabePlaque.position.set(0, 2.1, 0.295);
  kitabeGroup.add(kitabePlaque);
  addBoxCollider(-17.5, -18.5, 1.4, 0.7, 0, 2.8);

  // =========================================================================
  // 4. KADİM TÜRBE & ZEYNEP'İN ALÇAK TAŞ KEMERİ (24, -22)
  // =========================================================================
  const turbeGroup = new THREE.Group();
  turbeGroup.position.set(24, 0, -22);
  scene.add(turbeGroup);

  const turbeBody = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.6, 4.8, 8), stoneBrickMat);
  turbeBody.position.y = 2.4;
  turbeBody.castShadow = true;
  turbeBody.receiveShadow = true;
  turbeGroup.add(turbeBody);
  addBoxCollider(24, -22, 8.4, 8.4, 0, 6);

  const turbeFrieze = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 0.62, 8), iznikMat);
  turbeFrieze.position.y = 4.58;
  turbeGroup.add(turbeFrieze);

  const turbeDome = new THREE.Mesh(
    new THREE.SphereGeometry(4.32, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.52),
    leadMat
  );
  turbeDome.position.y = 4.86;
  turbeDome.castShadow = true;
  turbeGroup.add(turbeDome);
  turbeGroup.add(makeAlem(0, 9.15, 0, 1.2));

  const makeWall = (cx, cz, w, d, h, minY = 0, tag = '') => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stoneBrickMat);
    mesh.position.set(cx, minY + h / 2, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    addBoxCollider(cx, cz, w, d, minY, minY + h, { tag });
  };

  makeWall(34.5, -15.5, 0.8, 6.8, 2.7);
  makeWall(30.5, -18.8, 8.8, 0.8, 2.7);
  makeWall(30.5, -12.2, 8.8, 0.8, 2.7);
  makeWall(26.5, -17.55, 0.9, 1.9, 2.7);
  makeWall(26.5, -13.45, 0.9, 1.9, 2.7);
  makeWall(26.5, -15.5, 0.95, 2.25, 1.75, 0.95, 'low_arch');

  const archFrameTop = new THREE.Mesh(new RoundedBoxGeometry(1.06, 0.16, 2.4, 3, 0.03), marbleMat);
  archFrameTop.position.set(26.5, 0.98, -15.5);
  scene.add(archFrameTop);

  const archSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 0.56),
    new THREE.MeshStandardMaterial({
      map: createSignTexture('ALÇAK KEMER', 'Yalnızca Eğilerek (C)', '#2e1d44', '#d8b4fe'),
    })
  );
  archSign.position.set(25.98, 1.95, -15.5);
  archSign.rotation.y = -Math.PI / 2;
  scene.add(archSign);

  const archGlowLight = new THREE.PointLight('#c084fc', 1.4, 7);
  archGlowLight.position.set(25.4, 0.72, -15.5);
  scene.add(archGlowLight);
  animated.lanternLights.push({ light: archGlowLight, base: 1.4, phase: 2.1 });

  // 1. Zaman Parçası: ALTIN USTURLAB ÇARKI (31.4, -15.5)
  const relic1Pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.65, 16), marbleMat);
  relic1Pedestal.position.set(31.4, 0.325, -15.5);
  relic1Pedestal.castShadow = true;
  scene.add(relic1Pedestal);

  const usturlabMesh = new THREE.Group();
  usturlabMesh.position.set(31.4, 1.05, -15.5);
  const relicGlowMat = new THREE.MeshStandardMaterial({
    color: '#eab308',
    emissive: '#b45309',
    emissiveIntensity: 0.45,
    metalness: 0.88,
    roughness: 0.22,
  });
  const gearOuter = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 16, 36), relicGlowMat);
  const gearInner = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 14, 28), relicGlowMat);
  const gearCross1 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.04, 0.04), relicGlowMat);
  const gearCross2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.54, 0.04), relicGlowMat);
  usturlabMesh.add(gearOuter, gearInner, gearCross1, gearCross2);
  const r1Light = new THREE.PointLight('#f59e0b', 1.8, 7);
  usturlabMesh.add(r1Light);
  scene.add(usturlabMesh);
  animated.floatingRelics.usturlab_pedestal = usturlabMesh;

  // =========================================================================
  // 5. GERÇEK 3B CUMBALI OSMANLI KONAKLARI & ARASTA ÇARŞISI (ÖRNEK GÖRSEL TARZI!)
  // =========================================================================
  const buildShop = (x, z, w, d, h, timberColor, signTitle, signSub) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    scene.add(g);

    const timberPBR = createOttomanTimberPlankPBR(timberColor, 1, 1);
    const timberMat = new THREE.MeshStandardMaterial({
      map: timberPBR.map,
      bumpMap: timberPBR.bumpMap,
      bumpScale: 0.035,
      roughnessMap: timberPBR.roughnessMap,
      roughness: 0.88,
    });

    // Zemin kat taş & ahşap dükkan cephesi
    const groundBody = new THREE.Mesh(new THREE.BoxGeometry(w, 2.8, d), stoneBrickMat);
    groundBody.position.y = 1.4;
    groundBody.castShadow = true;
    groundBody.receiveShadow = true;
    g.add(groundBody);

    // Çıkmalı ahşap üst kat (Cumba!)
    const upperBody = new THREE.Mesh(new THREE.BoxGeometry(w + 0.75, h - 2.6, d + 0.4), timberMat);
    upperBody.position.set(0.25, 2.8 + (h - 2.6) / 2, 0);
    upperBody.castShadow = true;
    upperBody.receiveShadow = true;
    g.add(upperBody);

    // Üst katta gerçek 3B çıkıntılı Osmanlı pencereleri
    [-d * 0.28, 0, d * 0.28].forEach((wz) => {
      const win = create3DOttomanWindow(0.92, 1.42);
      win.position.set(w / 2 + 0.63, 2.8 + (h - 2.6) * 0.52, wz);
      win.rotation.y = Math.PI / 2;
      g.add(win);
    });

    // Eliböğründe ahşap cumba destekleri
    [-d * 0.36, 0, d * 0.36].forEach((bz) => {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, 0.16), woodDarkMat);
      brace.position.set(w / 2 + 0.22, 2.55, bz);
      brace.rotation.z = -0.62;
      g.add(brace);
    });

    // Geniş ahşap saçak & kiremit kırma çatı
    const eave = new THREE.Mesh(new THREE.BoxGeometry(w + 1.5, 0.16, d + 1.2), woodDarkMat);
    eave.position.set(0.25, h + 0.25, 0);
    g.add(eave);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.82, 2.1, 4), roofMat);
    roof.position.set(0.25, h + 1.32, 0);
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    g.add(roof);

    addBoxCollider(x, z, w + 0.2, d + 0.2, 0, h + 1);

    // Doğal keten güneşlik tente + ahşap direkler (örnek görseldeki krem keten tenteler!)
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.08, d - 0.3),
      new THREE.MeshStandardMaterial({ map: linenAwningTex, roughness: 0.92 })
    );
    awning.position.set(w / 2 + 1.25, 2.75, 0);
    awning.rotation.z = -0.24;
    awning.castShadow = true;
    g.add(awning);

    [-d / 2 + 0.4, d / 2 - 0.4].forEach((pz) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 2.5, 12), woodDarkMat);
      p.position.set(w / 2 + 2.45, 1.25, pz);
      p.castShadow = true;
      g.add(p);
    });

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 0.88),
      new THREE.MeshStandardMaterial({
        map: createSignTexture(signTitle, signSub, '#2b1e14', '#c89b4b'),
        roughness: 0.45,
      })
    );
    sign.position.set(w / 2 + 0.66, 3.05, 0);
    sign.rotation.y = Math.PI / 2;
    g.add(sign);

    const counter = new THREE.Mesh(
      new RoundedBoxGeometry(1.15, 0.82, d - 1.5, 3, 0.04),
      woodWarmMat
    );
    counter.position.set(w / 2 + 0.75, 0.41, 0);
    counter.castShadow = true;
    counter.receiveShadow = true;
    g.add(counter);
    addBoxCollider(x + w / 2 + 0.7, z, 1.1, d - 1.6, 0, 0.9);

    return g;
  };

  // Aktar Şifa Hatun Dükkanı (-29, 3) + Baharat Çuvalları & Hasır Sepetler!
  const aktarShop = buildShop(-29, 3, 6.2, 8.2, 5.6, '#654c36', 'AKTAR ŞİFA HATUN', 'Baharat • Gül • Şifa');
  const spiceColors = ['#c98b1e', '#a82c24', '#c25920', '#6d822a', '#7c3a6e'];
  spiceColors.forEach((col, i) => {
    const bowl = createWickerBasket(col);
    bowl.position.set(3.85, 0.82, -2.2 + i * 1.1);
    bowl.scale.setScalar(0.85);
    aktarShop.add(bowl);
  });
  // Dükkan önünde çuvallar
  [
    [4.65, 0, -3.1, '#c98b1e'],
    [4.7, 0, -2.5, '#9f3224'],
    [4.65, 0, 2.8, '#6d822a'],
  ].forEach(([sx, sy, sz, col]) => {
    const sack = createBurlapSack(col);
    sack.position.set(sx, sy, sz);
    aktarShop.add(sack);
  });

  // Sahaf Nuri Efendi & Muvakkithane (-29, 14)
  const sahafShop = buildShop(-29, 14, 6.2, 8.4, 5.8, '#534133', 'SAHAF NURİ EFENDİ', 'Yazmalar • Muvakkithane');
  for (let b = 0; b < 5; b += 1) {
    const book = new THREE.Mesh(
      new RoundedBoxGeometry(0.42, 0.12, 0.3, 2, 0.02),
      new THREE.MeshStandardMaterial({ color: b % 2 === 0 ? '#6e2222' : '#263859', roughness: 0.78 })
    );
    book.position.set(3.85, 0.88 + b * 0.125, -1.5);
    book.rotation.y = b * 0.16;
    sahafShop.add(book);
  }
  const brassAstrolabeDecor = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.036, 14, 28), goldMat);
  brassAstrolabeDecor.position.set(3.85, 1.24, 1.4);
  sahafShop.add(brassAstrolabeDecor);

  // Kumaş & Oya Tezgahı (Emine Teyze, -17.8, 15.2)
  const oyaStall = new THREE.Group();
  oyaStall.position.set(-17.8, 0, 15.2);
  scene.add(oyaStall);
  const oyaTable = new THREE.Mesh(new RoundedBoxGeometry(2.85, 0.84, 1.55, 3, 0.04), woodWarmMat);
  oyaTable.position.y = 0.42;
  oyaTable.castShadow = true;
  oyaTable.receiveShadow = true;
  oyaStall.add(oyaTable);
  addBoxCollider(-17.8, 15.2, 2.9, 1.6, 0, 1.0);

  const carpetDisplay = new THREE.Mesh(
    new THREE.PlaneGeometry(2.45, 1.42),
    new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.92, side: THREE.DoubleSide })
  );
  carpetDisplay.position.set(0, 0.86, 0);
  carpetDisplay.rotation.x = -Math.PI / 2;
  oyaStall.add(carpetDisplay);

  [
    [-1.25, -0.65],
    [1.25, -0.65],
    [-1.25, 0.65],
    [1.25, 0.65],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 2.5, 12), woodDarkMat);
    post.position.set(px, 1.25, pz);
    post.castShadow = true;
    oyaStall.add(post);
  });
  const oyaCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(3.25, 0.1, 2.05),
    new THREE.MeshStandardMaterial({
      map: createStripedAwningTexture('#8f3440', '#e8dcc8'),
      roughness: 0.9,
    })
  );
  oyaCanopy.position.y = 2.52;
  oyaCanopy.castShadow = true;
  oyaStall.add(oyaCanopy);

  // =========================================================================
  // 6. CUMBALI OSMANLI KONAKLARI, KAHVEHANE & YASİR'İN TIRMANMA SUNDURMASI
  // =========================================================================
  const buildCumbaliKonak = (x, z, w, d, timberColor, hasAwning = true, rotY = 0) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(g);

    const groundFloor = new THREE.Mesh(new THREE.BoxGeometry(w, 3.0, d), stoneBrickMat);
    groundFloor.position.y = 1.5;
    groundFloor.castShadow = true;
    groundFloor.receiveShadow = true;
    g.add(groundFloor);

    const upperPBR = createOttomanTimberPlankPBR(timberColor, 1, 1);
    const upperFloor = new THREE.Mesh(
      new THREE.BoxGeometry(w + 1.15, 3.55, d + 0.65),
      new THREE.MeshStandardMaterial({
        map: upperPBR.map,
        bumpMap: upperPBR.bumpMap,
        bumpScale: 0.036,
        roughnessMap: upperPBR.roughnessMap,
        roughness: 0.86,
      })
    );
    upperFloor.position.y = 4.78;
    upperFloor.castShadow = true;
    upperFloor.receiveShadow = true;
    g.add(upperFloor);

    // Ön (batı) cephede gerçek 3B Osmanlı kafesli pencereleri!
    [-d * 0.3, 0, d * 0.3].forEach((wz) => {
      const win = create3DOttomanWindow(0.95, 1.55);
      win.position.set(-(w + 1.15) / 2 - 0.01, 4.85, wz);
      win.rotation.y = -Math.PI / 2;
      g.add(win);
    });

    const beltMolding = new THREE.Mesh(
      new THREE.BoxGeometry(w + 1.3, 0.16, d + 0.8),
      woodDarkMat
    );
    beltMolding.position.y = 3.02;
    g.add(beltMolding);

    [-d * 0.34, 0, d * 0.34].forEach((bz) => {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.2, 0.18), woodDarkMat);
      brace.position.set(-w / 2 - 0.24, 2.74, bz);
      brace.rotation.z = 0.62;
      g.add(brace);
    });

    // Geniş saçak & kiremit çatı
    const roofEave = new THREE.Mesh(new THREE.BoxGeometry(w + 2.0, 0.18, d + 1.5), woodDarkMat);
    roofEave.position.y = 6.56;
    g.add(roofEave);

    const kRoof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.86, 2.4, 4), roofMat);
    kRoof.position.y = 7.8;
    kRoof.rotation.y = Math.PI / 4;
    kRoof.castShadow = true;
    g.add(kRoof);

    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.45, 0.68), stoneBrickMat);
    chimney.position.set(1.2, 8.25, 0.8);
    g.add(chimney);

    const colW = Math.abs(Math.cos(rotY)) > 0.5 ? w + 0.4 : d + 0.4;
    const colD = Math.abs(Math.cos(rotY)) > 0.5 ? d + 0.4 : w + 0.4;
    addBoxCollider(x, z, colW, colD, 0, 8.5);

    if (hasAwning) {
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(2.7, 0.08, d - 0.6),
        new THREE.MeshStandardMaterial({ map: linenAwningTex, roughness: 0.92 })
      );
      awning.position.set(-w / 2 - 1.2, 2.72, 0);
      awning.rotation.z = 0.22;
      awning.castShadow = true;
      g.add(awning);
    }
    return g;
  };

  // Meydan Kahvehanesi Konağı (28, 2)
  const kahveKonak = buildCumbaliKonak(28, 2, 7.2, 9.6, '#5c4430', true, 0);
  const kahveSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.5, 0.9),
    new THREE.MeshStandardMaterial({
      map: createSignTexture('MEYDAN KAHVEHANESİ', '1724 • Kahve & Sohbet', '#2b180c', '#c89b4b'),
      roughness: 0.45,
    })
  );
  kahveSign.position.set(-4.2, 3.25, 0);
  kahveSign.rotation.y = -Math.PI / 2;
  kahveKonak.add(kahveSign);

  // Kahvehane alçak ahşap masaları, hasır tabureleri ve bakır tepsileri
  [
    [20.2, 0.8],
    [20.5, 3.8],
    [17.8, 2.4],
  ].forEach(([tx, tz]) => {
    const tblTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.54, 0.07, 22), woodWarmMat);
    tblTop.position.set(tx, 0.62, tz);
    tblTop.castShadow = true;
    tblTop.receiveShadow = true;
    scene.add(tblTop);
    const tblLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 0.6, 14), woodDarkMat);
    tblLeg.position.set(tx, 0.3, tz);
    tblLeg.castShadow = true;
    scene.add(tblLeg);
    addBoxCollider(tx, tz, 1.0, 1.0, 0, 0.7, { walkableTop: true });

    // 2 alçak kahvehane taburesi
    [-0.82, 0.82].forEach((ox) => {
      const stool = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.36, 0.38, 2, 0.03), woodDarkMat);
      stool.position.set(tx + ox, 0.18, tz + 0.12);
      stool.castShadow = true;
      scene.add(stool);
    });

    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.025, 20), copperMat);
    tray.position.set(tx, 0.67, tz);
    scene.add(tray);
  });

  // Konak #2 + Tırmanma Sandıkları & Sundurma
  buildCumbaliKonak(29.2, 16.5, 7.4, 9.6, '#6e4736', false, 0);

  const crate1 = new THREE.Mesh(new RoundedBoxGeometry(1.6, 0.78, 1.6, 2, 0.03), crateMat);
  crate1.position.set(21.8, 0.39, 12.2);
  crate1.castShadow = true;
  crate1.receiveShadow = true;
  scene.add(crate1);
  addBoxCollider(21.8, 12.2, 1.6, 1.6, 0, 0.78, { walkableTop: true, tag: 'crate' });

  const crate2 = new THREE.Mesh(new RoundedBoxGeometry(1.65, 1.48, 1.65, 2, 0.03), crateMat);
  crate2.position.set(22.2, 0.74, 14.1);
  crate2.castShadow = true;
  crate2.receiveShadow = true;
  scene.add(crate2);
  addBoxCollider(22.2, 14.1, 1.65, 1.65, 0, 1.48, { walkableTop: true, tag: 'crate' });

  const awningDeck = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.24, 3.8, 2, 0.03), woodWarmMat);
  awningDeck.position.set(23.6, 2.03, 16.8);
  awningDeck.castShadow = true;
  awningDeck.receiveShadow = true;
  scene.add(awningDeck);
  addBoxCollider(23.6, 16.8, 3.4, 3.8, 1.9, 2.15, { walkableTop: true, tag: 'awning' });

  [
    [22.1, 15.1],
    [22.1, 18.5],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.125, 2.0, 14), woodDarkMat);
    post.position.set(px, 1.0, pz);
    post.castShadow = true;
    scene.add(post);
  });

  // Sundurma üzerindeki BAKIR DÜRBÜN (23.8, 2.35, 17.5)
  const spyglassGroup = new THREE.Group();
  spyglassGroup.position.set(
    WORLD_INTERACTABLES.durbun_shelf.x,
    2.55,
    WORLD_INTERACTABLES.durbun_shelf.z
  );
  const sgTube1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.088, 0.54, 24), relicGlowMat);
  sgTube1.rotation.z = Math.PI / 2.6;
  const sgLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.06, 24),
    new THREE.MeshPhysicalMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.65,
      roughness: 0.1,
      clearcoat: 1,
    })
  );
  sgLens.position.set(0.24, 0.08, 0);
  sgLens.rotation.z = Math.PI / 2.6;
  const sgLight = new THREE.PointLight('#f59e0b', 1.8, 6);
  spyglassGroup.add(sgTube1, sgLens, sgLight);
  scene.add(spyglassGroup);
  animated.floatingRelics.durbun_shelf = spyglassGroup;

  buildCumbaliKonak(-29, 26, 7.0, 8.8, '#5a6354', true, Math.PI);
  buildCumbaliKonak(28, 28, 7.2, 8.6, '#565d69', true, 0);
  buildCumbaliKonak(0, -31, 9.6, 6.8, '#664e39', true, Math.PI / 2);

  // =========================================================================
  // 7. KESTANECİ İDRİS'İN SEYYAR KESTANE ARABASI (-8.6, 13.8)
  // =========================================================================
  const cartGroup = new THREE.Group();
  cartGroup.position.set(-8.6, 0, 13.8);
  cartGroup.rotation.y = 0.55;
  scene.add(cartGroup);

  const cartBody = new THREE.Mesh(new RoundedBoxGeometry(1.78, 0.92, 1.06, 3, 0.04), woodWarmMat);
  cartBody.position.y = 0.82;
  cartBody.castShadow = true;
  cartBody.receiveShadow = true;
  cartGroup.add(cartBody);

  [-0.56, 0.56].forEach((wz) => {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.055, 12, 24), woodDarkMat);
    wheel.position.set(0, 0.42, wz);
    wheel.castShadow = true;
    cartGroup.add(wheel);
    for (let sp = 0; sp < 4; sp += 1) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.72, 8), woodDarkMat);
      spoke.position.set(0, 0.42, wz);
      spoke.rotation.z = (sp * Math.PI) / 4;
      cartGroup.add(spoke);
    }
  });

  const embers = new THREE.Mesh(
    new RoundedBoxGeometry(0.95, 0.14, 0.72, 2, 0.03),
    new THREE.MeshStandardMaterial({
      color: '#c2410c',
      emissive: '#ea580c',
      emissiveIntensity: 1.4,
    })
  );
  embers.position.set(-0.2, 1.32, 0);
  cartGroup.add(embers);

  const emberLight = new THREE.PointLight('#ff7a33', 1.8, 8);
  emberLight.position.set(-0.2, 1.65, 0);
  cartGroup.add(emberLight);
  animated.lanternLights.push({ light: emberLight, base: 1.8, phase: 0.7 });

  const chestnutMat = new THREE.MeshStandardMaterial({ color: '#3b1908', roughness: 0.42 });
  for (let k = 0; k < 10; k += 1) {
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), chestnutMat);
    nut.scale.set(1.1, 0.8, 1);
    nut.position.set(-0.45 + (k % 5) * 0.14, 1.4, -0.18 + Math.floor(k / 5) * 0.25);
    cartGroup.add(nut);
  }

  [
    [-0.8, -0.46],
    [0.8, -0.46],
    [-0.8, 0.46],
    [0.8, 0.46],
  ].forEach(([px, pz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.28, 10), bronzeMat);
    pole.position.set(px, 1.86, pz);
    cartGroup.add(pole);
  });
  const cartRoof = new THREE.Mesh(
    new THREE.ConeGeometry(1.4, 0.56, 4),
    new THREE.MeshStandardMaterial({
      map: createStripedAwningTexture('#8f2622', '#e8dcc8'),
      roughness: 0.88,
    })
  );
  cartRoof.position.y = 2.68;
  cartRoof.rotation.y = Math.PI / 4;
  cartRoof.castShadow = true;
  cartGroup.add(cartRoof);

  const smokeMat = new THREE.MeshBasicMaterial({
    color: '#e8e2d8',
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });
  for (let s = 0; s < 6; s += 1) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), smokeMat.clone());
    puff.position.set(-0.2, 1.5 + s * 0.35, 0);
    cartGroup.add(puff);
    animated.smokePuffs.push({ mesh: puff, offset: s * 0.45 });
  }
  addBoxCollider(-8.6, 13.8, 2.0, 1.5, 0, 1.6);

  // =========================================================================
  // 8. GİZLİ ZAMAN GEÇİDİ — KADİM KEMER VE PORTAL (0, 34)
  // =========================================================================
  const portalGroup = new THREE.Group();
  portalGroup.position.set(0, 0, 34);
  scene.add(portalGroup);
  animated.portalGroup = portalGroup;

  const pFloor = new THREE.Mesh(new THREE.CylinderGeometry(4.65, 5.05, 0.32, 36), marbleMat);
  pFloor.position.y = 0.16;
  pFloor.receiveShadow = true;
  pFloor.castShadow = true;
  portalGroup.add(pFloor);
  addBoxCollider(0, 34, 8.8, 8.8, 0, 0.32, { walkableTop: true });

  [-2.4, 2.4].forEach((px) => {
    const base = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.55, 1.48, 3, 0.05), marbleMat);
    base.position.set(px, 0.48, 0);
    portalGroup.add(base);
    const pillar = new THREE.Mesh(
      new RoundedBoxGeometry(1.16, 5.0, 1.24, 3, 0.06),
      stoneBrickMat
    );
    pillar.position.set(px, 2.85, 0);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    portalGroup.add(pillar);
    addBoxCollider(px, 34, 1.2, 1.3, 0, 5.5);
  });

  const archRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.4, 0.46, 20, 48, Math.PI),
    stoneBrickMat
  );
  archRing.position.set(0, 4.9, 0);
  archRing.castShadow = true;
  portalGroup.add(archRing);

  const keystone = new THREE.Mesh(new RoundedBoxGeometry(0.66, 0.92, 1.06, 3, 0.06), marbleMat);
  keystone.position.set(0, 7.32, 0);
  portalGroup.add(keystone);

  [
    [-2.4, 2.3, 0.68],
    [0, 7.25, 0.58],
    [2.4, 2.3, 0.68],
  ].forEach(([sx, sy, sz]) => {
    const sockMat = new THREE.MeshStandardMaterial({
      color: '#334155',
      emissive: '#0284c7',
      emissiveIntensity: 0.35,
      metalness: 0.72,
      roughness: 0.25,
    });
    const sock = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 1), sockMat);
    sock.position.set(sx, sy, sz);
    portalGroup.add(sock);
    animated.portalSockets.push(sock);
  });

  const vortexGroup = new THREE.Group();
  vortexGroup.position.set(0, 3.0, 0);
  portalGroup.add(vortexGroup);

  const vortexDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.15, 48),
    new THREE.MeshBasicMaterial({
      color: '#2dd4bf',
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
    })
  );
  const vortexRing1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.88, 0.075, 16, 48),
    new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.9,
      transparent: true,
      opacity: 0.52,
    })
  );
  const vortexRing2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.28, 0.055, 16, 44),
    new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#d97706',
      emissiveIntensity: 0.9,
      transparent: true,
      opacity: 0.6,
    })
  );
  vortexGroup.add(vortexDisc, vortexRing1, vortexRing2);
  animated.portalVortex = { group: vortexGroup, disc: vortexDisc, ring1: vortexRing1, ring2: vortexRing2 };

  const portalLight = new THREE.PointLight('#2dd4bf', 1.8, 12);
  portalLight.position.set(0, 3.0, 1.2);
  portalGroup.add(portalLight);
  animated.portalLight = portalLight;

  // =========================================================================
  // 9. GÖRKEMLİ ULU ÇINAR (BOTANİK YAPRAKLI GERÇEK DALLAR!), SELVİLER, LALELER, GÜVERCİNLER
  // =========================================================================
  const cinar = new THREE.Group();
  cinar.position.set(-9.5, 0, -7.5);
  scene.add(cinar);

  // Kalın boğumlu alacalı çınar gövdesi
  const trunkPts = [
    new THREE.Vector2(1.18, 0),
    new THREE.Vector2(0.9, 0.65),
    new THREE.Vector2(0.76, 2.2),
    new THREE.Vector2(0.68, 3.8),
    new THREE.Vector2(0.56, 4.9),
  ];
  const trunk = new THREE.Mesh(new THREE.LatheGeometry(trunkPts, 20), planeBarkMat);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  cinar.add(trunk);
  addBoxCollider(-9.5, -7.5, 1.5, 1.5, 0, 4.5);

  // Genişçe yayılan 6 kavisli ana dal + ikincil dallar (TubeGeometry!)
  const branchTips = [];
  const mainBranches = [
    [new THREE.Vector3(0, 4.1, 0), new THREE.Vector3(-1.8, 5.8, 1.2), new THREE.Vector3(-3.8, 7.2, 2.4)],
    [new THREE.Vector3(0, 4.3, 0), new THREE.Vector3(2.1, 6.2, -1.0), new THREE.Vector3(4.2, 7.8, -1.8)],
    [new THREE.Vector3(0, 4.4, 0), new THREE.Vector3(1.2, 6.6, 2.0), new THREE.Vector3(2.8, 8.2, 3.4)],
    [new THREE.Vector3(0, 4.2, 0), new THREE.Vector3(-1.9, 6.0, -1.8), new THREE.Vector3(-3.5, 7.6, -3.1)],
    [new THREE.Vector3(0, 4.6, 0), new THREE.Vector3(0.3, 7.2, 0.2), new THREE.Vector3(0.7, 9.2, -0.4)],
    [new THREE.Vector3(0, 4.0, 0), new THREE.Vector3(-0.6, 5.6, 2.6), new THREE.Vector3(-1.4, 6.9, 4.2)],
  ];
  mainBranches.forEach((pts) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const bMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.24, 10, false), planeBarkMat);
    bMesh.castShadow = true;
    cinar.add(bMesh);
    branchTips.push(pts[1], pts[2]);
  });

  // Gerçekçi güneş süzen Alpha-Cutout Çınar Yaprak Kümesi Kartları!
  const leafCardGeo = new THREE.PlaneGeometry(2.35, 2.35);
  const leafCardMat1 = new THREE.MeshStandardMaterial({
    map: planeLeafTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.82,
    color: '#e8e8c8',
  });
  const leafCardMat2 = new THREE.MeshStandardMaterial({
    map: planeLeafTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.85,
    color: '#c7d2a4',
  });

  let leafSeed = 1724;
  const lRand = () => {
    leafSeed = (leafSeed * 16807) % 2147483647;
    return (leafSeed - 1) / 2147483646;
  };
  branchTips.forEach((tip, tIdx) => {
    for (let c = 0; c < 14; c += 1) {
      const ang = lRand() * Math.PI * 2;
      const dist = 0.35 + lRand() * 2.15;
      const card = new THREE.Mesh(leafCardGeo, (c + tIdx) % 2 === 0 ? leafCardMat1 : leafCardMat2);
      card.position.set(
        tip.x + Math.cos(ang) * dist,
        tip.y + (lRand() - 0.35) * 1.9,
        tip.z + Math.sin(ang) * dist
      );
      card.rotation.set(
        (lRand() - 0.5) * 1.4,
        lRand() * Math.PI * 2,
        (lRand() - 0.5) * 1.1
      );
      const sc = 0.72 + lRand() * 0.55;
      card.scale.setScalar(sc);
      card.castShadow = true;
      card.receiveShadow = true;
      cinar.add(card);
    }
  });

  // Çınar altı ahşap sedir bankı
  const bench = new THREE.Mesh(new RoundedBoxGeometry(2.42, 0.45, 0.74, 3, 0.04), woodWarmMat);
  bench.position.set(-7.6, 0.225, -5.8);
  bench.rotation.y = -0.65;
  bench.castShadow = true;
  bench.receiveShadow = true;
  scene.add(bench);
  addBoxCollider(-7.6, -5.8, 1.9, 1.2, 0, 0.5, { walkableTop: true });

  // Organik kavisli İstanbul Selvi Ağaçları
  const cypressMat = new THREE.MeshStandardMaterial({ color: '#244530', roughness: 0.9 });
  const cypressCrownPts = [
    new THREE.Vector2(0.05, 0.0),
    new THREE.Vector2(0.55, 0.35),
    new THREE.Vector2(0.92, 1.25),
    new THREE.Vector2(0.84, 2.6),
    new THREE.Vector2(0.72, 3.9),
    new THREE.Vector2(0.5, 5.2),
    new THREE.Vector2(0.26, 6.4),
    new THREE.Vector2(0.02, 7.2),
  ];
  const cypressCrownGeo = new THREE.LatheGeometry(cypressCrownPts, 18);
  [
    [17, -26],
    [31, -26],
    [18, -15],
    [-12, -28],
    [-33, -15],
    [-7.5, 32],
    [-5.5, 35.5],
    [7.5, 32],
    [5.5, 35.5],
    [-14, 34],
    [14, 34],
  ].forEach(([cx, cz], idx) => {
    const hScale = 0.88 + (idx % 3) * 0.18;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.45, 12), barkMat);
    tr.position.set(cx, 0.72, cz);
    tr.castShadow = true;
    scene.add(tr);

    const crown = new THREE.Mesh(cypressCrownGeo, cypressMat);
    crown.position.set(cx, 1.15, cz);
    crown.scale.set(0.95, hScale, 0.95);
    crown.castShadow = true;
    crown.receiveShadow = true;
    scene.add(crown);
    addBoxCollider(cx, cz, 1.1, 1.1, 0, 4);
  });

  // Lale Devri Çiçek Tarhları
  const tulipColors = ['#b82924', '#d49022', '#c2466e', '#c9382e'];
  const stemMat = new THREE.MeshStandardMaterial({ color: '#2b5e2e', roughness: 0.88 });
  const tulipCupGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.012, 0.0),
      new THREE.Vector2(0.068, 0.04),
      new THREE.Vector2(0.082, 0.11),
      new THREE.Vector2(0.058, 0.165),
    ],
    14
  );
  [
    [14.5, -18.5],
    [16.8, -19.2],
    [-13.5, -19.5],
    [-6.2, 29.0],
    [6.2, 29.0],
    [30.0, -14.2],
    [32.5, -16.8],
  ].forEach(([bx, bz], bedIdx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.1, 10, 28), marbleMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(bx, 0.1, bz);
    scene.add(rim);

    const bed = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.2, 0.16, 24),
      new THREE.MeshStandardMaterial({ color: '#453224', roughness: 0.96 })
    );
    bed.position.set(bx, 0.08, bz);
    bed.receiveShadow = true;
    scene.add(bed);

    for (let t = 0; t < 7; t += 1) {
      const ang = (t / 7) * Math.PI * 2;
      const rad = t === 0 ? 0 : 0.65;
      const tGroup = new THREE.Group();
      tGroup.position.set(bx + Math.cos(ang) * rad, 0.16, bz + Math.sin(ang) * rad);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.34, 8), stemMat);
      stem.position.y = 0.17;
      const cup = new THREE.Mesh(
        tulipCupGeo,
        new THREE.MeshStandardMaterial({
          color: tulipColors[(bedIdx + t) % tulipColors.length],
          roughness: 0.52,
        })
      );
      cup.position.y = 0.33;
      tGroup.add(stem, cup);
      scene.add(tGroup);
      animated.tulips.push({ group: tGroup, phase: bedIdx * 0.7 + t * 0.5 });
    }
  });

  // Ferforje Osmanlı Sokak Fenerleri (Dengeli sıcak kehribar ışık)
  const glassGlowMat = new THREE.MeshStandardMaterial({
    color: '#fce8a6',
    emissive: '#e08b22',
    emissiveIntensity: 1.15,
    roughness: 0.25,
  });
  [
    [-10, 6],
    [10, 6],
    [-10, -10],
    [10, -10],
    [-18, 8],
    [18, 8],
    [-5, 26],
    [5, 26],
  ].forEach(([lx, lz], i) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.42, 12), ironMat);
    base.position.set(lx, 0.21, lz);
    scene.add(base);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.088, 3.4, 14), ironMat);
    pole.position.set(lx, 1.9, lz);
    pole.castShadow = true;
    scene.add(pole);
    const lampCap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.24, 6), ironMat);
    lampCap.position.set(lx, 3.92, lz);
    scene.add(lampCap);
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.36, 6), glassGlowMat);
    lamp.position.set(lx, 3.65, lz);
    scene.add(lamp);

    if (i < 4) {
      const pt = new THREE.PointLight('#ffbb66', 1.35, 11);
      pt.position.set(lx, 3.65, lz);
      scene.add(pt);
      animated.lanternLights.push({ light: pt, base: 1.35, phase: i * 1.1 });
    }
    addBoxCollider(lx, lz, 0.4, 0.4, 0, 3.8);
  });

  // Mahalle Dış Taş Çevre Duvarları
  [
    [0, -39, 92, 1.4, 3.2],
    [0, 41, 92, 1.4, 3.2],
    [-44, 1, 1.4, 82, 3.2],
    [44, 1, 1.4, 82, 3.2],
  ].forEach(([wx, wz, ww, wd, wh]) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, wd), stoneBrickMat);
    wall.position.set(wx, wh / 2, wz);
    wall.receiveShadow = true;
    scene.add(wall);
    const coping = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.2, 0.22, wd + 0.2), marbleMat);
    coping.position.set(wx, wh + 0.11, wz);
    scene.add(coping);
  });

  // Meydan taşlarında yemlenen İstanbul Güvercinleri (örnek görsel detayı!)
  const pigeonBodyMat = new THREE.MeshStandardMaterial({ color: '#78828c', roughness: 0.78 });
  const pigeonNeckMat = new THREE.MeshStandardMaterial({ color: '#45545c', roughness: 0.65 });
  const pigeonCoords = [
    [-5.8, 5.2],
    [-5.1, 5.7],
    [-6.2, 6.1],
    [4.4, -5.5],
    [5.1, -6.0],
    [-3.2, 8.8],
  ];
  pigeonCoords.forEach(([px, pz], idx) => {
    const pg = new THREE.Group();
    pg.position.set(px, 0, pz);
    const pBody = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), pigeonBodyMat);
    pBody.scale.set(0.85, 0.8, 1.35);
    pBody.position.set(0, 0.11, 0);
    pBody.castShadow = true;
    const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), pigeonNeckMat);
    pHead.position.set(0, 0.19, 0.1);
    const pTail = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 6), pigeonNeckMat);
    pTail.rotation.x = -1.2;
    pTail.position.set(0, 0.1, -0.14);
    pg.add(pBody, pHead, pTail);
    scene.add(pg);
    animated.pigeons.push({
      group: pg,
      head: pHead,
      homeX: px,
      homeZ: pz,
      phase: idx * 1.3,
    });
  });

  // Gökyüzünde süzülen Martılar
  const gullMat = new THREE.MeshStandardMaterial({ color: '#eceae4', roughness: 0.65 });
  for (let m = 0; m < 6; m += 1) {
    const gull = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.3, 6, 12), gullMat);
    body.rotation.x = Math.PI / 2;
    const lw = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.03, 0.15, 2, 0.012), gullMat);
    lw.position.x = -0.28;
    const rw = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.03, 0.15, 2, 0.012), gullMat);
    rw.position.x = 0.28;
    gull.add(body, lw, rw);
    scene.add(gull);
    animated.seagulls.push({
      group: gull,
      lw,
      rw,
      radius: 16 + m * 4.2,
      height: 16 + (m % 3) * 3.5,
      speed: 0.22 + m * 0.04,
      offset: m * 1.1,
    });
  }

  return { colliders, animated };
}
