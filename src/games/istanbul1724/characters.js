import * as THREE from 'three';
import {
  createFaceTexture,
  createZeynepFloralDressTexture,
} from './textures.js';

function createNameSprite(label, accentColor = '#fde047') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 72;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
  ctx.beginPath();
  ctx.roundRect(14, 10, 228, 52, 26);
  ctx.fill();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(14, 10, 228, 52, 26);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 37);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.25, 0.35, 1);
  return sprite;
}

/**
 * Yasir (14 yaş, 1.66 m, 53 kg):
 * - Kıvırcık/dalgalı koyu kahverengi-siyah saç ve alın perçemi
 * - Yuvarlak siyah/kaplumbağa desenli gözlük
 * - Koyu haki-yeşil bisiklet yaka tişört, koyu lacivert pantolon, modern spor ayakkabı
 */
export function buildYasirCharacter() {
  const root = new THREE.Group();
  root.name = 'yasir';

  const skinMat = new THREE.MeshStandardMaterial({ color: '#e6b894', roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: '#2f3d29', roughness: 0.82 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.85 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.6 });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#1a1310', roughness: 0.9 });
  const frameMat = new THREE.MeshStandardMaterial({
    color: '#1c1917',
    roughness: 0.25,
    metalness: 0.45,
  });
  const lensMat = new THREE.MeshStandardMaterial({
    color: '#e0f2fe',
    transparent: true,
    opacity: 0.32,
    roughness: 0.08,
    metalness: 0.25,
  });

  const hips = new THREE.Group();
  const baseHipY = 0.82;
  hips.position.y = baseHipY;
  root.add(hips);

  // Kalça / kemer bölgesi
  const pelvis = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.14, 0.19),
    pantsMat
  );
  pelvis.castShadow = true;
  hips.add(pelvis);

  // Gövde (ince 53kg yapı, haki-yeşil tişört)
  const torso = new THREE.Group();
  torso.position.y = 0.07;
  hips.add(torso);

  const chest = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.48, 0.21),
    shirtMat
  );
  chest.position.y = 0.24;
  chest.castShadow = true;
  chest.receiveShadow = true;
  torso.add(chest);

  // Sırtında küçük modern bez çanta (tarihi mahallede dikkat çeken detay)
  const bagMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.8 });
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.09), bagMat);
  bag.position.set(0, 0.25, -0.14);
  bag.castShadow = true;
  torso.add(bag);

  // Boyun ve Baş
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.058, 0.09, 10),
    skinMat
  );
  neck.position.y = 0.51;
  torso.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.65;
  torso.add(headGroup);

  const headMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.125, 18, 16),
    skinMat
  );
  headMesh.scale.set(0.94, 1.05, 0.96);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Yüz paneli (ön yüzde gözler, kaşlar, gülümseme)
  const faceTex = createFaceTexture({
    skinColor: '#e6b894',
    eyeColor: '#231710',
    blush: false,
    smile: 0.65,
  });
  const facePlane = new THREE.Mesh(
    new THREE.SphereGeometry(0.126, 18, 16, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.24, Math.PI * 0.56),
    new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.72 })
  );
  facePlane.rotation.y = Math.PI * 0.5;
  facePlane.scale.set(0.94, 1.05, 0.96);
  headGroup.add(facePlane);

  // Kulaklar
  [-0.115, 0.115].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), skinMat);
    ear.position.set(ex, -0.005, -0.005);
    ear.scale.set(0.6, 1.1, 0.8);
    headGroup.add(ear);
  });

  // Yasir'in karakteristik kıvırcık/dalgalı koyu saç kümesi (arkaya eğik taç + alın perçemi)
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.132, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.54),
    hairMat
  );
  hairCap.position.set(0, 0.012, -0.016);
  hairCap.rotation.x = -0.38;
  hairCap.castShadow = true;
  headGroup.add(hairCap);

  const curlPositions = [
    [-0.072, 0.105, 0.078],
    [-0.028, 0.118, 0.088],
    [0.028, 0.116, 0.088],
    [0.072, 0.103, 0.076],
    [-0.098, 0.075, 0.032],
    [0.098, 0.075, 0.032],
    [-0.052, 0.136, 0.025],
    [0.048, 0.137, 0.018],
    [0.0, 0.144, -0.022],
    [-0.082, 0.088, -0.062],
    [0.082, 0.088, -0.062],
    [0.0, 0.058, -0.106],
  ];
  curlPositions.forEach(([cx, cy, cz], idx) => {
    const curl = new THREE.Mesh(
      new THREE.SphereGeometry(0.034 + (idx % 3) * 0.005, 8, 8),
      hairMat
    );
    curl.position.set(cx, cy, cz);
    headGroup.add(curl);
  });

  // Yasir'in ikonik yuvarlak koyu çerçeveli gözlüğü!
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.006, 0.128);
  headGroup.add(glassesGroup);

  [-0.043, 0.043].forEach((gx) => {
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.033, 0.0046, 8, 20),
      frameMat
    );
    rim.position.x = gx;
    glassesGroup.add(rim);

    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.031, 16), lensMat);
    lens.position.set(gx, 0, -0.001);
    glassesGroup.add(lens);
  });

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.006, 0.006), frameMat);
  bridge.position.set(0, 0.006, 0);
  glassesGroup.add(bridge);

  [-0.076, 0.076].forEach((tx) => {
    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.006, 0.125), frameMat);
    temple.position.set(tx, 0.005, -0.064);
    glassesGroup.add(temple);
  });

  // Kollar (kısa kollu tişört + önkol + el)
  const makeArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.23, 0.43, 0);
    torso.add(shoulder);

    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.044, 0.18, 10),
      shirtMat
    );
    sleeve.position.y = -0.08;
    sleeve.castShadow = true;
    shoulder.add(sleeve);

    const lowerArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.032, 0.34, 10),
      skinMat
    );
    lowerArm.position.y = -0.32;
    lowerArm.castShadow = true;
    shoulder.add(lowerArm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), skinMat);
    hand.position.y = -0.5;
    shoulder.add(hand);

    return shoulder;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Bacaklar (üst bacak, alt bacak, spor ayakkabı)
  const makeLeg = (side) => {
    const hipJoint = new THREE.Group();
    hipJoint.position.set(side * 0.095, -0.04, 0);
    hips.add(hipJoint);

    const upperLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.052, 0.4, 10),
      pantsMat
    );
    upperLeg.position.y = -0.2;
    upperLeg.castShadow = true;
    hipJoint.add(upperLeg);

    const kneeJoint = new THREE.Group();
    kneeJoint.position.y = -0.4;
    hipJoint.add(kneeJoint);

    const lowerLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.042, 0.35, 10),
      pantsMat
    );
    lowerLeg.position.y = -0.175;
    lowerLeg.castShadow = true;
    kneeJoint.add(lowerLeg);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.065, 0.2), shoeMat);
    shoe.position.set(0, -0.35, 0.045);
    shoe.castShadow = true;
    kneeJoint.add(shoe);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.02, 0.206), soleMat);
    sole.position.set(0, -0.382, 0.045);
    kneeJoint.add(sole);

    return { hipJoint, kneeJoint };
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  const marker = createNameSprite('Yasir (1.66m)', '#22c55e');
  marker.position.y = 1.92;
  root.add(marker);

  return {
    root,
    hips,
    baseHipY,
    torso,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    marker,
    pigtails: [],
    height: 1.66,
  };
}

/**
 * Zeynep (10 yaş, 1.07 m, 33 kg):
 * - Ortadan ayrılmış düz koyu saç ve iki yandan bağlı at kuyruğu (pigtails)
 * - Minik pembe/beyaz çiçek desenli siyah diz boyu elbise
 * - Üstünde önü açık pastel açık mavi örme hırka
 * - Siyah tayt ve beyaz tabanlı siyah cırt cırtlı spor ayakkabı
 */
export function buildZeynepCharacter() {
  const root = new THREE.Group();
  root.name = 'zeynep';

  const skinMat = new THREE.MeshStandardMaterial({ color: '#edc19e', roughness: 0.72 });
  const dressTex = createZeynepFloralDressTexture();
  const dressMat = new THREE.MeshStandardMaterial({
    map: dressTex,
    roughness: 0.84,
  });
  const cardiganMat = new THREE.MeshStandardMaterial({
    color: '#a3bdd2',
    roughness: 0.9,
  });
  const tightsMat = new THREE.MeshStandardMaterial({ color: '#111318', roughness: 0.88 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.6 });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#161110', roughness: 0.85 });
  const tieMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.6 });

  const hips = new THREE.Group();
  const baseHipY = 0.5;
  hips.position.y = baseHipY;
  root.add(hips);

  // Çiçekli siyah elbisenin etek kısmı (konik zarif kesim)
  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.185, 0.26, 16),
    dressMat
  );
  skirt.position.y = -0.06;
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  hips.add(skirt);

  // Üst gövde
  const torso = new THREE.Group();
  torso.position.y = 0.05;
  hips.add(torso);

  // İçteki çiçekli siyah elbise üstü
  const bodice = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.3, 0.145),
    dressMat
  );
  bodice.position.y = 0.15;
  bodice.castShadow = true;
  torso.add(bodice);

  // Açık mavi örme hırka (sırt + iki ön kanat)
  const cardBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.29, 0.06),
    cardiganMat
  );
  cardBack.position.set(0, 0.15, -0.055);
  cardBack.castShadow = true;
  torso.add(cardBack);

  [-0.088, 0.088].forEach((cx) => {
    const flap = new THREE.Mesh(
      new THREE.BoxGeometry(0.085, 0.29, 0.155),
      cardiganMat
    );
    flap.position.set(cx, 0.15, 0.005);
    flap.castShadow = true;
    torso.add(flap);
  });

  // Boyun & Baş
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.042, 0.065, 10),
    skinMat
  );
  neck.position.y = 0.325;
  torso.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.435;
  torso.add(headGroup);

  const headMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.105, 18, 16),
    skinMat
  );
  headMesh.scale.set(0.95, 1.03, 0.96);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Zeynep'in güler yüzü
  const faceTex = createFaceTexture({
    skinColor: '#edc19e',
    eyeColor: '#1f1410',
    blush: true,
    smile: 1.0,
  });
  const facePlane = new THREE.Mesh(
    new THREE.SphereGeometry(0.106, 18, 16, -Math.PI * 0.35, Math.PI * 0.7, Math.PI * 0.24, Math.PI * 0.56),
    new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.72 })
  );
  facePlane.rotation.y = Math.PI * 0.5;
  facePlane.scale.set(0.95, 1.03, 0.96);
  headGroup.add(facePlane);

  // Ortadan ayrılmış düz koyu saç tacı (yüzü tamamen açık bırakacak şekilde arkaya eğik)
  const hairBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.111, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairBack.position.set(0, 0.01, -0.015);
  hairBack.rotation.x = -0.38;
  hairBack.castShadow = true;
  headGroup.add(hairBack);

  // Ortadan ayrık iki ince şakak saç bandı
  [-1, 1].forEach((side) => {
    const templeBand = new THREE.Mesh(
      new THREE.SphereGeometry(0.038, 10, 8),
      hairMat
    );
    templeBand.scale.set(0.85, 1.25, 0.65);
    templeBand.position.set(side * 0.075, 0.065, 0.042);
    headGroup.add(templeBand);
  });

  // İki yandan bağlı kuyruklar (fotoğraftaki gibi üstte minik tokalar + omuza düşen kuyruklar)
  const pigtails = [];
  [-1, 1].forEach((side) => {
    const topClip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), hairMat);
    topClip.position.set(side * 0.062, 0.095, -0.015);
    headGroup.add(topClip);

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.005, 6, 12), tieMat);
    band.position.set(side * 0.095, -0.025, -0.04);
    band.rotation.y = Math.PI * 0.5;
    headGroup.add(band);

    const tailPivot = new THREE.Group();
    tailPivot.position.set(side * 0.098, -0.028, -0.042);
    headGroup.add(tailPivot);

    const tailMesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.032, 0.17, 10),
      hairMat
    );
    tailMesh.position.set(side * 0.012, -0.08, -0.01);
    tailMesh.rotation.z = side * 0.14;
    tailMesh.castShadow = true;
    tailPivot.add(tailMesh);

    pigtails.push({ pivot: tailPivot, side });
  });

  // Kollar (uzun kollu açık mavi hırka kolları + eller)
  const makeArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.16, 0.27, 0);
    torso.add(shoulder);

    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.03, 0.29, 10),
      cardiganMat
    );
    sleeve.position.y = -0.145;
    sleeve.castShadow = true;
    shoulder.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.027, 10, 10), skinMat);
    hand.position.y = -0.305;
    shoulder.add(hand);

    return shoulder;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Bacaklar (siyah tayt + siyah spor ayakkabı)
  const makeLeg = (side) => {
    const hipJoint = new THREE.Group();
    hipJoint.position.set(side * 0.065, -0.05, 0);
    hips.add(hipJoint);

    const upperLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.035, 0.22, 10),
      tightsMat
    );
    upperLeg.position.y = -0.11;
    upperLeg.castShadow = true;
    hipJoint.add(upperLeg);

    const kneeJoint = new THREE.Group();
    kneeJoint.position.y = -0.22;
    hipJoint.add(kneeJoint);

    const lowerLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.029, 0.2, 10),
      tightsMat
    );
    lowerLeg.position.y = -0.1;
    lowerLeg.castShadow = true;
    kneeJoint.add(lowerLeg);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.048, 0.145), shoeMat);
    shoe.position.set(0, -0.205, 0.03);
    shoe.castShadow = true;
    kneeJoint.add(shoe);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.015, 0.15), soleMat);
    sole.position.set(0, -0.23, 0.03);
    kneeJoint.add(sole);

    return { hipJoint, kneeJoint };
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  const marker = createNameSprite('Zeynep (1.07m)', '#38bdf8');
  marker.position.y = 1.32;
  root.add(marker);

  return {
    root,
    hips,
    baseHipY,
    torso,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    marker,
    pigtails,
    height: 1.07,
  };
}

/**
 * 1700'ler Osmanlı Mahalle Sakini / Esnafı / Seyyar Satıcısı 3B Modeli
 */
export function buildOttomanNpc(npcDef) {
  const { appearance, name, hasSherbetTank, hasSimitTray } = npcDef;
  const hScale = (appearance.height || 1.7) / 1.7;

  const root = new THREE.Group();
  root.name = `npc_${npcDef.id}`;

  const skinMat = new THREE.MeshStandardMaterial({ color: '#e0b088', roughness: 0.76 });
  const robeMat = new THREE.MeshStandardMaterial({ color: appearance.robeColor, roughness: 0.85 });
  const vestMat = new THREE.MeshStandardMaterial({ color: appearance.vestColor, roughness: 0.8 });
  const sashMat = new THREE.MeshStandardMaterial({ color: appearance.sashColor, roughness: 0.72 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#3b1f14', roughness: 0.75 });

  const body = new THREE.Group();
  body.scale.setScalar(hScale);
  root.add(body);

  // Uzun kaftan / entari alt kısmı
  const lowerRobe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.27, 0.92, 12),
    robeMat
  );
  lowerRobe.position.y = 0.48;
  lowerRobe.castShadow = true;
  lowerRobe.receiveShadow = true;
  body.add(lowerRobe);

  // Kuşak (bel bağı)
  const sash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.215, 0.215, 0.14, 12),
    sashMat
  );
  sash.position.y = 0.94;
  body.add(sash);

  // Üst gövde & işlemeli yelek
  const upperTorso = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.44, 0.24),
    vestMat
  );
  upperTorso.position.y = 1.18;
  upperTorso.castShadow = true;
  body.add(upperTorso);

  // Ayakkabı (yemeni)
  [-0.1, 0.1].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.2), shoeMat);
    foot.position.set(fx, 0.03, 0.05);
    body.add(foot);
  });

  // Kollar
  const makeArm = (side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.25, 1.34, 0);
    body.add(arm);

    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.048, 0.46, 10),
      robeMat
    );
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    arm.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), skinMat);
    hand.position.y = -0.47;
    arm.add(hand);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Baş & 1700'ler Sarık / Yazma
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.54;
  body.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 14), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  const faceTex = createFaceTexture({
    skinColor: '#e0b088',
    beard: Boolean(appearance.beard),
    blush: appearance.gender === 'female',
    smile: 0.75,
  });
  const faceShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.136, 16, 14, -Math.PI * 0.35, Math.PI * 0.7, Math.PI * 0.22, Math.PI * 0.58),
    new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.75 })
  );
  faceShell.rotation.y = Math.PI * 0.5;
  headGroup.add(faceShell);

  if (appearance.gender === 'female') {
    const scarfMat = new THREE.MeshStandardMaterial({
      color: appearance.headscarfColor || '#fdf2f8',
      roughness: 0.85,
    });
    const scarf = new THREE.Mesh(
      new THREE.SphereGeometry(0.145, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
      scarfMat
    );
    scarf.position.set(0, 0.012, -0.018);
    scarf.rotation.x = -0.35;
    headGroup.add(scarf);

    const drape = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.16, 0.16, 10),
      scarfMat
    );
    drape.position.set(0, -0.1, -0.03);
    headGroup.add(drape);
  } else {
    // 1700'ler Osmanlı Kavuğu / Sarığı
    const kavukMat = new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.8 });
    const turbanMat = new THREE.MeshStandardMaterial({
      color: appearance.turbanColor || '#f8fafc',
      roughness: 0.85,
    });
    const kavuk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.12, 0.18, 12),
      kavukMat
    );
    kavuk.position.y = 0.12;
    headGroup.add(kavuk);

    const wrap = new THREE.Mesh(
      new THREE.TorusGeometry(0.125, 0.055, 10, 18),
      turbanMat
    );
    wrap.rotation.x = Math.PI * 0.5;
    wrap.position.y = 0.085;
    wrap.castShadow = true;
    headGroup.add(wrap);
  }

  // Şerbetçi Süleyman'ın sırtındaki altın-bakır Osmanlı güğümü
  if (hasSherbetTank) {
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#eab308',
      metalness: 0.78,
      roughness: 0.25,
    });
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.14, 0.65, 12),
      brassMat
    );
    tank.position.set(0, 1.24, -0.22);
    tank.rotation.x = -0.12;
    tank.castShadow = true;
    body.add(tank);

    const spout = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.022, 0.42, 8),
      brassMat
    );
    spout.position.set(0.12, 1.54, -0.05);
    spout.rotation.x = 0.9;
    spout.rotation.z = -0.2;
    body.add(spout);
  }

  // Simitçi Yusuf'un susamlı simit tablası
  if (hasSimitTray) {
    const trayMat = new THREE.MeshStandardMaterial({ color: '#854d0e', roughness: 0.8 });
    const simitMat = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.65 });
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.29, 0.04, 16), trayMat);
    tray.position.set(0, 1.84, 0.02);
    tray.castShadow = true;
    body.add(tray);

    for (let s = 0; s < 6; s += 1) {
      const ang = (s / 6) * Math.PI * 2;
      const simit = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.022, 8, 14), simitMat);
      simit.rotation.x = Math.PI * 0.5;
      simit.position.set(Math.cos(ang) * 0.14, 1.88, 0.02 + Math.sin(ang) * 0.14);
      body.add(simit);
    }
    rightArm.rotation.x = -2.4;
    rightArm.rotation.z = -0.25;
  }

  const label = createNameSprite(name, '#fbbf24');
  label.position.y = 2.08 * hScale;
  root.add(label);

  return {
    root,
    body,
    headGroup,
    leftArm,
    rightArm,
    label,
    def: npcDef,
    patrolAngle: 0,
  };
}

/**
 * Yasir ve Zeynep için yürüyüş, koşu, zıplama, eğilerek yürüme, uzanma ve konuşma animasyonu
 */
export function animateCharacterRig(rig, state, dt) {
  const {
    speedRatio = 0, // 0..1+ (0=idle, ~0.6=walk, ~1=run)
    isRunning = false,
    isCrouching = false,
    isGrounded = true,
    reachTimer = 0,
    talkTimer = 0,
    time = 0,
  } = state;

  const isMoving = speedRatio > 0.08;
  const freq = isRunning ? 12.5 : isCrouching ? 7.2 : 8.6;
  const phase = time * freq;
  const lerp = Math.min(1, dt * 12);

  // Kalça yüksekliği (eğilme + yürüyüş salınımı)
  const crouchDrop = isCrouching ? rig.baseHipY * 0.36 : 0;
  const strideBob = isMoving && isGrounded ? Math.abs(Math.sin(phase)) * (isRunning ? 0.055 : 0.028) : Math.sin(time * 2.2) * 0.008;
  const targetHipY = rig.baseHipY - crouchDrop + strideBob;
  rig.hips.position.y += (targetHipY - rig.hips.position.y) * lerp;

  // Gövde eğimi (koşarken veya eğilirken hafif öne)
  const targetTorsoPitch = isCrouching ? 0.34 : isRunning && isMoving ? 0.16 : isMoving ? 0.05 : 0;
  rig.torso.rotation.x += (targetTorsoPitch - rig.torso.rotation.x) * lerp;

  if (!isGrounded) {
    // Havada zıplama pozu
    rig.leftLeg.hipJoint.rotation.x += (-0.42 - rig.leftLeg.hipJoint.rotation.x) * lerp;
    rig.rightLeg.hipJoint.rotation.x += (0.28 - rig.rightLeg.hipJoint.rotation.x) * lerp;
    rig.leftLeg.kneeJoint.rotation.x += (0.65 - rig.leftLeg.kneeJoint.rotation.x) * lerp;
    rig.rightLeg.kneeJoint.rotation.x += (0.5 - rig.rightLeg.kneeJoint.rotation.x) * lerp;
    rig.leftArm.rotation.x += (-0.8 - rig.leftArm.rotation.x) * lerp;
    rig.rightArm.rotation.x += (-0.8 - rig.rightArm.rotation.x) * lerp;
  } else if (isMoving) {
    const legAmp = isRunning ? 0.88 : isCrouching ? 0.52 : 0.62;
    const sinP = Math.sin(phase);
    const cosP = Math.cos(phase);
    const crouchHipBias = isCrouching ? -0.58 : 0;
    const crouchKneeBias = isCrouching ? 1.08 : 0;

    const lHip = crouchHipBias + sinP * legAmp;
    const rHip = crouchHipBias - sinP * legAmp;
    const lKnee = crouchKneeBias + Math.max(0, -cosP) * (isRunning ? 0.95 : 0.55);
    const rKnee = crouchKneeBias + Math.max(0, cosP) * (isRunning ? 0.95 : 0.55);

    rig.leftLeg.hipJoint.rotation.x += (lHip - rig.leftLeg.hipJoint.rotation.x) * lerp;
    rig.rightLeg.hipJoint.rotation.x += (rHip - rig.rightLeg.hipJoint.rotation.x) * lerp;
    rig.leftLeg.kneeJoint.rotation.x += (lKnee - rig.leftLeg.kneeJoint.rotation.x) * lerp;
    rig.rightLeg.kneeJoint.rotation.x += (rKnee - rig.rightLeg.kneeJoint.rotation.x) * lerp;

    const armAmp = isRunning ? 0.9 : 0.52;
    rig.leftArm.rotation.x += (-sinP * armAmp - rig.leftArm.rotation.x) * lerp;
    if (reachTimer <= 0) {
      rig.rightArm.rotation.x += (sinP * armAmp - rig.rightArm.rotation.x) * lerp;
    }
  } else {
    // Durgun (Idle) veya eğilmiş bekleme pozu
    const crouchHipBias = isCrouching ? -0.62 : 0;
    const crouchKneeBias = isCrouching ? 1.15 : 0;
    rig.leftLeg.hipJoint.rotation.x += (crouchHipBias - rig.leftLeg.hipJoint.rotation.x) * lerp;
    rig.rightLeg.hipJoint.rotation.x += (crouchHipBias - rig.rightLeg.hipJoint.rotation.x) * lerp;
    rig.leftLeg.kneeJoint.rotation.x += (crouchKneeBias - rig.leftLeg.kneeJoint.rotation.x) * lerp;
    rig.rightLeg.kneeJoint.rotation.x += (crouchKneeBias - rig.rightLeg.kneeJoint.rotation.x) * lerp;

    const idleSway = Math.sin(time * 2.1) * 0.045;
    rig.leftArm.rotation.x += (idleSway - rig.leftArm.rotation.x) * lerp;
    if (reachTimer <= 0) {
      rig.rightArm.rotation.x += (-idleSway - rig.rightArm.rotation.x) * lerp;
    }
  }

  // Uzanıp alma / verme animasyonu
  if (reachTimer > 0) {
    rig.rightArm.rotation.x += (-1.35 - rig.rightArm.rotation.x) * Math.min(1, dt * 18);
    rig.rightArm.rotation.z += (0.18 - rig.rightArm.rotation.z) * Math.min(1, dt * 16);
  } else if (talkTimer > 0) {
    const gesture = Math.sin(time * 9.5) * 0.35;
    rig.leftArm.rotation.x += (-0.65 + gesture - rig.leftArm.rotation.x) * lerp;
    rig.rightArm.rotation.x += (-0.65 - gesture - rig.rightArm.rotation.x) * lerp;
    rig.rightArm.rotation.z += (0 - rig.rightArm.rotation.z) * lerp;
    rig.headGroup.rotation.x += (Math.sin(time * 6) * 0.08 - rig.headGroup.rotation.x) * lerp;
  } else {
    rig.rightArm.rotation.z += (0 - rig.rightArm.rotation.z) * lerp;
    const headLook = isMoving ? 0 : Math.sin(time * 0.9) * 0.14;
    rig.headGroup.rotation.y += (headLook - rig.headGroup.rotation.y) * Math.min(1, dt * 5);
    rig.headGroup.rotation.x += ((isCrouching ? -0.22 : 0) - rig.headGroup.rotation.x) * lerp;
  }

  // Zeynep'in iki saç kuyruğu yürürken/zıplarken tatlı tatlı sallanır
  if (rig.pigtails && rig.pigtails.length > 0) {
    const bounce = isMoving ? Math.sin(phase * 2) * 0.18 : Math.sin(time * 2.3) * 0.04;
    rig.pigtails.forEach(({ pivot, side }) => {
      pivot.rotation.z = side * (0.06 + Math.abs(bounce));
      pivot.rotation.x = isMoving ? 0.22 + bounce * 0.5 : 0.05;
    });
  }
}
