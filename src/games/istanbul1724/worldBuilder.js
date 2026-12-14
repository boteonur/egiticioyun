import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createBarkPBR,
  createCarpetTexture,
  createCobblestoneTextures,
  createIznikTilePBR,
  createLeadDomePBR,
  createMarblePBR,
  createOttomanHouseFacadePBR,
  createOttomanStoneBrickPBR,
  createRoofTilePBR,
  createSignTexture,
  createStripedAwningTexture,
  createWoodCratePBR,
} from './textures.js';
import { WORLD_INTERACTABLES } from './constants.js';

/**
 * 1724 Lale Devri İstanbul Mahallesini yüksek detaylı PBR malzemeler,
 * organik mimari ve ufuk siluetiyle inşa eder.
 */
export function buildIstanbulWorld(scene) {
  const colliders = [];
  const animated = {
    waterStreams: [],
    smokePuffs: [],
    seagulls: [],
    tulips: [],
    floatingRelics: {},
    portalGroup: null,
    portalSockets: [],
    portalVortex: null,
    portalLight: null,
    chestLid: null,
    lanternLights: [],
    clouds: [],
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

  // --- HD PBR DOKULAR VE FİZİKSEL MATERYALLER ---
  const cobblePBR = createCobblestoneTextures(28);
  const stoneBrickPBR = createOttomanStoneBrickPBR(3, 2);
  const marblePBR = createMarblePBR(2, 2);
  const iznikPBR = createIznikTilePBR(2, 1);
  const roofPBR = createRoofTilePBR(3, 2);
  const leadPBR = createLeadDomePBR();
  const cratePBR = createWoodCratePBR();
  const barkPBR = createBarkPBR(2, 3);
  const carpetTex = createCarpetTexture();

  const stoneBrickMat = new THREE.MeshStandardMaterial({
    map: stoneBrickPBR.map,
    bumpMap: stoneBrickPBR.bumpMap,
    bumpScale: 0.045,
    roughnessMap: stoneBrickPBR.roughnessMap,
    roughness: 0.88,
  });
  const marbleMat = new THREE.MeshPhysicalMaterial({
    map: marblePBR.map,
    bumpMap: marblePBR.bumpMap,
    bumpScale: 0.015,
    roughnessMap: marblePBR.roughnessMap,
    roughness: 0.36,
    metalness: 0.04,
    clearcoat: 0.28,
    clearcoatRoughness: 0.32,
  });
  const iznikMat = new THREE.MeshPhysicalMaterial({
    map: iznikPBR.map,
    bumpMap: iznikPBR.bumpMap,
    bumpScale: 0.02,
    roughnessMap: iznikPBR.roughnessMap,
    roughness: 0.18,
    metalness: 0.06,
    clearcoat: 0.92,
    clearcoatRoughness: 0.08,
  });
  const leadMat = new THREE.MeshPhysicalMaterial({
    map: leadPBR.map,
    bumpMap: leadPBR.bumpMap,
    bumpScale: 0.03,
    roughnessMap: leadPBR.roughnessMap,
    roughness: 0.42,
    metalness: 0.62,
    clearcoat: 0.15,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: roofPBR.map,
    bumpMap: roofPBR.bumpMap,
    bumpScale: 0.05,
    roughness: 0.82,
  });
  const woodDarkMat = new THREE.MeshStandardMaterial({
    color: '#3f2616',
    bumpMap: barkPBR.bumpMap,
    bumpScale: 0.018,
    roughness: 0.82,
  });
  const woodWarmMat = new THREE.MeshStandardMaterial({
    color: '#88532a',
    bumpMap: barkPBR.bumpMap,
    bumpScale: 0.016,
    roughness: 0.76,
  });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: '#f5b027',
    metalness: 0.92,
    roughness: 0.18,
    clearcoat: 0.35,
  });
  const bronzeMat = new THREE.MeshPhysicalMaterial({
    color: '#8f4716',
    metalness: 0.82,
    roughness: 0.28,
    clearcoat: 0.22,
  });
  const crateMat = new THREE.MeshStandardMaterial({
    map: cratePBR.map,
    bumpMap: cratePBR.bumpMap,
    bumpScale: 0.035,
    roughness: 0.84,
  });
  const barkMat = new THREE.MeshStandardMaterial({
    map: barkPBR.map,
    bumpMap: barkPBR.bumpMap,
    bumpScale: 0.06,
    roughness: 0.94,
  });
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: '#22b8cf',
    emissive: '#065f7a',
    emissiveIntensity: 0.18,
    transparent: true,
    opacity: 0.82,
    roughness: 0.05,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });

  // =========================================================================
  // 1. ZEMİN (1024px PBR ARNAVUT KALDIRIMI), MEYDAN MOZAİĞİ & UFUK PANORAMASI
  // =========================================================================
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 150),
    new THREE.MeshStandardMaterial({
      map: cobblePBR.map,
      bumpMap: cobblePBR.bumpMap,
      bumpScale: 0.065,
      roughnessMap: cobblePBR.roughnessMap,
      roughness: 0.85,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Merkez Meydan Mermer Halka Deseni
  const plazaRing = new THREE.Mesh(
    new THREE.RingGeometry(4.5, 13.2, 64),
    marbleMat
  );
  plazaRing.rotation.x = -Math.PI / 2;
  plazaRing.position.y = 0.014;
  plazaRing.receiveShadow = true;
  scene.add(plazaRing);

  const innerRing = new THREE.Mesh(
    new THREE.RingGeometry(13.2, 13.85, 64),
    new THREE.MeshStandardMaterial({ color: '#6b5c4d', roughness: 0.86 })
  );
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.018;
  innerRing.receiveShadow = true;
  scene.add(innerRing);

  // Çeşmeden 4 ana yöne uzanan mermer meydan şeritleri
  [0, Math.PI / 2].forEach((rot) => {
    const strip = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 25.5),
      marbleMat
    );
    strip.rotation.x = -Math.PI / 2;
    strip.rotation.z = rot;
    strip.position.y = 0.016;
    strip.receiveShadow = true;
    scene.add(strip);
  });

  // Uzak 1724 İstanbul Yeditepe & Boğaz Panoraması (mahalle duvarları ardında atmosferik siluet)
  const hillMat = new THREE.MeshStandardMaterial({
    color: '#6e655c',
    roughness: 0.96,
  });
  const distDomeMat = new THREE.MeshStandardMaterial({
    color: '#7c756d',
    roughness: 0.85,
  });
  const bosphorusStrip = new THREE.Mesh(
    new THREE.RingGeometry(64, 150, 48),
    new THREE.MeshPhysicalMaterial({
      color: '#467494',
      roughness: 0.18,
      metalness: 0.25,
      clearcoat: 0.7,
    })
  );
  bosphorusStrip.rotation.x = -Math.PI / 2;
  bosphorusStrip.position.y = -0.35;
  scene.add(bosphorusStrip);

  const hillPlacements = [
    [-75, -72, 34, 15],
    [-12, -88, 42, 18],
    [62, -78, 38, 16],
    [88, -10, 36, 14],
    [-86, 18, 38, 15],
    [72, 74, 34, 13],
    [-68, 76, 36, 14],
  ];
  hillPlacements.forEach(([hx, hz, hr, hh], idx) => {
    const hill = new THREE.Mesh(
      new THREE.SphereGeometry(hr, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
      hillMat
    );
    hill.scale.set(1.25, hh / hr, 0.95);
    hill.position.set(hx, -0.4, hz);
    scene.add(hill);

    // Uzak tepelerde zarif Osmanlı camii silueti
    if (idx % 2 === 0) {
      const silDome = new THREE.Mesh(
        new THREE.SphereGeometry(4.2, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
        distDomeMat
      );
      silDome.position.set(hx, hh * 0.85, hz);
      scene.add(silDome);
      [-5.4, 5.4].forEach((mx) => {
        const silMin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.42, 14, 10),
          distDomeMat
        );
        silMin.position.set(hx + mx, hh * 0.85 + 6, hz);
        scene.add(silMin);
      });
    }
  });

  // =========================================================================
  // 2. BÜYÜK MEYDAN ÇEŞMESİ (0, 0) — III. AHMED ÇEŞMESİ ESİNTİLİ
  // =========================================================================
  const fountainGroup = new THREE.Group();
  scene.add(fountainGroup);

  const makeAlem = (x, y, z, scale = 1) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.036, 0.8, 16), goldMat);
    pole.position.y = 0.38;
    g.add(pole);
    const orb1 = new THREE.Mesh(new THREE.SphereGeometry(0.095, 20, 16), goldMat);
    orb1.position.y = 0.24;
    g.add(orb1);
    const orb2 = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 14), goldMat);
    orb2.position.y = 0.46;
    g.add(orb2);
    const cres = new THREE.Mesh(
      new THREE.TorusGeometry(0.115, 0.024, 12, 28, Math.PI * 1.48),
      goldMat
    );
    cres.position.y = 0.78;
    cres.rotation.z = Math.PI * 0.74;
    g.add(cres);
    return g;
  };

  // İki kademeli mermer sekizgen basamak (çıkılabilir platform!)
  const fBase = new THREE.Mesh(new THREE.CylinderGeometry(4.25, 4.5, 0.28, 8), marbleMat);
  fBase.position.y = 0.14;
  fBase.receiveShadow = true;
  fBase.castShadow = true;
  fountainGroup.add(fBase);
  addBoxCollider(0, 0, 7.6, 7.6, 0, 0.28, { walkableTop: true });

  // Alt mermer gövde + üst/alt profilli silmeler
  const fBodyLower = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.85, 1.5, 8), marbleMat);
  fBodyLower.position.y = 1.03;
  fBodyLower.castShadow = true;
  fBodyLower.receiveShadow = true;
  fountainGroup.add(fBodyLower);

  const fMoldingMid = new THREE.Mesh(new THREE.CylinderGeometry(2.94, 2.88, 0.14, 8), marbleMat);
  fMoldingMid.position.y = 1.78;
  fountainGroup.add(fMoldingMid);

  // Sırlı İznik çinili orta kuşak + köşe sütunceleri
  const fTileBand = new THREE.Mesh(new THREE.CylinderGeometry(2.78, 2.78, 1.55, 8), iznikMat);
  fTileBand.position.y = 2.55;
  fTileBand.castShadow = true;
  fTileBand.receiveShadow = true;
  fountainGroup.add(fTileBand);
  addBoxCollider(0, 0, 5.2, 5.2, 0.28, 4.6, { tag: 'fountain' });

  for (let k = 0; k < 8; k += 1) {
    const ang = (k / 8) * Math.PI * 2 + Math.PI / 8;
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 3.1, 16), marbleMat);
    pil.position.set(Math.cos(ang) * 2.78, 1.82, Math.sin(ang) * 2.78);
    pil.castShadow = true;
    fountainGroup.add(pil);
  }

  // Altın yaldızlı saçak bordürü + geniş Osmanlı ahşap saçağı
  const fGoldTrim = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 2.95, 0.12, 8), goldMat);
  fGoldTrim.position.y = 3.34;
  fountainGroup.add(fGoldTrim);

  const fEaves = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 4.65, 0.36, 8), woodWarmMat);
  fEaves.position.y = 3.54;
  fEaves.castShadow = true;
  fountainGroup.add(fEaves);

  const fRoof = new THREE.Mesh(new THREE.ConeGeometry(4.5, 1.28, 8), leadMat);
  fRoof.position.y = 4.32;
  fRoof.castShadow = true;
  fountainGroup.add(fRoof);

  // Merkez kurşun kubbe + 4 köşe küçük kubbe (III. Ahmed Çeşmesi tarzı!)
  const fCenterDome = new THREE.Mesh(
    new THREE.SphereGeometry(1.48, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.52),
    leadMat
  );
  fCenterDome.position.y = 4.82;
  fCenterDome.castShadow = true;
  fountainGroup.add(fCenterDome);
  fountainGroup.add(makeAlem(0, 6.24, 0, 1.12));

  [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4].forEach((ang) => {
    const cx = Math.cos(ang) * 2.35;
    const cz = Math.sin(ang) * 2.35;
    const miniD = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      leadMat
    );
    miniD.position.set(cx, 4.25, cz);
    fountainGroup.add(miniD);
    fountainGroup.add(makeAlem(cx, 4.86, cz, 0.52));
  });

  // 4 yönde mermer yalak, pirinç rozetli lüle ve kavisli akan su!
  [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].forEach((ang, idx) => {
    const dirX = Math.cos(ang);
    const dirZ = Math.sin(ang);

    const trough = new THREE.Mesh(
      new RoundedBoxGeometry(1.56, 0.56, 0.78, 4, 0.06),
      marbleMat
    );
    trough.position.set(dirX * 3.05, 0.55, dirZ * 3.05);
    trough.rotation.y = -ang + Math.PI / 2;
    trough.castShadow = true;
    trough.receiveShadow = true;
    fountainGroup.add(trough);

    const pool = new THREE.Mesh(
      new RoundedBoxGeometry(1.3, 0.09, 0.56, 2, 0.02),
      waterMat
    );
    pool.position.set(dirX * 3.05, 0.81, dirZ * 3.05);
    pool.rotation.y = -ang + Math.PI / 2;
    fountainGroup.add(pool);

    const rosette = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 20), goldMat);
    rosette.position.set(dirX * 2.7, 1.38, dirZ * 2.7);
    rosette.rotation.z = -dirX * (Math.PI / 2);
    rosette.rotation.x = dirZ * (Math.PI / 2);
    fountainGroup.add(rosette);

    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.046, 0.3, 14), goldMat);
    spout.position.set(dirX * 2.84, 1.38, dirZ * 2.84);
    spout.rotation.z = -dirX * (Math.PI / 2);
    spout.rotation.x = dirZ * (Math.PI / 2);
    fountainGroup.add(spout);

    const arcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dirX * 2.94, 1.37, dirZ * 2.94),
      new THREE.Vector3(dirX * 3.04, 1.18, dirZ * 3.04),
      new THREE.Vector3(dirX * 3.08, 0.82, dirZ * 3.08),
    ]);
    const stream = new THREE.Mesh(
      new THREE.TubeGeometry(arcCurve, 16, 0.028, 12, false),
      waterMat
    );
    fountainGroup.add(stream);
    animated.waterStreams.push({ mesh: stream, phase: idx * 1.4 });
  });

  // Çeşme Yanı Kadim Bronz Sandık (5.8, 2.2) — 3. Zaman Parçası (Lale Mührü)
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
    const strap = new THREE.Mesh(
      new RoundedBoxGeometry(0.08, 0.58, 0.71, 2, 0.015),
      goldMat
    );
    strap.position.set(bx, 0.28, 0);
    chestGroup.add(strap);
  });

  const chestBand = new THREE.Mesh(
    new RoundedBoxGeometry(1.09, 0.1, 0.72, 2, 0.02),
    goldMat
  );
  chestBand.position.y = 0.38;
  chestGroup.add(chestBand);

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
    new THREE.RingGeometry(0.66, 0.88, 36),
    new THREE.MeshBasicMaterial({
      color: '#fde047',
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    })
  );
  chestGlow.rotation.x = -Math.PI / 2;
  chestGlow.position.y = 0.026;
  chestGroup.add(chestGlow);
  addBoxCollider(5.8, 2.2, 1.2, 0.9, 0, 0.9);

  // =========================================================================
  // 3. LALE KÜLLİYESİ CAMİİ, MİNARE, ŞADIRVAN & YÜKSEK KİTABE (-24, -22)
  // =========================================================================
  const mosqueGroup = new THREE.Group();
  mosqueGroup.position.set(-25, 0, -24);
  scene.add(mosqueGroup);

  const mMain = new THREE.Mesh(
    new RoundedBoxGeometry(14, 7.2, 13, 3, 0.08),
    stoneBrickMat
  );
  mMain.position.y = 3.6;
  mMain.castShadow = true;
  mMain.receiveShadow = true;
  mosqueGroup.add(mMain);
  addBoxCollider(-25, -24, 14.2, 13.2, 0, 9);

  // Üst mermer saçak silmesi + 4 köşe ağırlık kulesi
  const mCornice = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.35, 13.5), marbleMat);
  mCornice.position.y = 7.25;
  mosqueGroup.add(mCornice);

  [
    [-6.6, -6.1],
    [6.6, -6.1],
    [-6.6, 6.1],
    [6.6, 6.1],
  ].forEach(([tx, tz]) => {
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.65, 1.9, 16), marbleMat);
    turret.position.set(tx, 8.2, tz);
    mosqueGroup.add(turret);
    const tCap = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.1, 16), leadMat);
    tCap.position.set(tx, 9.7, tz);
    mosqueGroup.add(tCap);
  });

  // Büyük Kurşun Kubbe + Pencereli Kasnak
  const mDrum = new THREE.Mesh(new THREE.CylinderGeometry(5.35, 5.55, 1.5, 36), stoneBrickMat);
  mDrum.position.y = 7.95;
  mosqueGroup.add(mDrum);

  const drumWinMat = new THREE.MeshStandardMaterial({
    color: '#ffe29a',
    emissive: '#d97706',
    emissiveIntensity: 0.45,
    roughness: 0.25,
  });
  for (let w = 0; w < 16; w += 1) {
    const a = (w / 16) * Math.PI * 2;
    const win = new THREE.Mesh(new RoundedBoxGeometry(0.55, 0.88, 0.15, 2, 0.08), drumWinMat);
    win.position.set(Math.cos(a) * 5.44, 7.98, Math.sin(a) * 5.44);
    win.rotation.y = -a + Math.PI / 2;
    mosqueGroup.add(win);
  }

  const mDome = new THREE.Mesh(
    new THREE.SphereGeometry(5.38, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.5),
    leadMat
  );
  mDome.position.y = 8.62;
  mDome.castShadow = true;
  mosqueGroup.add(mDome);
  mosqueGroup.add(makeAlem(0, 13.98, 0, 1.65));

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

  // Zarif İnce Osmanlı Minaresi (yüksek segmentli gövde & şerefe)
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

  const serefeRail = new THREE.Mesh(
    new THREE.TorusGeometry(1.32, 0.08, 10, 28),
    goldMat
  );
  serefeRail.rotation.x = Math.PI / 2;
  serefeRail.position.set(minX, 16.12, minZ);
  mosqueGroup.add(serefeRail);

  const minUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 3.2, 24), marbleMat);
  minUpper.position.set(minX, 17.55, minZ);
  mosqueGroup.add(minUpper);

  const kulah = new THREE.Mesh(new THREE.ConeGeometry(0.68, 4.0, 24), leadMat);
  kulah.position.set(minX, 21.15, minZ);
  mosqueGroup.add(kulah);
  mosqueGroup.add(makeAlem(minX, 23.08, minZ, 1.12));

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

  const kitabeCap = new THREE.Mesh(
    new RoundedBoxGeometry(1.52, 0.18, 0.72, 3, 0.04),
    marbleMat
  );
  kitabeCap.position.y = 2.78;
  kitabeGroup.add(kitabeCap);

  const kitabeTex = createSignTexture('1724 • LALE DEVRİ', 'SULTAN III. AHMED', '#14304a', '#fbbf24');
  const kitabePlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(1.16, 0.54),
    new THREE.MeshStandardMaterial({ map: kitabeTex, roughness: 0.35 })
  );
  kitabePlaque.position.set(0, 2.1, 0.295);
  kitabeGroup.add(kitabePlaque);
  addBoxCollider(-17.5, -18.5, 1.4, 0.7, 0, 2.8);

  // =========================================================================
  // 4. KADİM TÜRBE, LALE BAHÇESİ & ZEYNEP'İN ALÇAK TAŞ KEMERİ (24, -22)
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
    new THREE.SphereGeometry(4.32, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.52),
    leadMat
  );
  turbeDome.position.y = 4.86;
  turbeDome.castShadow = true;
  turbeGroup.add(turbeDome);
  turbeGroup.add(makeAlem(0, 9.15, 0, 1.25));

  // GİZLİ BAHÇE DUVARLARI & ALÇAK KEMER GEÇİDİ (minY = 0.95m)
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

  // Alçak kemer etrafına oymalı mermer çerçeve
  const archFrameTop = new THREE.Mesh(
    new RoundedBoxGeometry(1.06, 0.16, 2.4, 3, 0.03),
    marbleMat
  );
  archFrameTop.position.set(26.5, 0.98, -15.5);
  scene.add(archFrameTop);

  const archSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 0.56),
    new THREE.MeshStandardMaterial({
      map: createSignTexture('ALÇAK KEMER', 'Yalnızca Eğilerek (C)', '#2e1065', '#c084fc'),
    })
  );
  archSign.position.set(25.98, 1.95, -15.5);
  archSign.rotation.y = -Math.PI / 2;
  scene.add(archSign);

  const archGlowLight = new THREE.PointLight('#c084fc', 2.0, 8);
  archGlowLight.position.set(25.4, 0.72, -15.5);
  scene.add(archGlowLight);
  animated.lanternLights.push({ light: archGlowLight, base: 2.0, phase: 2.1 });

  // Gizli Bahçe İçindeki 1. Zaman Parçası: ALTIN USTURLAB ÇARKI (31.4, -15.5)
  const relic1Pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.65, 16), marbleMat);
  relic1Pedestal.position.set(31.4, 0.325, -15.5);
  relic1Pedestal.castShadow = true;
  scene.add(relic1Pedestal);

  const usturlabMesh = new THREE.Group();
  usturlabMesh.position.set(31.4, 1.05, -15.5);
  const relicGlowMat = new THREE.MeshPhysicalMaterial({
    color: '#fbbf24',
    emissive: '#f59e0b',
    emissiveIntensity: 0.75,
    metalness: 0.9,
    roughness: 0.16,
  });
  const gearOuter = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 16, 36), relicGlowMat);
  const gearInner = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 14, 28), relicGlowMat);
  const gearCross1 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.04, 0.04), relicGlowMat);
  const gearCross2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.54, 0.04), relicGlowMat);
  usturlabMesh.add(gearOuter, gearInner, gearCross1, gearCross2);
  const r1Light = new THREE.PointLight('#fbbf24', 2.6, 8);
  usturlabMesh.add(r1Light);
  scene.add(usturlabMesh);
  animated.floatingRelics.usturlab_pedestal = usturlabMesh;

  // =========================================================================
  // 5. ARASTA ÇARŞISI (BATI TARAFI — AKTAR, SAHAF & EMİNE TEYZE TEZGAHI)
  // =========================================================================
  const buildShop = (x, z, w, d, h, facadeColor, awningColor, signTitle, signSub) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    scene.add(g);

    const facPBR = createOttomanHouseFacadePBR(facadeColor, '#3c2314');
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({
        map: facPBR.map,
        bumpMap: facPBR.bumpMap,
        bumpScale: 0.03,
        roughnessMap: facPBR.roughnessMap,
        roughness: 0.85,
      })
    );
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    addBoxCollider(x, z, w + 0.2, d + 0.2, 0, h + 1);

    const eave = new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, 0.18, d + 0.7), woodDarkMat);
    eave.position.y = h + 0.06;
    g.add(eave);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.8, 2.3, 4), roofMat);
    roof.position.y = h + 1.2;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    g.add(roof);

    // Çizgili Osmanlı çarşı tentesi + destek direkleri
    const awningTex = createStripedAwningTexture(awningColor, '#f7ecd8');
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(2.7, 0.12, d - 0.5),
      new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.88 })
    );
    awning.position.set(w / 2 + 1.15, 2.86, 0);
    awning.rotation.z = -0.22;
    awning.castShadow = true;
    g.add(awning);

    [-d / 2 + 0.45, d / 2 - 0.45].forEach((pz) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 2.6, 12), woodDarkMat);
      p.position.set(w / 2 + 2.35, 1.3, pz);
      p.castShadow = true;
      g.add(p);
    });

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 0.95),
      new THREE.MeshStandardMaterial({
        map: createSignTexture(signTitle, signSub, '#1e293b', '#f59e0b'),
        roughness: 0.4,
      })
    );
    sign.position.set(w / 2 + 0.08, 3.6, 0);
    sign.rotation.y = Math.PI / 2;
    g.add(sign);

    const counter = new THREE.Mesh(
      new RoundedBoxGeometry(1.15, 0.86, d - 1.5, 3, 0.04),
      woodWarmMat
    );
    counter.position.set(w / 2 + 0.72, 0.43, 0);
    counter.castShadow = true;
    counter.receiveShadow = true;
    g.add(counter);
    addBoxCollider(x + w / 2 + 0.7, z, 1.1, d - 1.6, 0, 0.9);

    return g;
  };

  // Aktar Şifa Hatun Dükkanı (-29, 3)
  const aktarShop = buildShop(-29, 3, 6.2, 8.2, 5.2, '#b7895c', '#15803d', 'AKTAR ŞİFA HATUN', 'Baharat • Gül • Şifa');
  const spiceColors = ['#eab308', '#dc2626', '#f97316', '#84cc16', '#9333ea'];
  spiceColors.forEach((col, i) => {
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.14, 18), bronzeMat);
    dish.position.set(3.82, 0.92, -2.2 + i * 1.1);
    aktarShop.add(dish);
    const mound = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.34, 18),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.95 })
    );
    mound.position.set(3.82, 1.12, -2.2 + i * 1.1);
    aktarShop.add(mound);
  });

  // Sahaf Nuri Efendi & Muvakkithane (-29, 14)
  const sahafShop = buildShop(-29, 14, 6.2, 8.4, 5.4, '#8b6f5c', '#1d4ed8', 'SAHAF NURİ EFENDİ', 'Yazmalar • Muvakkithane');
  for (let b = 0; b < 5; b += 1) {
    const book = new THREE.Mesh(
      new RoundedBoxGeometry(0.44, 0.13, 0.32, 2, 0.02),
      new THREE.MeshStandardMaterial({ color: b % 2 === 0 ? '#7f1d1d' : '#1e3a8a', roughness: 0.72 })
    );
    book.position.set(3.82, 0.92 + b * 0.135, -1.5);
    book.rotation.y = b * 0.15;
    sahafShop.add(book);
  }
  const brassAstrolabeDecor = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.036, 14, 28), goldMat);
  brassAstrolabeDecor.position.set(3.82, 1.28, 1.4);
  sahafShop.add(brassAstrolabeDecor);

  // Kumaş & Oya Tezgahı (Emine Teyze, -17.8, 15.2)
  const oyaStall = new THREE.Group();
  oyaStall.position.set(-17.8, 0, 15.2);
  scene.add(oyaStall);
  const oyaTable = new THREE.Mesh(
    new RoundedBoxGeometry(2.85, 0.85, 1.55, 3, 0.04),
    woodWarmMat
  );
  oyaTable.position.y = 0.425;
  oyaTable.castShadow = true;
  oyaTable.receiveShadow = true;
  oyaStall.add(oyaTable);
  addBoxCollider(-17.8, 15.2, 2.9, 1.6, 0, 1.0);

  const carpetDisplay = new THREE.Mesh(
    new THREE.PlaneGeometry(2.45, 1.42),
    new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.9, side: THREE.DoubleSide })
  );
  carpetDisplay.position.set(0, 0.87, 0);
  carpetDisplay.rotation.x = -Math.PI / 2;
  oyaStall.add(carpetDisplay);

  [
    [-1.25, -0.65],
    [1.25, -0.65],
    [-1.25, 0.65],
    [1.25, 0.65],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 2.52, 12), woodDarkMat);
    post.position.set(px, 1.26, pz);
    post.castShadow = true;
    oyaStall.add(post);
  });
  const oyaCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(3.25, 0.12, 2.05),
    new THREE.MeshStandardMaterial({
      map: createStripedAwningTexture('#be185d', '#fdf2f8'),
      roughness: 0.88,
    })
  );
  oyaCanopy.position.y = 2.54;
  oyaCanopy.castShadow = true;
  oyaStall.add(oyaCanopy);

  // =========================================================================
  // 6. CUMBALI OSMANLI KONAKLARI, KAHVEHANE & YASİR'İN TIRMANMA SUNDURMASI
  // =========================================================================
  const buildCumbaliKonak = (x, z, w, d, color1, color2, rotY = 0) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(g);

    const groundFloor = new THREE.Mesh(new THREE.BoxGeometry(w, 3.0, d), stoneBrickMat);
    groundFloor.position.y = 1.5;
    groundFloor.castShadow = true;
    groundFloor.receiveShadow = true;
    g.add(groundFloor);

    const upperPBR = createOttomanHouseFacadePBR(color1, '#3b2314');
    const upperFloor = new THREE.Mesh(
      new THREE.BoxGeometry(w + 1.12, 3.45, d + 0.62),
      new THREE.MeshStandardMaterial({
        map: upperPBR.map,
        bumpMap: upperPBR.bumpMap,
        bumpScale: 0.03,
        roughnessMap: upperPBR.roughnessMap,
        roughness: 0.82,
      })
    );
    upperFloor.position.y = 4.72;
    upperFloor.castShadow = true;
    upperFloor.receiveShadow = true;
    g.add(upperFloor);

    // Kat silmesi & eliböğründe ahşap cumba destekleri
    const beltMolding = new THREE.Mesh(
      new THREE.BoxGeometry(w + 1.24, 0.16, d + 0.74),
      woodDarkMat
    );
    beltMolding.position.y = 3.02;
    g.add(beltMolding);

    [-d * 0.34, 0, d * 0.34].forEach((bz) => {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.2, 0.18), woodDarkMat);
      brace.position.set(-w / 2 - 0.22, 2.74, bz);
      brace.rotation.z = 0.62;
      g.add(brace);
    });

    const roofEave = new THREE.Mesh(
      new THREE.BoxGeometry(w + 1.85, 0.18, d + 1.35),
      woodDarkMat
    );
    roofEave.position.y = 6.46;
    g.add(roofEave);

    const kRoof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.86, 2.6, 4), roofMat);
    kRoof.position.y = 7.75;
    kRoof.rotation.y = Math.PI / 4;
    kRoof.castShadow = true;
    g.add(kRoof);

    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.45, 0.68), stoneBrickMat);
    chimney.position.set(1.2, 8.25, 0.8);
    g.add(chimney);

    const colW = Math.abs(Math.cos(rotY)) > 0.5 ? w + 0.4 : d + 0.4;
    const colD = Math.abs(Math.cos(rotY)) > 0.5 ? d + 0.4 : w + 0.4;
    addBoxCollider(x, z, colW, colD, 0, 8.5);

    if (color2) {
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.12, d - 0.7),
        new THREE.MeshStandardMaterial({
          map: createStripedAwningTexture(color2, '#f5ebd8'),
          roughness: 0.88,
        })
      );
      awning.position.set(-w / 2 - 1.15, 2.72, 0);
      awning.rotation.z = 0.2;
      awning.castShadow = true;
      g.add(awning);
    }
    return g;
  };

  // Meydan Kahvehanesi Konağı (28, 2)
  const kahveKonak = buildCumbaliKonak(28, 2, 7.2, 9.6, '#d49a56', '#991b1b', 0);
  const kahveSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 0.95),
    new THREE.MeshStandardMaterial({
      map: createSignTexture('MEYDAN KAHVEHANESİ', '1724 • Kahve & Sohbet', '#3b1c0e', '#fbbf24'),
      roughness: 0.4,
    })
  );
  kahveSign.position.set(-3.7, 3.22, 0);
  kahveSign.rotation.y = -Math.PI / 2;
  kahveKonak.add(kahveSign);

  [
    [20.2, 0.8],
    [20.5, 3.8],
    [17.8, 2.4],
  ].forEach(([tx, tz]) => {
    const tblTop = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.56, 0.08, 24), woodWarmMat);
    tblTop.position.set(tx, 0.66, tz);
    tblTop.castShadow = true;
    tblTop.receiveShadow = true;
    scene.add(tblTop);
    const tblLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 0.64, 16), woodDarkMat);
    tblLeg.position.set(tx, 0.32, tz);
    tblLeg.castShadow = true;
    scene.add(tblLeg);
    addBoxCollider(tx, tz, 1.0, 1.0, 0, 0.72, { walkableTop: true });

    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.025, 20), goldMat);
    tray.position.set(tx, 0.71, tz);
    scene.add(tray);

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.048, 0.12, 16), goldMat);
    cup.position.set(tx + 0.05, 0.78, tz);
    scene.add(cup);
  });

  // Konak #2 + Tırmanma Sandıkları & Sundurma
  buildCumbaliKonak(29.2, 16.5, 7.4, 9.6, '#b8533b', null, 0);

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
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.125, 2.0, 16), woodDarkMat);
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
      emissive: '#0ea5e9',
      emissiveIntensity: 0.9,
      roughness: 0.08,
      clearcoat: 1,
    })
  );
  sgLens.position.set(0.24, 0.08, 0);
  sgLens.rotation.z = Math.PI / 2.6;
  const sgLight = new THREE.PointLight('#fde047', 2.4, 7);
  spyglassGroup.add(sgTube1, sgLens, sgLight);
  scene.add(spyglassGroup);
  animated.floatingRelics.durbun_shelf = spyglassGroup;

  buildCumbaliKonak(-29, 26, 7.0, 8.8, '#5f8575', '#b45309', Math.PI);
  buildCumbaliKonak(28, 28, 7.2, 8.6, '#5c729c', '#0f766e', 0);
  buildCumbaliKonak(0, -31, 9.6, 6.8, '#c98a55', '#7c2d12', Math.PI / 2);

  // =========================================================================
  // 7. KESTANECİ İDRİS'İN SEYYAR KESTANE ARABASI (-8.6, 13.8)
  // =========================================================================
  const cartGroup = new THREE.Group();
  cartGroup.position.set(-8.6, 0, 13.8);
  cartGroup.rotation.y = 0.55;
  scene.add(cartGroup);

  const cartBody = new THREE.Mesh(
    new RoundedBoxGeometry(1.78, 0.92, 1.06, 3, 0.04),
    woodWarmMat
  );
  cartBody.position.y = 0.82;
  cartBody.castShadow = true;
  cartBody.receiveShadow = true;
  cartGroup.add(cartBody);

  [-0.56, 0.56].forEach((wz) => {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.055, 14, 28), woodDarkMat);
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
      color: '#ea580c',
      emissive: '#ff5a1f',
      emissiveIntensity: 2.2,
    })
  );
  embers.position.set(-0.2, 1.32, 0);
  cartGroup.add(embers);

  const emberLight = new THREE.PointLight('#ff6b2b', 2.8, 9);
  emberLight.position.set(-0.2, 1.65, 0);
  cartGroup.add(emberLight);
  animated.lanternLights.push({ light: emberLight, base: 2.8, phase: 0.7 });

  const chestnutMat = new THREE.MeshPhysicalMaterial({
    color: '#3b1908',
    roughness: 0.35,
    clearcoat: 0.45,
  });
  for (let k = 0; k < 10; k += 1) {
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 12), chestnutMat);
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
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.28, 12), goldMat);
    pole.position.set(px, 1.86, pz);
    cartGroup.add(pole);
  });
  const cartRoof = new THREE.Mesh(
    new THREE.ConeGeometry(1.4, 0.56, 4),
    new THREE.MeshStandardMaterial({
      map: createStripedAwningTexture('#b91c1c', '#fef2f2'),
      roughness: 0.86,
    })
  );
  cartRoof.position.y = 2.68;
  cartRoof.rotation.y = Math.PI / 4;
  cartRoof.castShadow = true;
  cartGroup.add(cartRoof);

  const smokeMat = new THREE.MeshBasicMaterial({
    color: '#f1f5f9',
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  for (let s = 0; s < 6; s += 1) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), smokeMat.clone());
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
    const sockMat = new THREE.MeshPhysicalMaterial({
      color: '#334155',
      emissive: '#0284c7',
      emissiveIntensity: 0.45,
      metalness: 0.72,
      roughness: 0.18,
      clearcoat: 0.8,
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
      opacity: 0.18,
      side: THREE.DoubleSide,
    })
  );
  const vortexRing1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.88, 0.075, 16, 48),
    new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0ea5e9',
      emissiveIntensity: 1.5,
      transparent: true,
      opacity: 0.55,
    })
  );
  const vortexRing2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.28, 0.055, 16, 44),
    new THREE.MeshStandardMaterial({
      color: '#fde047',
      emissive: '#f59e0b',
      emissiveIntensity: 1.6,
      transparent: true,
      opacity: 0.65,
    })
  );
  vortexGroup.add(vortexDisc, vortexRing1, vortexRing2);
  animated.portalVortex = { group: vortexGroup, disc: vortexDisc, ring1: vortexRing1, ring2: vortexRing2 };

  const portalLight = new THREE.PointLight('#2dd4bf', 2.2, 14);
  portalLight.position.set(0, 3.0, 1.2);
  portalGroup.add(portalLight);
  animated.portalLight = portalLight;

  // =========================================================================
  // 9. ORGANİK DOĞA: ULU ÇINAR, SELVİLER, LALE TARHLARI, FENERLER & MARTILAR
  // =========================================================================
  const cinar = new THREE.Group();
  cinar.position.set(-9.5, 0, -7.5);
  scene.add(cinar);

  const trunkPts = [
    new THREE.Vector2(1.05, 0),
    new THREE.Vector2(0.84, 0.6),
    new THREE.Vector2(0.68, 2.2),
    new THREE.Vector2(0.58, 3.8),
    new THREE.Vector2(0.5, 4.6),
  ];
  const trunk = new THREE.Mesh(new THREE.LatheGeometry(trunkPts, 20), barkMat);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  cinar.add(trunk);
  addBoxCollider(-9.5, -7.5, 1.5, 1.5, 0, 4.5);

  // Ana dallar
  [
    [0.5, 0.42, 0.3],
    [-0.55, 0.38, -0.25],
    [0.2, 0.45, -0.55],
  ].forEach(([rx, rz, ry]) => {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 2.8, 12), barkMat);
    branch.position.y = 4.5;
    branch.rotation.set(rx, ry, rz);
    branch.castShadow = true;
    cinar.add(branch);
  });

  const leafMat = new THREE.MeshStandardMaterial({ color: '#2b6634', roughness: 0.85 });
  const leafLightMat = new THREE.MeshStandardMaterial({ color: '#4c8c3c', roughness: 0.82 });
  const leafWarmMat = new THREE.MeshStandardMaterial({ color: '#619840', roughness: 0.82 });
  [
    [0, 6.0, 0, 2.75],
    [-2.1, 5.2, 1.1, 2.05],
    [2.1, 5.4, -0.9, 2.15],
    [0.9, 6.8, 1.5, 1.9],
    [-1.4, 6.4, -1.6, 2.0],
    [1.6, 6.1, 1.2, 1.65],
    [-1.7, 5.8, -0.2, 1.75],
  ].forEach(([lx, ly, lz, r], idx) => {
    const mat = idx % 3 === 0 ? leafMat : idx % 3 === 1 ? leafLightMat : leafWarmMat;
    const foliage = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), mat);
    foliage.scale.set(1.08, 0.82, 1.04);
    foliage.position.set(lx, ly, lz);
    foliage.castShadow = true;
    foliage.receiveShadow = true;
    cinar.add(foliage);
  });

  // Çınar altı oymalı ahşap sedir bankı
  const bench = new THREE.Mesh(
    new RoundedBoxGeometry(2.42, 0.45, 0.74, 3, 0.04),
    woodWarmMat
  );
  bench.position.set(-7.6, 0.225, -5.8);
  bench.rotation.y = -0.65;
  bench.castShadow = true;
  bench.receiveShadow = true;
  scene.add(bench);
  addBoxCollider(-7.6, -5.8, 1.9, 1.2, 0, 0.5, { walkableTop: true });

  // Organik kavisli İstanbul Selvi Ağaçları (LatheGeometry)
  const cypressMat = new THREE.MeshStandardMaterial({ color: '#1b4734', roughness: 0.88 });
  const cypressCrownPts = [
    new THREE.Vector2(0.05, 0.0),
    new THREE.Vector2(0.55, 0.3),
    new THREE.Vector2(0.95, 1.2),
    new THREE.Vector2(0.86, 2.5),
    new THREE.Vector2(0.76, 3.8),
    new THREE.Vector2(0.54, 5.2),
    new THREE.Vector2(0.28, 6.3),
    new THREE.Vector2(0.02, 7.1),
  ];
  const cypressCrownGeo = new THREE.LatheGeometry(cypressCrownPts, 18);
  const cypressCoords = [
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
  ];
  cypressCoords.forEach(([cx, cz], idx) => {
    const hScale = 0.88 + (idx % 3) * 0.18;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.45, 14), barkMat);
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

  // Lale Devri Çiçek Tarhları (Mermer bordürlü & kavisli laleler)
  const tulipColors = ['#dc2626', '#f59e0b', '#ec4899', '#ef4444'];
  const stemMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.85 });
  const tulipCupPts = [
    new THREE.Vector2(0.012, 0.0),
    new THREE.Vector2(0.068, 0.04),
    new THREE.Vector2(0.082, 0.11),
    new THREE.Vector2(0.058, 0.165),
  ];
  const tulipCupGeo = new THREE.LatheGeometry(tulipCupPts, 14);
  const tulipBeds = [
    [14.5, -18.5],
    [16.8, -19.2],
    [-13.5, -19.5],
    [-6.2, 29.0],
    [6.2, 29.0],
    [30.0, -14.2],
    [32.5, -16.8],
  ];
  tulipBeds.forEach(([bx, bz], bedIdx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.1, 10, 28), marbleMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(bx, 0.1, bz);
    scene.add(rim);

    const bed = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.2, 0.16, 24),
      new THREE.MeshStandardMaterial({ color: '#452e1f', roughness: 0.96 })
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
        new THREE.MeshPhysicalMaterial({
          color: tulipColors[(bedIdx + t) % tulipColors.length],
          roughness: 0.38,
          sheen: 0.4,
        })
      );
      cup.position.y = 0.33;
      tGroup.add(stem, cup);
      scene.add(tGroup);
      animated.tulips.push({ group: tGroup, phase: bedIdx * 0.7 + t * 0.5 });
    }
  });

  // Ferforje Osmanlı Sokak Fenerleri (Sıcak kehribar parıltı + Bloom uyumlu)
  const lanternPositions = [
    [-10, 6],
    [10, 6],
    [-10, -10],
    [10, -10],
    [-18, 8],
    [18, 8],
    [-5, 26],
    [5, 26],
  ];
  const ironMat = new THREE.MeshPhysicalMaterial({
    color: '#18202c',
    metalness: 0.85,
    roughness: 0.35,
  });
  const glassGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff4bd',
    emissive: '#ff9f1c',
    emissiveIntensity: 2.3,
    roughness: 0.15,
  });
  lanternPositions.forEach(([lx, lz], i) => {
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

    if (i < 5) {
      const pt = new THREE.PointLight('#ffb74d', 2.0, 14);
      pt.position.set(lx, 3.65, lz);
      scene.add(pt);
      animated.lanternLights.push({ light: pt, base: 2.0, phase: i * 1.1 });
    }
    addBoxCollider(lx, lz, 0.4, 0.4, 0, 3.8);
  });

  // Mahalle Dış Taş Çevre Duvarları + Üst Harpuşta Taşı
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
    const coping = new THREE.Mesh(
      new THREE.BoxGeometry(ww + 0.2, 0.22, wd + 0.2),
      marbleMat
    );
    coping.position.set(wx, wh + 0.11, wz);
    scene.add(coping);
  });

  // Gökyüzünde süzülen zarif İstanbul Martıları
  const gullMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.55 });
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
