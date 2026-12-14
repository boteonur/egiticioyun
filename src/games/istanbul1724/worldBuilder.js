import * as THREE from 'three';
import {
  createCarpetTexture,
  createCobblestoneTextures,
  createIznikTileTexture,
  createLeadDomeTexture,
  createOttomanHouseFacade,
  createOttomanStoneBrickTexture,
  createRoofTileTexture,
  createSignTexture,
  createWoodCrateTexture,
} from './textures.js';
import { WORLD_INTERACTABLES } from './constants.js';

/**
 * 1724 Lale Devri İstanbul Mahallesini inşa eder ve tüm animasyonlu objelerle
 * çarpışma/tırmanma hacimlerini döndürür.
 */
export function buildIstanbulWorld(scene) {
  const colliders = []; // { minX, maxX, minZ, maxZ, minY, maxY, walkableTop?: boolean, tag?: string }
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

  // --- ORTAK DOKULAR VE MATERYALLER ---
  const cobbleTex = createCobblestoneTextures(28);
  const stoneBrickTex = createOttomanStoneBrickTexture(3, 2);
  const iznikTex = createIznikTileTexture(2, 1);
  const roofTex = createRoofTileTexture(3, 2);
  const leadTex = createLeadDomeTexture();
  const crateTex = createWoodCrateTexture();
  const carpetTex = createCarpetTexture();

  const stoneBrickMat = new THREE.MeshStandardMaterial({
    map: stoneBrickTex,
    roughness: 0.86,
  });
  const marbleMat = new THREE.MeshStandardMaterial({
    color: '#ede7dc',
    roughness: 0.48,
    metalness: 0.05,
  });
  const iznikMat = new THREE.MeshStandardMaterial({
    map: iznikTex,
    roughness: 0.25,
    metalness: 0.1,
  });
  const leadMat = new THREE.MeshStandardMaterial({
    map: leadTex,
    roughness: 0.45,
    metalness: 0.42,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: roofTex,
    roughness: 0.85,
  });
  const woodDarkMat = new THREE.MeshStandardMaterial({
    color: '#4a2e1b',
    roughness: 0.88,
  });
  const woodWarmMat = new THREE.MeshStandardMaterial({
    color: '#8a552c',
    roughness: 0.82,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#f59e0b',
    metalness: 0.82,
    roughness: 0.22,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: '#92400e',
    metalness: 0.72,
    roughness: 0.34,
  });
  const crateMat = new THREE.MeshStandardMaterial({
    map: crateTex,
    roughness: 0.86,
  });

  // =========================================================================
  // 1. ALTIN SAAT İSTANBUL GÖKYÜZÜ KUBBESİ & ZEMİN (ARNAVUT KALDIRIMI)
  // =========================================================================
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 32;
  skyCanvas.height = 512;
  const sCtx = skyCanvas.getContext('2d');
  const sGrad = sCtx.createLinearGradient(0, 0, 0, 512);
  sGrad.addColorStop(0.0, '#1e3a6e');
  sGrad.addColorStop(0.32, '#3b6ca8');
  sGrad.addColorStop(0.54, '#e09f67');
  sGrad.addColorStop(0.68, '#f6c88a');
  sGrad.addColorStop(1.0, '#3a2d25');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 32, 512);
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(165, 24, 18),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
  );
  scene.add(skyDome);

  // Altın Güneş Diski
  const sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(12, 24),
    new THREE.MeshBasicMaterial({ color: '#fff3c4', fog: false })
  );
  sunDisc.position.set(78, 42, -92);
  sunDisc.lookAt(0, 0, 0);
  scene.add(sunDisc);

  // Zemin: Arnavut Kaldırımı Meydan
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.MeshStandardMaterial({
      map: cobbleTex.map,
      bumpMap: cobbleTex.bumpMap,
      bumpScale: 0.08,
      roughness: 0.9,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Merkez Meydan Mermer Halka Deseni
  const plazaRing = new THREE.Mesh(
    new THREE.RingGeometry(4.5, 13.2, 32),
    new THREE.MeshStandardMaterial({
      color: '#c9bba6',
      roughness: 0.85,
      side: THREE.DoubleSide,
    })
  );
  plazaRing.rotation.x = -Math.PI / 2;
  plazaRing.position.y = 0.015;
  plazaRing.receiveShadow = true;
  scene.add(plazaRing);

  const innerRing = new THREE.Mesh(
    new THREE.RingGeometry(13.2, 13.7, 32),
    new THREE.MeshStandardMaterial({ color: '#78695a', roughness: 0.9 })
  );
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.02;
  scene.add(innerRing);

  // =========================================================================
  // 2. BÜYÜK MEYDAN ÇEŞMESİ (0, 0) — III. AHMED ÇEŞMESİ ESİNTİLİ
  // =========================================================================
  const fountainGroup = new THREE.Group();
  scene.add(fountainGroup);

  // Sekizgen mermer basamak (çıkılabilir platform!)
  const fBase = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.45, 0.28, 8),
    marbleMat
  );
  fBase.position.y = 0.14;
  fBase.receiveShadow = true;
  fountainGroup.add(fBase);
  addBoxCollider(0, 0, 7.6, 7.6, 0, 0.28, { walkableTop: true });

  // Alt mermer gövde
  const fBodyLower = new THREE.Mesh(
    new THREE.CylinderGeometry(2.75, 2.85, 1.5, 8),
    marbleMat
  );
  fBodyLower.position.y = 1.03;
  fBodyLower.castShadow = true;
  fBodyLower.receiveShadow = true;
  fountainGroup.add(fBodyLower);

  // İznik çinili orta kuşak
  const fTileBand = new THREE.Mesh(
    new THREE.CylinderGeometry(2.78, 2.78, 1.55, 8),
    iznikMat
  );
  fTileBand.position.y = 2.55;
  fTileBand.castShadow = true;
  fountainGroup.add(fTileBand);
  addBoxCollider(0, 0, 5.2, 5.2, 0.28, 4.6, { tag: 'fountain' });

  // Geniş Osmanlı saçak çatısı
  const fEaves = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 4.55, 0.35, 8),
    woodWarmMat
  );
  fEaves.position.y = 3.5;
  fEaves.castShadow = true;
  fountainGroup.add(fEaves);

  const fRoof = new THREE.Mesh(
    new THREE.ConeGeometry(4.45, 1.25, 8),
    leadMat
  );
  fRoof.position.y = 4.28;
  fRoof.castShadow = true;
  fountainGroup.add(fRoof);

  // Merkez kubbe & altın alem
  const fCenterDome = new THREE.Mesh(
    new THREE.SphereGeometry(1.45, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
    leadMat
  );
  fCenterDome.position.y = 4.78;
  fountainGroup.add(fCenterDome);

  const makeAlem = (x, y, z, scale = 1) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.75, 8), goldMat);
    pole.position.y = 0.35;
    g.add(pole);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), goldMat);
    orb.position.y = 0.3;
    g.add(orb);
    const cres = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 14, Math.PI * 1.45), goldMat);
    cres.position.y = 0.74;
    cres.rotation.z = Math.PI * 0.75;
    g.add(cres);
    return g;
  };
  fountainGroup.add(makeAlem(0, 6.18, 0, 1.1));

  // 4 yönde yalak, pirinç lüle ve akan animasyonlu su!
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.78,
    roughness: 0.12,
  });

  [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].forEach((ang, idx) => {
    const dirX = Math.cos(ang);
    const dirZ = Math.sin(ang);

    const trough = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.75), marbleMat);
    trough.position.set(dirX * 3.05, 0.55, dirZ * 3.05);
    trough.rotation.y = -ang + Math.PI / 2;
    trough.castShadow = true;
    fountainGroup.add(trough);

    const pool = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 0.52), waterMat);
    pool.position.set(dirX * 3.05, 0.8, dirZ * 3.05);
    pool.rotation.y = -ang + Math.PI / 2;
    fountainGroup.add(pool);

    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.28, 8), goldMat);
    spout.position.set(dirX * 2.8, 1.38, dirZ * 2.8);
    spout.rotation.z = -dirX * (Math.PI / 2);
    spout.rotation.x = dirZ * (Math.PI / 2);
    fountainGroup.add(spout);

    const stream = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.048, 0.58, 8),
      waterMat
    );
    stream.position.set(dirX * 2.98, 1.08, dirZ * 2.98);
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

  const chestBody = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.56, 0.68), bronzeMat);
  chestBody.position.y = 0.28;
  chestBody.castShadow = true;
  chestGroup.add(chestBody);

  const chestBand = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.1, 0.72), goldMat);
  chestBand.position.y = 0.36;
  chestGroup.add(chestBand);

  const chestLid = new THREE.Group();
  chestLid.position.set(0, 0.56, -0.34);
  chestGroup.add(chestLid);
  const lidMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 1.05, 12, 1, false, 0, Math.PI),
    bronzeMat
  );
  lidMesh.rotation.z = Math.PI / 2;
  lidMesh.position.set(0, 0, 0.34);
  lidMesh.castShadow = true;
  chestLid.add(lidMesh);
  animated.chestLid = chestLid;

  const chestGlow = new THREE.Mesh(
    new THREE.RingGeometry(0.65, 0.85, 24),
    new THREE.MeshBasicMaterial({
      color: '#facc15',
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    })
  );
  chestGlow.rotation.x = -Math.PI / 2;
  chestGlow.position.y = 0.03;
  chestGroup.add(chestGlow);
  addBoxCollider(5.8, 2.2, 1.2, 0.9, 0, 0.9);

  // =========================================================================
  // 3. LALE KÜLLİYESİ CAMİİ, MİNARE, ŞADIRVAN & YÜKSEK KİTABE (-24, -22)
  // =========================================================================
  const mosqueGroup = new THREE.Group();
  mosqueGroup.position.set(-25, 0, -24);
  scene.add(mosqueGroup);

  const mMain = new THREE.Mesh(new THREE.BoxGeometry(14, 7.2, 13), stoneBrickMat);
  mMain.position.y = 3.6;
  mMain.castShadow = true;
  mMain.receiveShadow = true;
  mosqueGroup.add(mMain);
  addBoxCollider(-25, -24, 14.2, 13.2, 0, 9);

  // Büyük Kurşun Kubbe + Kasnak
  const mDrum = new THREE.Mesh(new THREE.CylinderGeometry(5.3, 5.5, 1.4, 20), stoneBrickMat);
  mDrum.position.y = 7.9;
  mosqueGroup.add(mDrum);

  const mDome = new THREE.Mesh(
    new THREE.SphereGeometry(5.35, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
    leadMat
  );
  mDome.position.y = 8.55;
  mDome.castShadow = true;
  mosqueGroup.add(mDome);
  mosqueGroup.add(makeAlem(0, 13.85, 0, 1.65));

  // Son Cemaat Yeri (Mermer sütunlu revak)
  [-4.5, -1.5, 1.5, 4.5].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.4, 12), marbleMat);
    col.position.set(cx, 2.2, 8.2);
    col.castShadow = true;
    mosqueGroup.add(col);
  });
  const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.45, 3.6), marbleMat);
  porticoRoof.position.set(0, 4.5, 7.8);
  mosqueGroup.add(porticoRoof);
  [-3.2, 0, 3.2].forEach((dx) => {
    const miniDome = new THREE.Mesh(
      new THREE.SphereGeometry(1.35, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      leadMat
    );
    miniDome.position.set(dx, 4.7, 7.8);
    mosqueGroup.add(miniDome);
  });

  // Zarif İnce Osmanlı Minaresi
  const minX = 8.2;
  const minZ = 4.6;
  const minBase = new THREE.Mesh(new THREE.BoxGeometry(2.3, 4.8, 2.3), stoneBrickMat);
  minBase.position.set(minX, 2.4, minZ);
  minBase.castShadow = true;
  mosqueGroup.add(minBase);
  addBoxCollider(-25 + minX, -24 + minZ, 2.5, 2.5, 0, 10);

  const minShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.92, 11.5, 16), marbleMat);
  minShaft.position.set(minX, 10.4, minZ);
  minShaft.castShadow = true;
  mosqueGroup.add(minShaft);

  const serefe = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 0.85, 0.85, 16), marbleMat);
  serefe.position.set(minX, 15.6, minZ);
  mosqueGroup.add(serefe);

  const minUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 3.2, 14), marbleMat);
  minUpper.position.set(minX, 17.5, minZ);
  mosqueGroup.add(minUpper);

  const kulah = new THREE.Mesh(new THREE.ConeGeometry(0.68, 4.0, 14), leadMat);
  kulah.position.set(minX, 21.1, minZ);
  mosqueGroup.add(kulah);
  mosqueGroup.add(makeAlem(minX, 23.0, minZ, 1.1));

  // Avlu Şadırvanı (-17, -14)
  const sadirvan = new THREE.Group();
  sadirvan.position.set(-17, 0, -14);
  scene.add(sadirvan);
  const sBasin = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.85, 0.9, 8), marbleMat);
  sBasin.position.y = 0.45;
  sBasin.castShadow = true;
  sadirvan.add(sBasin);
  const sCone = new THREE.Mesh(new THREE.ConeGeometry(2.35, 1.35, 8), leadMat);
  sCone.position.y = 3.55;
  sCone.castShadow = true;
  sadirvan.add(sCone);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 2.3, 8), marbleMat);
    p.position.set(Math.cos(a) * 1.6, 1.85, Math.sin(a) * 1.6);
    sadirvan.add(p);
  }
  addBoxCollider(-17, -14, 3.4, 3.4, 0, 4);

  // Yüksek Cami Kitabesi (-17.5, -18.5) — Yasir'in uzun boyuyla okuyacağı taş kitabe
  const kitabeGroup = new THREE.Group();
  kitabeGroup.position.set(
    WORLD_INTERACTABLES.cami_kitabe.x,
    0,
    WORLD_INTERACTABLES.cami_kitabe.z
  );
  scene.add(kitabeGroup);

  const kitabePillar = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.7, 0.55), marbleMat);
  kitabePillar.position.y = 1.35;
  kitabePillar.castShadow = true;
  kitabeGroup.add(kitabePillar);

  const kitabeTex = createSignTexture('1724 • LALE DEVRİ', 'SULTAN III. AHMED', '#14304a', '#fbbf24');
  const kitabePlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 0.52),
    new THREE.MeshStandardMaterial({ map: kitabeTex, roughness: 0.4 })
  );
  kitabePlaque.position.set(0, 2.1, 0.29);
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

  const turbeFrieze = new THREE.Mesh(new THREE.CylinderGeometry(4.48, 4.48, 0.6, 8), iznikMat);
  turbeFrieze.position.y = 4.6;
  turbeGroup.add(turbeFrieze);

  const turbeDome = new THREE.Mesh(
    new THREE.SphereGeometry(4.3, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
    leadMat
  );
  turbeDome.position.y = 4.85;
  turbeDome.castShadow = true;
  turbeGroup.add(turbeDome);
  turbeGroup.add(makeAlem(0, 9.1, 0, 1.25));

  // GİZLİ BAHÇE DUVARLARI & ALÇAK KEMER GEÇİDİ (X: 26.5..34.5, Z: -18.5..-12.5)
  // Batı duvarında (X = 26.5, Z = -15.5) Y = 0.95m yükseklikte ALÇAK KEMER!
  // Yalnızca 1.07m Zeynep eğilince (0.68m < 0.95m) geçebilir!
  const wallMat = stoneBrickMat;
  const makeWall = (cx, cz, w, d, h, minY = 0, tag = '') => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    mesh.position.set(cx, minY + h / 2, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    addBoxCollider(cx, cz, w, d, minY, minY + h, { tag });
  };

  // Arka (Doğu), Kuzey, Güney kapalı taş duvarlar
  makeWall(34.5, -15.5, 0.8, 6.8, 2.7); // Doğu duvarı
  makeWall(30.5, -18.8, 8.8, 0.8, 2.7); // Kuzey duvarı
  makeWall(30.5, -12.2, 8.8, 0.8, 2.7); // Güney duvarı

  // Batı duvarının sol ve sağ kanatları (ortada 2.2m genişliğinde kemer boşluğu!)
  makeWall(26.5, -17.55, 0.9, 1.9, 2.7);
  makeWall(26.5, -13.45, 0.9, 1.9, 2.7);

  // ALÇAK KEMER ÜST LENTOSU (minY = 0.95m -> Zeynep eğilerek geçer, Yasir takılır!)
  makeWall(26.5, -15.5, 0.95, 2.25, 1.75, 0.95, 'low_arch');

  // Alçak Kemer Tabela, Parlayan Fener & Süsleme
  const archSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 0.56),
    new THREE.MeshStandardMaterial({
      map: createSignTexture('ALÇAK KEMER', 'Yalnızca Eğilerek (C)', '#2e1065', '#c084fc'),
    })
  );
  archSign.position.set(25.98, 1.95, -15.5);
  archSign.rotation.y = -Math.PI / 2;
  scene.add(archSign);

  const archGlowLight = new THREE.PointLight('#c084fc', 1.8, 7);
  archGlowLight.position.set(25.5, 0.7, -15.5);
  scene.add(archGlowLight);
  animated.lanternLights.push({ light: archGlowLight, base: 1.8, phase: 2.1 });

  // Gizli Bahçe İçindeki 1. Zaman Parçası: ALTIN USTURLAB ÇARKI (31.4, -15.5)
  const relic1Pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.65, 8), marbleMat);
  relic1Pedestal.position.set(31.4, 0.325, -15.5);
  relic1Pedestal.castShadow = true;
  scene.add(relic1Pedestal);

  const usturlabMesh = new THREE.Group();
  usturlabMesh.position.set(31.4, 1.05, -15.5);
  const gearOuter = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 10, 20), goldMat);
  const gearInner = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 8, 16), goldMat);
  const gearCross = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.04, 0.04), goldMat);
  usturlabMesh.add(gearOuter, gearInner, gearCross);
  const r1Light = new THREE.PointLight('#fbbf24', 2.4, 7);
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

    const facTex = createOttomanHouseFacade(facadeColor, '#432818');
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ map: facTex, roughness: 0.85 })
    );
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    addBoxCollider(x, z, w + 0.2, d + 0.2, 0, h + 1);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 2.2, 4), roofMat);
    roof.position.y = h + 1.1;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    g.add(roof);

    // Ön tente (doğuya bakan)
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.14, d - 0.6),
      new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.9 })
    );
    awning.position.set(w / 2 + 1.1, 2.85, 0);
    awning.rotation.z = -0.22;
    awning.castShadow = true;
    g.add(awning);

    // Dükkan tabelası
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 0.95),
      new THREE.MeshStandardMaterial({
        map: createSignTexture(signTitle, signSub, '#1e293b', '#f59e0b'),
      })
    );
    sign.position.set(w / 2 + 0.08, 3.55, 0);
    sign.rotation.y = Math.PI / 2;
    g.add(sign);

    // Tezgah masası
    const counter = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, d - 1.6), woodWarmMat);
    counter.position.set(w / 2 + 0.7, 0.425, 0);
    counter.castShadow = true;
    g.add(counter);
    addBoxCollider(x + w / 2 + 0.7, z, 1.1, d - 1.6, 0, 0.9);

    return g;
  };

  // Aktar Şifa Hatun Dükkanı (-29, 3)
  const aktarShop = buildShop(-29, 3, 6.2, 8.2, 5.2, '#b7895c', '#15803d', 'AKTAR ŞİFA HATUN', 'Baharat • Gül • Şifa');
  // Renkli baharat tepecikleri
  const spiceColors = ['#eab308', '#dc2626', '#f97316', '#84cc16', '#9333ea'];
  spiceColors.forEach((col, i) => {
    const bowl = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.34, 10),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.95 })
    );
    bowl.position.set(3.8, 1.0, -2.2 + i * 1.1);
    aktarShop.add(bowl);
  });

  // Sahaf Nuri Efendi & Muvakkithane (-29, 14)
  const sahafShop = buildShop(-29, 14, 6.2, 8.4, 5.4, '#8b6f5c', '#1d4ed8', 'SAHAF NURİ EFENDİ', 'Yazmalar • Muvakkithane');
  // Kitap yığınları & pirinç saat küresi
  for (let b = 0; b < 5; b += 1) {
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.14, 0.32),
      new THREE.MeshStandardMaterial({ color: b % 2 === 0 ? '#7f1d1d' : '#1e3a8a', roughness: 0.8 })
    );
    book.position.set(3.8, 0.92 + b * 0.14, -1.5);
    book.rotation.y = b * 0.15;
    sahafShop.add(book);
  }
  const brassAstrolabeDecor = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 16), goldMat);
  brassAstrolabeDecor.position.set(3.8, 1.25, 1.4);
  sahafShop.add(brassAstrolabeDecor);

  // Kumaş & Oya Tezgahı (Emine Teyze, -17.5, 15.2)
  const oyaStall = new THREE.Group();
  oyaStall.position.set(-17.8, 0, 15.2);
  scene.add(oyaStall);
  const oyaTable = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.85, 1.5), woodWarmMat);
  oyaTable.position.y = 0.425;
  oyaTable.castShadow = true;
  oyaStall.add(oyaTable);
  addBoxCollider(-17.8, 15.2, 2.9, 1.6, 0, 1.0);

  const carpetDisplay = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 1.4),
    new THREE.MeshStandardMaterial({ map: carpetTex, side: THREE.DoubleSide })
  );
  carpetDisplay.position.set(0, 0.88, 0);
  carpetDisplay.rotation.x = -Math.PI / 2;
  oyaStall.add(carpetDisplay);

  // Tezgah gölgeliği & rengarenk kumaş topları
  [[-1.25, -0.65], [1.25, -0.65], [-1.25, 0.65], [1.25, 0.65]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.5, 8), woodDarkMat);
    post.position.set(px, 1.25, pz);
    oyaStall.add(post);
  });
  const oyaCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.12, 2.0),
    new THREE.MeshStandardMaterial({ color: '#be185d', roughness: 0.9 })
  );
  oyaCanopy.position.y = 2.52;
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

    // Alt taş zemin kat
    const groundFloor = new THREE.Mesh(new THREE.BoxGeometry(w, 3.0, d), stoneBrickMat);
    groundFloor.position.y = 1.5;
    groundFloor.castShadow = true;
    groundFloor.receiveShadow = true;
    g.add(groundFloor);

    // Çıkmalı ahşap üst kat (CUMBA!)
    const upperTex = createOttomanHouseFacade(color1, '#3b2314');
    const upperFloor = new THREE.Mesh(
      new THREE.BoxGeometry(w + 1.1, 3.4, d + 0.6),
      new THREE.MeshStandardMaterial({ map: upperTex, roughness: 0.82 })
    );
    upperFloor.position.y = 4.7;
    upperFloor.castShadow = true;
    upperFloor.receiveShadow = true;
    g.add(upperFloor);

    // Eliböğründe ahşap cumba destekleri
    [-d * 0.32, 0, d * 0.32].forEach((bz) => {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 0.18), woodDarkMat);
      brace.position.set(-w / 2 - 0.22, 2.78, bz);
      brace.rotation.z = 0.62;
      g.add(brace);
    });

    // Kiremit kırma çatı
    const kRoof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.84, 2.5, 4), roofMat);
    kRoof.position.y = 7.65;
    kRoof.rotation.y = Math.PI / 4;
    kRoof.castShadow = true;
    g.add(kRoof);

    // Çatı bacası
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.4, 0.65), stoneBrickMat);
    chimney.position.set(1.2, 8.2, 0.8);
    g.add(chimney);

    const colW = Math.abs(Math.cos(rotY)) > 0.5 ? w + 0.4 : d + 0.4;
    const colD = Math.abs(Math.cos(rotY)) > 0.5 ? d + 0.4 : w + 0.4;
    addBoxCollider(x, z, colW, colD, 0, 8.5);

    if (color2) {
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 0.14, d - 0.8),
        new THREE.MeshStandardMaterial({ color: color2, roughness: 0.9 })
      );
      awning.position.set(-w / 2 - 1.1, 2.7, 0);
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
    })
  );
  kahveSign.position.set(-3.7, 3.2, 0);
  kahveSign.rotation.y = -Math.PI / 2;
  kahveKonak.add(kahveSign);

  // Kahvehane dış masa ve ahşap tabureleri
  [
    [20.2, 0.8],
    [20.5, 3.8],
    [17.8, 2.4],
  ].forEach(([tx, tz]) => {
    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.48, 0.68, 10), woodWarmMat);
    tbl.position.set(tx, 0.34, tz);
    tbl.castShadow = true;
    scene.add(tbl);
    addBoxCollider(tx, tz, 1.0, 1.0, 0, 0.72, { walkableTop: true });

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.14, 8), goldMat);
    cup.position.set(tx, 0.75, tz);
    scene.add(cup);
  });

  // Konak #2: Kiremit Kırmızısı Cumbalı Konak (29, 16) + YASİR'İN SANDIK TIRMANMA SUNDURMASI!
  buildCumbaliKonak(29.2, 16.5, 7.4, 9.6, '#b8533b', null, 0);

  // Tırmanma Sandığı #1 (Y: 0 -> 0.78m)
  const crate1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.78, 1.6), crateMat);
  crate1.position.set(21.8, 0.39, 12.2);
  crate1.castShadow = true;
  crate1.receiveShadow = true;
  scene.add(crate1);
  addBoxCollider(21.8, 12.2, 1.6, 1.6, 0, 0.78, { walkableTop: true, tag: 'crate' });

  // Tırmanma Sandığı #2 (Y: 0 -> 1.48m)
  const crate2 = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.48, 1.65), crateMat);
  crate2.position.set(22.2, 0.74, 14.1);
  crate2.castShadow = true;
  crate2.receiveShadow = true;
  scene.add(crate2);
  addBoxCollider(22.2, 14.1, 1.65, 1.65, 0, 1.48, { walkableTop: true, tag: 'crate' });

  // Yüksek Ahşap Sundurma Platformu (Y: 2.15m)
  const awningDeck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, 3.8), woodWarmMat);
  awningDeck.position.set(23.6, 2.03, 16.8);
  awningDeck.castShadow = true;
  awningDeck.receiveShadow = true;
  scene.add(awningDeck);
  addBoxCollider(23.6, 16.8, 3.4, 3.8, 1.9, 2.15, { walkableTop: true, tag: 'awning' });

  // Sundurma ahşap direkleri
  [
    [22.1, 15.1],
    [22.1, 18.5],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 2.0, 8), woodDarkMat);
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
  const sgTube1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 0.52, 12), goldMat);
  sgTube1.rotation.z = Math.PI / 2.6;
  const sgLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.088, 0.06, 12),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 0.7 })
  );
  sgLens.position.set(0.24, 0.08, 0);
  sgLens.rotation.z = Math.PI / 2.6;
  const sgLight = new THREE.PointLight('#fde047', 2.2, 6);
  spyglassGroup.add(sgTube1, sgLens, sgLight);
  scene.add(spyglassGroup);
  animated.floatingRelics.durbun_shelf = spyglassGroup;

  // Mahalle çevresini zenginleştiren diğer Cumbalı Osmanlı Evleri
  buildCumbaliKonak(-29, 26, 7.0, 8.8, '#5f8575', '#b45309', Math.PI);
  buildCumbaliKonak(28, 28, 7.2, 8.6, '#5c729c', '#0f766e', 0);
  buildCumbaliKonak(0, -31, 9.6, 6.8, '#c98a55', '#7c2d12', Math.PI / 2);

  // =========================================================================
  // 7. KESTANECİ İDRİS'İN SEYYAR KESTANE ARABASI (-8.5, 13.8)
  // =========================================================================
  const cartGroup = new THREE.Group();
  cartGroup.position.set(-8.6, 0, 13.8);
  cartGroup.rotation.y = 0.55;
  scene.add(cartGroup);

  const cartBody = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.9, 1.05), woodWarmMat);
  cartBody.position.y = 0.82;
  cartBody.castShadow = true;
  cartGroup.add(cartBody);

  // İki büyük ahşap tekerlek
  [-0.56, 0.56].forEach((wz) => {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.055, 8, 16), woodDarkMat);
    wheel.position.set(0, 0.42, wz);
    wheel.castShadow = true;
    cartGroup.add(wheel);
  });

  // Kızgın köz ocağı & kavrulmuş kestaneler
  const embers = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.14, 0.72),
    new THREE.MeshStandardMaterial({
      color: '#ea580c',
      emissive: '#f97316',
      emissiveIntensity: 1.4,
    })
  );
  embers.position.set(-0.2, 1.32, 0);
  cartGroup.add(embers);

  const emberLight = new THREE.PointLight('#ff6b2b', 2.4, 8);
  emberLight.position.set(-0.2, 1.65, 0);
  cartGroup.add(emberLight);
  animated.lanternLights.push({ light: emberLight, base: 2.4, phase: 0.7 });

  const chestnutMat = new THREE.MeshStandardMaterial({ color: '#3b1908', roughness: 0.55 });
  for (let k = 0; k < 10; k += 1) {
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), chestnutMat);
    nut.position.set(-0.45 + (k % 5) * 0.14, 1.4, -0.18 + Math.floor(k / 5) * 0.25);
    cartGroup.add(nut);
  }

  // Kestane arabası kırmızı-beyaz tente & direkleri
  [[-0.8, -0.46], [0.8, -0.46], [-0.8, 0.46], [0.8, 0.46]].forEach(([px, pz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.25, 6), goldMat);
    pole.position.set(px, 1.85, pz);
    cartGroup.add(pole);
  });
  const cartRoof = new THREE.Mesh(
    new THREE.ConeGeometry(1.38, 0.55, 4),
    new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.88 })
  );
  cartRoof.position.y = 2.65;
  cartRoof.rotation.y = Math.PI / 4;
  cartRoof.castShadow = true;
  cartGroup.add(cartRoof);

  // Yükselen duman parçacıkları
  const smokeMat = new THREE.MeshBasicMaterial({
    color: '#e2e8f0',
    transparent: true,
    opacity: 0.35,
  });
  for (let s = 0; s < 6; s += 1) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), smokeMat.clone());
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

  // Taş basamak platformu
  const pFloor = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.0, 0.32, 16), marbleMat);
  pFloor.position.y = 0.16;
  pFloor.receiveShadow = true;
  portalGroup.add(pFloor);
  addBoxCollider(0, 34, 8.8, 8.8, 0, 0.32, { walkableTop: true });

  // İki dev antik taş sütun + kemer halkası
  [-2.4, 2.4].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.15, 5.2, 1.25), stoneBrickMat);
    pillar.position.set(px, 2.75, 0);
    pillar.castShadow = true;
    portalGroup.add(pillar);
    addBoxCollider(px, 34, 1.2, 1.3, 0, 5.5);
  });

  const archRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.4, 0.46, 12, 24, Math.PI),
    stoneBrickMat
  );
  archRing.position.set(0, 4.9, 0);
  archRing.castShadow = true;
  portalGroup.add(archRing);

  // 3 Yadigar Yuvası (Usturlab, Pusula, Lale Mührü toplandıkça altın-turkuaz yanar!)
  [
    [-2.4, 2.3, 0.68],
    [0, 7.25, 0.42],
    [2.4, 2.3, 0.68],
  ].forEach(([sx, sy, sz]) => {
    const sockMat = new THREE.MeshStandardMaterial({
      color: '#334155',
      emissive: '#0284c7',
      emissiveIntensity: 0.25,
      metalness: 0.6,
      roughness: 0.3,
    });
    const sock = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), sockMat);
    sock.position.set(sx, sy, sz);
    portalGroup.add(sock);
    animated.portalSockets.push(sock);
  });

  // Parıldayan Zaman Girdabı (başta sönük, 3 parça ile açılınca büyüyüp parlar!)
  const vortexGroup = new THREE.Group();
  vortexGroup.position.set(0, 3.0, 0);
  portalGroup.add(vortexGroup);

  const vortexDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.15, 32),
    new THREE.MeshBasicMaterial({
      color: '#2dd4bf',
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
    })
  );
  const vortexRing1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.85, 0.08, 10, 32),
    new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.45 })
  );
  const vortexRing2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.25, 0.06, 10, 28),
    new THREE.MeshBasicMaterial({ color: '#facc15', transparent: true, opacity: 0.55 })
  );
  vortexGroup.add(vortexDisc, vortexRing1, vortexRing2);
  animated.portalVortex = { group: vortexGroup, disc: vortexDisc, ring1: vortexRing1, ring2: vortexRing2 };

  const portalLight = new THREE.PointLight('#2dd4bf', 1.8, 12);
  portalLight.position.set(0, 3.0, 1.2);
  portalGroup.add(portalLight);
  animated.portalLight = portalLight;

  // =========================================================================
  // 9. DOĞA, ULU ÇINAR, SELVİLER, LALE TARHLARI, SOKAK FENERLERİ & MARTILAR
  // =========================================================================
  // Ulu Çınar Ağacı (-9.5, -7.5)
  const cinar = new THREE.Group();
  cinar.position.set(-9.5, 0, -7.5);
  scene.add(cinar);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.92, 4.4, 10),
    new THREE.MeshStandardMaterial({ color: '#5b402a', roughness: 0.95 })
  );
  trunk.position.y = 2.2;
  trunk.castShadow = true;
  cinar.add(trunk);
  addBoxCollider(-9.5, -7.5, 1.5, 1.5, 0, 4.5);

  const leafMat = new THREE.MeshStandardMaterial({ color: '#2d6a36', roughness: 0.88 });
  const leafLightMat = new THREE.MeshStandardMaterial({ color: '#4d8b3e', roughness: 0.86 });
  [
    [0, 5.8, 0, 2.8],
    [-2.0, 5.1, 1.1, 2.1],
    [2.1, 5.3, -0.9, 2.2],
    [0.8, 6.6, 1.5, 1.9],
    [-1.4, 6.2, -1.6, 2.0],
  ].forEach(([lx, ly, lz, r], idx) => {
    const foliage = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r, 1),
      idx % 2 === 0 ? leafMat : leafLightMat
    );
    foliage.position.set(lx, ly, lz);
    foliage.castShadow = true;
    cinar.add(foliage);
  });

  // Çınar altı ahşap sedir bankı
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.45, 0.72), woodWarmMat);
  bench.position.set(-7.6, 0.225, -5.8);
  bench.rotation.y = -0.65;
  bench.castShadow = true;
  scene.add(bench);
  addBoxCollider(-7.6, -5.8, 1.9, 1.2, 0, 0.5, { walkableTop: true });

  // İnce uzun İstanbul Selvi Ağaçları (Türbe, Cami & Zaman Geçidi etrafında)
  const cypressMat = new THREE.MeshStandardMaterial({ color: '#1b4332', roughness: 0.9 });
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
    const h = 6.2 + (idx % 3) * 1.4;
    const tr = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.26, 1.4, 7),
      woodDarkMat
    );
    tr.position.set(cx, 0.7, cz);
    scene.add(tr);

    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.95, h, 9), cypressMat);
    cone.position.set(cx, 1.2 + h / 2, cz);
    cone.castShadow = true;
    scene.add(cone);
    addBoxCollider(cx, cz, 1.1, 1.1, 0, 4);
  });

  // Lale Devri Çiçek Tarhları (Kırmızı, Altın Sarı & Pembe Laleler)
  const tulipColors = ['#dc2626', '#f59e0b', '#ec4899', '#ef4444'];
  const stemMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.9 });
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
    const bed = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.25, 0.16, 12),
      new THREE.MeshStandardMaterial({ color: '#4c3424', roughness: 0.95 })
    );
    bed.position.set(bx, 0.08, bz);
    scene.add(bed);

    for (let t = 0; t < 7; t += 1) {
      const ang = (t / 7) * Math.PI * 2;
      const rad = t === 0 ? 0 : 0.65;
      const tGroup = new THREE.Group();
      tGroup.position.set(bx + Math.cos(ang) * rad, 0.16, bz + Math.sin(ang) * rad);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.34, 5), stemMat);
      stem.position.y = 0.17;
      const cup = new THREE.Mesh(
        new THREE.ConeGeometry(0.075, 0.15, 6),
        new THREE.MeshStandardMaterial({
          color: tulipColors[(bedIdx + t) % tulipColors.length],
          roughness: 0.5,
        })
      );
      cup.rotation.x = Math.PI;
      cup.position.y = 0.36;
      tGroup.add(stem, cup);
      scene.add(tGroup);
      animated.tulips.push({ group: tGroup, phase: bedIdx * 0.7 + t * 0.5 });
    }
  });

  // Osmanlı Sokak Fenerleri (Sıcak titreşen kehribar ışıklarla)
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
  const ironMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.75, roughness: 0.4 });
  const glassGlowMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: '#f59e0b',
    emissiveIntensity: 1.5,
  });
  lanternPositions.forEach(([lx, lz], i) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.6, 8), ironMat);
    pole.position.set(lx, 1.8, lz);
    pole.castShadow = true;
    scene.add(pole);

    const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), glassGlowMat);
    lamp.position.set(lx, 3.68, lz);
    scene.add(lamp);

    if (i < 5) {
      const pt = new THREE.PointLight('#ffb74d', 1.7, 13);
      pt.position.set(lx, 3.65, lz);
      scene.add(pt);
      animated.lanternLights.push({ light: pt, base: 1.7, phase: i * 1.1 });
    }
    addBoxCollider(lx, lz, 0.4, 0.4, 0, 3.8);
  });

  // Mahalle Dış Taş Çevre Duvarları (Dünyayı organik ve tarihi şekilde sınırlar)
  const perimMat = stoneBrickMat;
  [
    [0, -39, 92, 1.4, 3.2],
    [0, 41, 92, 1.4, 3.2],
    [-44, 1, 1.4, 82, 3.2],
    [44, 1, 1.4, 82, 3.2],
  ].forEach(([wx, wz, ww, wd, wh]) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, wd), perimMat);
    wall.position.set(wx, wh / 2, wz);
    scene.add(wall);
  });

  // Gökyüzünde süzülen İstanbul Martıları!
  const gullMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.6 });
  for (let m = 0; m < 6; m += 1) {
    const gull = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.45, 6), gullMat);
    body.rotation.x = Math.PI / 2;
    const lw = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 0.16), gullMat);
    lw.position.x = -0.28;
    const rw = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 0.16), gullMat);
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
