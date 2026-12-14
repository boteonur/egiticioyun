import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createContactShadowTexture,
  createFaceTexture,
  createFabricBumpTexture,
  createZeynepFloralDressTexture,
} from './textures.js';

let sharedFabricBump = null;
let sharedContactShadowTex = null;

function getFabricBump() {
  if (!sharedFabricBump) {
    sharedFabricBump = createFabricBumpTexture(4, 4);
  }
  return sharedFabricBump;
}

function getContactShadow(radius = 0.42) {
  if (!sharedContactShadowTex) {
    sharedContactShadowTex = createContactShadowTexture();
  }
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({
      map: sharedContactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.018;
  return mesh;
}

function createNameSprite(label, accentColor = '#fde047') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 4;

  const grad = ctx.createLinearGradient(0, 18, 0, 110);
  grad.addColorStop(0, 'rgba(20, 29, 52, 0.92)');
  grad.addColorStop(1, 'rgba(9, 14, 28, 0.94)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(24, 18, 464, 92, 46);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(24, 18, 464, 92, 46);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 44px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.22, 0.31, 1);
  return sprite;
}

function makeFabricMaterial(color, opts = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: opts.roughness ?? 0.84,
    metalness: opts.metalness ?? 0.0,
    sheen: opts.sheen ?? 0.35,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color(opts.sheenColor || '#fff5e4'),
    bumpMap: getFabricBump(),
    bumpScale: opts.bumpScale ?? 0.008,
    ...(opts.map ? { map: opts.map } : {}),
  });
}

function createSculptedShoe(length, width, height, upperMat, soleMat) {
  const g = new THREE.Group();

  const sole = new THREE.Mesh(
    new RoundedBoxGeometry(width * 1.04, height * 0.3, length * 1.04, 3, height * 0.12),
    soleMat
  );
  sole.position.set(0, -height * 0.35, 0);
  sole.castShadow = true;
  g.add(sole);

  const upper = new THREE.Mesh(
    new RoundedBoxGeometry(width, height * 0.72, length * 0.92, 4, height * 0.28),
    upperMat
  );
  upper.position.set(0, 0.002, -length * 0.02);
  upper.castShadow = true;
  g.add(upper);

  const toe = new THREE.Mesh(
    new THREE.SphereGeometry(width * 0.49, 16, 12),
    upperMat
  );
  toe.scale.set(1, 0.56, 1.15);
  toe.position.set(0, -height * 0.08, length * 0.38);
  toe.castShadow = true;
  g.add(toe);

  return g;
}

/**
 * Yasir — Yumuşak hatlı, organik 3B karakter modeli
 */
export function buildYasirCharacter() {
  const root = new THREE.Group();
  root.name = 'yasir';
  root.add(getContactShadow(0.38));

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: '#e8ba96',
    roughness: 0.62,
    clearcoat: 0.06,
    clearcoatRoughness: 0.75,
  });
  const shirtMat = makeFabricMaterial('#2f4029', { roughness: 0.85, sheen: 0.28 });
  const pantsMat = makeFabricMaterial('#1c2a3f', { roughness: 0.88, sheen: 0.18 });
  const shoeMat = new THREE.MeshPhysicalMaterial({
    color: '#131926',
    roughness: 0.48,
    clearcoat: 0.18,
    clearcoatRoughness: 0.45,
  });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#eef2f7', roughness: 0.65 });
  const hairMat = new THREE.MeshPhysicalMaterial({
    color: '#1b130f',
    roughness: 0.72,
    sheen: 0.42,
    sheenColor: new THREE.Color('#523a2c'),
  });
  const frameMat = new THREE.MeshPhysicalMaterial({
    color: '#1a1715',
    roughness: 0.2,
    metalness: 0.65,
    clearcoat: 0.5,
  });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: '#dff4ff',
    transparent: true,
    opacity: 0.28,
    roughness: 0.06,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });

  const hips = new THREE.Group();
  const baseHipY = 0.82;
  hips.position.y = baseHipY;
  root.add(hips);

  // Yumuşak hatlı kalça / kemer bölgesi
  const pelvis = new THREE.Mesh(
    new RoundedBoxGeometry(0.31, 0.16, 0.19, 4, 0.06),
    pantsMat
  );
  pelvis.castShadow = true;
  pelvis.receiveShadow = true;
  hips.add(pelvis);

  const belt = new THREE.Mesh(
    new THREE.TorusGeometry(0.145, 0.018, 10, 28),
    new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.55 })
  );
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.06, 0.68, 1);
  belt.position.y = 0.065;
  hips.add(belt);

  // Konturlu organik üst gövde (LatheGeometry)
  const torso = new THREE.Group();
  torso.position.y = 0.07;
  hips.add(torso);

  const torsoPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.145, 0.02),
    new THREE.Vector2(0.15, 0.14),
    new THREE.Vector2(0.168, 0.3),
    new THREE.Vector2(0.185, 0.42),
    new THREE.Vector2(0.14, 0.48),
    new THREE.Vector2(0.062, 0.495),
    new THREE.Vector2(0.01, 0.495),
  ];
  const chest = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 28), shirtMat);
  chest.scale.set(1.05, 1, 0.66);
  chest.castShadow = true;
  chest.receiveShadow = true;
  torso.add(chest);

  // Bisiklet yaka detayı
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.014, 10, 24),
    makeFabricMaterial('#253320', { roughness: 0.85 })
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.488, 0.008);
  torso.add(collar);

  // Yumuşak hatlı modern sırt çantası + cep + askılar
  const bagMat = makeFabricMaterial('#334155', { roughness: 0.78, sheen: 0.22 });
  const bag = new THREE.Mesh(
    new RoundedBoxGeometry(0.24, 0.31, 0.1, 4, 0.036),
    bagMat
  );
  bag.position.set(0, 0.26, -0.145);
  bag.castShadow = true;
  torso.add(bag);

  const bagPocket = new THREE.Mesh(
    new RoundedBoxGeometry(0.18, 0.12, 0.035, 3, 0.015),
    makeFabricMaterial('#1e293b', { roughness: 0.8 })
  );
  bagPocket.position.set(0, 0.19, -0.195);
  torso.add(bagPocket);

  [-0.095, 0.095].forEach((sx) => {
    const strap = new THREE.Mesh(
      new THREE.TorusGeometry(0.125, 0.014, 8, 22, Math.PI * 1.15),
      bagMat
    );
    strap.rotation.y = Math.PI / 2;
    strap.rotation.z = -0.3;
    strap.position.set(sx, 0.32, -0.02);
    torso.add(strap);
  });

  // Boyun ve Baş
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.056, 0.1, 18),
    skinMat
  );
  neck.position.y = 0.52;
  neck.castShadow = true;
  torso.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.655;
  torso.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.124, 36, 28), skinMat);
  headMesh.scale.set(0.93, 1.05, 0.96);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  // 3B sculpted burun
  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.022, 6, 12), skinMat);
  nose.position.set(0, -0.004, 0.118);
  nose.rotation.x = 0.28;
  headGroup.add(nose);

  // Yüksek çözünürlüklü yüz dokusu
  const faceTex = createFaceTexture({
    skinColor: '#e8ba96',
    eyeColor: '#231710',
    blush: false,
    smile: 0.65,
  });
  const facePlane = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.1252,
      36,
      28,
      -Math.PI * 0.34,
      Math.PI * 0.68,
      Math.PI * 0.24,
      Math.PI * 0.56
    ),
    new THREE.MeshPhysicalMaterial({ map: faceTex, roughness: 0.62, clearcoat: 0.05 })
  );
  facePlane.rotation.y = Math.PI * 0.5;
  facePlane.scale.set(0.93, 1.05, 0.96);
  headGroup.add(facePlane);

  // Kulaklar
  [-0.114, 0.114].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 14, 12), skinMat);
    ear.position.set(ex, -0.006, -0.005);
    ear.scale.set(0.55, 1.12, 0.78);
    headGroup.add(ear);
  });

  // Yasir'in dalgalı-kıvırcık yumuşak saç hacmi
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.132, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.position.set(0, 0.012, -0.015);
  hairCap.rotation.x = -0.36;
  hairCap.castShadow = true;
  headGroup.add(hairCap);

  const curlPositions = [
    [-0.072, 0.102, 0.075, 0.036],
    [-0.028, 0.116, 0.086, 0.038],
    [0.028, 0.115, 0.086, 0.037],
    [0.072, 0.101, 0.074, 0.035],
    [-0.098, 0.074, 0.03, 0.035],
    [0.098, 0.074, 0.03, 0.035],
    [-0.052, 0.134, 0.025, 0.04],
    [0.048, 0.135, 0.018, 0.04],
    [0.0, 0.142, -0.022, 0.042],
    [-0.082, 0.086, -0.062, 0.038],
    [0.082, 0.086, -0.062, 0.038],
    [0.0, 0.058, -0.106, 0.04],
  ];
  curlPositions.forEach(([cx, cy, cz, r]) => {
    const curl = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), hairMat);
    curl.scale.set(1.12, 0.86, 1.05);
    curl.position.set(cx, cy, cz);
    curl.castShadow = true;
    headGroup.add(curl);
  });

  // İkonik yuvarlak çerçeveli gözlük (parlak fiziksel camlı)
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.008, 0.128);
  headGroup.add(glassesGroup);

  [-0.043, 0.043].forEach((gx) => {
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.033, 0.0042, 12, 32),
      frameMat
    );
    rim.position.x = gx;
    glassesGroup.add(rim);

    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.031, 24), lensMat);
    lens.position.set(gx, 0, -0.001);
    glassesGroup.add(lens);
  });

  const bridge = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.003, 0.018, 6, 10),
    frameMat
  );
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.008, 0);
  glassesGroup.add(bridge);

  [-0.076, 0.076].forEach((tx) => {
    const temple = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.003, 0.12, 6, 10),
      frameMat
    );
    temple.rotation.x = Math.PI / 2;
    temple.position.set(tx, 0.005, -0.064);
    glassesGroup.add(temple);
  });

  // Organik CapsuleGeometry kollar
  const makeArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.215, 0.43, 0);
    torso.add(shoulder);

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 14), shirtMat);
    shoulderCap.castShadow = true;
    shoulder.add(shoulderCap);

    const sleeve = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.046, 0.12, 10, 18),
      shirtMat
    );
    sleeve.position.y = -0.085;
    sleeve.castShadow = true;
    shoulder.add(sleeve);

    const lowerArm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.034, 0.28, 10, 18),
      skinMat
    );
    lowerArm.position.y = -0.32;
    lowerArm.castShadow = true;
    shoulder.add(lowerArm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 14), skinMat);
    hand.scale.set(0.86, 1.15, 0.72);
    hand.position.y = -0.5;
    shoulder.add(hand);

    return shoulder;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Organik bacaklar + sculpted spor ayakkabılar
  const makeLeg = (side) => {
    const hipJoint = new THREE.Group();
    hipJoint.position.set(side * 0.092, -0.04, 0);
    hips.add(hipJoint);

    const upperLeg = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.056, 0.31, 10, 20),
      pantsMat
    );
    upperLeg.position.y = -0.195;
    upperLeg.castShadow = true;
    hipJoint.add(upperLeg);

    const kneeJoint = new THREE.Group();
    kneeJoint.position.y = -0.4;
    hipJoint.add(kneeJoint);

    const lowerLeg = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.044, 0.28, 10, 20),
      pantsMat
    );
    lowerLeg.position.y = -0.175;
    lowerLeg.castShadow = true;
    kneeJoint.add(lowerLeg);

    const shoe = createSculptedShoe(0.205, 0.092, 0.072, shoeMat, soleMat);
    shoe.position.set(0, -0.355, 0.045);
    kneeJoint.add(shoe);

    return { hipJoint, kneeJoint };
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  const marker = createNameSprite('Yasir', '#22c55e');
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
 * Zeynep — Yumuşak hatlı, organik 3B karakter modeli
 */
export function buildZeynepCharacter() {
  const root = new THREE.Group();
  root.name = 'zeynep';
  root.add(getContactShadow(0.32));

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: '#efc3a0',
    roughness: 0.6,
    clearcoat: 0.06,
    clearcoatRoughness: 0.75,
  });
  const dressTex = createZeynepFloralDressTexture();
  const dressMat = makeFabricMaterial('#ffffff', {
    map: dressTex,
    roughness: 0.82,
    sheen: 0.32,
  });
  const cardiganMat = makeFabricMaterial('#9ec0d8', {
    roughness: 0.88,
    sheen: 0.42,
    sheenColor: '#e0f2fe',
    bumpScale: 0.012,
  });
  const tightsMat = makeFabricMaterial('#12141b', { roughness: 0.86, sheen: 0.2 });
  const shoeMat = new THREE.MeshPhysicalMaterial({
    color: '#181920',
    roughness: 0.45,
    clearcoat: 0.2,
  });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#dbe4ee', roughness: 0.65 });
  const hairMat = new THREE.MeshPhysicalMaterial({
    color: '#17110f',
    roughness: 0.66,
    sheen: 0.48,
    sheenColor: new THREE.Color('#4a3830'),
  });
  const tieMat = makeFabricMaterial('#38bdf8', { roughness: 0.65 });

  const hips = new THREE.Group();
  const baseHipY = 0.5;
  hips.position.y = baseHipY;
  root.add(hips);

  // Zarif kavisli çiçekli etek (LatheGeometry)
  const skirtPts = [
    new THREE.Vector2(0.195, -0.195),
    new THREE.Vector2(0.18, -0.11),
    new THREE.Vector2(0.145, -0.02),
    new THREE.Vector2(0.112, 0.065),
  ];
  const skirt = new THREE.Mesh(new THREE.LatheGeometry(skirtPts, 32), dressMat);
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  hips.add(skirt);

  // Bel kurdelesi
  const waistBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.113, 0.012, 10, 28),
    makeFabricMaterial('#1e2230', { roughness: 0.7 })
  );
  waistBand.rotation.x = Math.PI / 2;
  waistBand.position.y = 0.055;
  hips.add(waistBand);

  // Üst gövde
  const torso = new THREE.Group();
  torso.position.y = 0.05;
  hips.add(torso);

  // İçteki çiçekli elbise üstü (organik kontur)
  const bodicePts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.112, 0.01),
    new THREE.Vector2(0.118, 0.14),
    new THREE.Vector2(0.125, 0.26),
    new THREE.Vector2(0.088, 0.305),
    new THREE.Vector2(0.045, 0.31),
  ];
  const bodice = new THREE.Mesh(new THREE.LatheGeometry(bodicePts, 28), dressMat);
  bodice.scale.set(1.04, 1, 0.68);
  bodice.castShadow = true;
  torso.add(bodice);

  // Yumuşak hatlı açık mavi örme hırka (sırt + kıvrımlı ön kanatlar + yaka)
  const cardBack = new THREE.Mesh(
    new RoundedBoxGeometry(0.255, 0.3, 0.075, 4, 0.032),
    cardiganMat
  );
  cardBack.position.set(0, 0.155, -0.052);
  cardBack.castShadow = true;
  torso.add(cardBack);

  [-0.088, 0.088].forEach((cx) => {
    const flap = new THREE.Mesh(
      new RoundedBoxGeometry(0.086, 0.295, 0.16, 4, 0.028),
      cardiganMat
    );
    flap.position.set(cx, 0.152, 0.004);
    flap.castShadow = true;
    torso.add(flap);
  });

  const cardCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.064, 0.018, 10, 24, Math.PI * 1.35),
    cardiganMat
  );
  cardCollar.rotation.x = Math.PI / 2;
  cardCollar.rotation.z = Math.PI * 0.82;
  cardCollar.position.set(0, 0.3, -0.01);
  torso.add(cardCollar);

  // Boyun & Baş
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.042, 0.07, 16),
    skinMat
  );
  neck.position.y = 0.325;
  torso.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.435;
  torso.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.105, 36, 28), skinMat);
  headMesh.scale.set(0.95, 1.03, 0.96);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.014, 6, 12), skinMat);
  nose.position.set(0, -0.006, 0.1);
  nose.rotation.x = 0.25;
  headGroup.add(nose);

  const faceTex = createFaceTexture({
    skinColor: '#efc3a0',
    eyeColor: '#1f1410',
    blush: true,
    smile: 1.0,
  });
  const facePlane = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.1062,
      36,
      28,
      -Math.PI * 0.35,
      Math.PI * 0.7,
      Math.PI * 0.24,
      Math.PI * 0.56
    ),
    new THREE.MeshPhysicalMaterial({ map: faceTex, roughness: 0.6, clearcoat: 0.05 })
  );
  facePlane.rotation.y = Math.PI * 0.5;
  facePlane.scale.set(0.95, 1.03, 0.96);
  headGroup.add(facePlane);

  // Ortadan ayrılmış parlak pürüzsüz saç tacı
  const hairBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.112, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairBack.position.set(0, 0.01, -0.015);
  hairBack.rotation.x = -0.38;
  hairBack.castShadow = true;
  headGroup.add(hairBack);

  [-1, 1].forEach((side) => {
    const templeBand = new THREE.Mesh(new THREE.SphereGeometry(0.039, 18, 14), hairMat);
    templeBand.scale.set(0.84, 1.25, 0.68);
    templeBand.position.set(side * 0.075, 0.064, 0.042);
    headGroup.add(templeBand);
  });

  // İki yandan bağlı doğal kavisli saç kuyrukları (TubeGeometry)
  const pigtails = [];
  [-1, 1].forEach((side) => {
    const topClip = new THREE.Mesh(new THREE.SphereGeometry(0.02, 14, 12), hairMat);
    topClip.position.set(side * 0.062, 0.095, -0.015);
    headGroup.add(topClip);

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.006, 10, 20), tieMat);
    band.position.set(side * 0.095, -0.024, -0.038);
    band.rotation.y = Math.PI * 0.5;
    headGroup.add(band);

    const tailPivot = new THREE.Group();
    tailPivot.position.set(side * 0.098, -0.026, -0.04);
    headGroup.add(tailPivot);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.018, -0.055, -0.006),
      new THREE.Vector3(side * 0.026, -0.125, -0.016),
      new THREE.Vector3(side * 0.014, -0.18, -0.008),
    ]);
    const tailMesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 16, 0.024, 14, false),
      hairMat
    );
    tailMesh.castShadow = true;
    tailPivot.add(tailMesh);

    const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), hairMat);
    tailTip.scale.set(0.85, 1.3, 0.85);
    tailTip.position.set(side * 0.014, -0.182, -0.008);
    tailPivot.add(tailTip);

    pigtails.push({ pivot: tailPivot, side });
  });

  // Kollar (açık mavi örme hırka kolları + manşet + eller)
  const makeArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.155, 0.27, 0);
    torso.add(shoulder);

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 14), cardiganMat);
    shoulder.add(shoulderCap);

    const sleeve = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.032, 0.23, 10, 18),
      cardiganMat
    );
    sleeve.position.y = -0.145;
    sleeve.castShadow = true;
    shoulder.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 14), skinMat);
    hand.scale.set(0.86, 1.12, 0.74);
    hand.position.y = -0.302;
    shoulder.add(hand);

    return shoulder;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Bacaklar (siyah tayt + yuvarlak spor ayakkabı)
  const makeLeg = (side) => {
    const hipJoint = new THREE.Group();
    hipJoint.position.set(side * 0.064, -0.05, 0);
    hips.add(hipJoint);

    const upperLeg = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.037, 0.16, 10, 18),
      tightsMat
    );
    upperLeg.position.y = -0.11;
    upperLeg.castShadow = true;
    hipJoint.add(upperLeg);

    const kneeJoint = new THREE.Group();
    kneeJoint.position.y = -0.22;
    hipJoint.add(kneeJoint);

    const lowerLeg = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.03, 0.15, 10, 18),
      tightsMat
    );
    lowerLeg.position.y = -0.1;
    lowerLeg.castShadow = true;
    kneeJoint.add(lowerLeg);

    const shoe = createSculptedShoe(0.148, 0.072, 0.052, shoeMat, soleMat);
    shoe.position.set(0, -0.21, 0.03);
    kneeJoint.add(shoe);

    return { hipJoint, kneeJoint };
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  const marker = createNameSprite('Zeynep', '#38bdf8');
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
 * 1700'ler Osmanlı Mahalle Sakini / Esnafı / Seyyar Satıcısı — Sculpted 3B Model
 */
export function buildOttomanNpc(npcDef) {
  const { appearance, name, hasSherbetTank, hasSimitTray } = npcDef;
  const hScale = (appearance.height || 1.7) / 1.7;

  const root = new THREE.Group();
  root.name = `npc_${npcDef.id}`;
  root.add(getContactShadow(0.45 * hScale));

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: '#e2b28a',
    roughness: 0.66,
    clearcoat: 0.05,
  });
  const robeMat = makeFabricMaterial(appearance.robeColor, {
    roughness: 0.82,
    sheen: 0.45,
  });
  const vestMat = makeFabricMaterial(appearance.vestColor, {
    roughness: 0.76,
    sheen: 0.55,
    sheenColor: '#fde68a',
  });
  const sashMat = makeFabricMaterial(appearance.sashColor, {
    roughness: 0.68,
    sheen: 0.65,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: '#eab308',
    metalness: 0.78,
    roughness: 0.28,
  });
  const shoeMat = new THREE.MeshPhysicalMaterial({
    color: '#3b1f14',
    roughness: 0.52,
    clearcoat: 0.16,
  });

  const body = new THREE.Group();
  body.scale.setScalar(hScale);
  root.add(body);

  // Kavisli dökümlü Osmanlı kaftanı / entarisi (LatheGeometry)
  const robePts = [
    new THREE.Vector2(0.285, 0.04),
    new THREE.Vector2(0.265, 0.28),
    new THREE.Vector2(0.228, 0.62),
    new THREE.Vector2(0.195, 0.94),
    new THREE.Vector2(0.215, 1.18),
    new THREE.Vector2(0.228, 1.35),
    new THREE.Vector2(0.13, 1.42),
    new THREE.Vector2(0.06, 1.43),
  ];
  const kaftan = new THREE.Mesh(new THREE.LatheGeometry(robePts, 32), robeMat);
  kaftan.scale.set(1.02, 1, 0.76);
  kaftan.castShadow = true;
  kaftan.receiveShadow = true;
  body.add(kaftan);

  // İşlemeli yelek / kaftan üstü + altın şerit
  const vest = new THREE.Mesh(
    new RoundedBoxGeometry(0.39, 0.43, 0.27, 4, 0.08),
    vestMat
  );
  vest.position.y = 1.19;
  vest.castShadow = true;
  body.add(vest);

  [-0.045, 0.045].forEach((gx) => {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.41, 0.015), goldTrimMat);
    trim.position.set(gx, 1.19, 0.136);
    body.add(trim);
  });

  // Katlı dokuma kuşak (bel bağı)
  [0.9, 0.96].forEach((sy, idx) => {
    const fold = new THREE.Mesh(
      new THREE.TorusGeometry(0.192 + idx * 0.004, 0.042, 12, 32),
      sashMat
    );
    fold.rotation.x = Math.PI / 2;
    fold.scale.set(1.06, 0.78, 1);
    fold.position.y = sy;
    fold.castShadow = true;
    body.add(fold);
  });

  // Osmanlı yemeni ayakkabıları
  [-0.1, 0.1].forEach((fx) => {
    const foot = createSculptedShoe(0.21, 0.095, 0.06, shoeMat, shoeMat);
    foot.position.set(fx, 0.036, 0.055);
    body.add(foot);
  });

  // Geniş kaftan kolları (CapsuleGeometry)
  const makeArm = (side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.245, 1.34, 0);
    body.add(arm);

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 14), robeMat);
    arm.add(shoulderCap);

    const sleeve = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.052, 0.36, 10, 18),
      robeMat
    );
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    arm.add(sleeve);

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.008, 8, 18), goldTrimMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.4;
    arm.add(cuff);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 14), skinMat);
    hand.scale.set(0.86, 1.12, 0.75);
    hand.position.y = -0.465;
    arm.add(hand);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Boyun, Baş & 1700'ler Sarık / Yazma
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.1, 16), skinMat);
  neck.position.y = 1.44;
  body.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 1.56;
  body.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.132, 32, 26), skinMat);
  head.scale.set(0.94, 1.04, 0.96);
  head.castShadow = true;
  headGroup.add(head);

  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.022, 6, 10), skinMat);
  nose.position.set(0, -0.006, 0.125);
  nose.rotation.x = 0.25;
  headGroup.add(nose);

  const faceTex = createFaceTexture({
    skinColor: '#e2b28a',
    beard: Boolean(appearance.beard),
    blush: appearance.gender === 'female',
    smile: 0.75,
  });
  const faceShell = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.1332,
      32,
      26,
      -Math.PI * 0.35,
      Math.PI * 0.7,
      Math.PI * 0.22,
      Math.PI * 0.58
    ),
    new THREE.MeshPhysicalMaterial({ map: faceTex, roughness: 0.65 })
  );
  faceShell.rotation.y = Math.PI * 0.5;
  faceShell.scale.set(0.94, 1.04, 0.96);
  headGroup.add(faceShell);

  if (appearance.gender === 'female') {
    const scarfMat = makeFabricMaterial(appearance.headscarfColor || '#fdf2f8', {
      roughness: 0.82,
      sheen: 0.55,
    });
    const scarf = new THREE.Mesh(
      new THREE.SphereGeometry(0.144, 28, 22, 0, Math.PI * 2, 0, Math.PI * 0.62),
      scarfMat
    );
    scarf.position.set(0, 0.012, -0.018);
    scarf.rotation.x = -0.35;
    scarf.castShadow = true;
    headGroup.add(scarf);

    const drapePts = [
      new THREE.Vector2(0.17, -0.18),
      new THREE.Vector2(0.145, -0.08),
      new THREE.Vector2(0.115, 0.0),
    ];
    const drape = new THREE.Mesh(new THREE.LatheGeometry(drapePts, 24), scarfMat);
    drape.position.set(0, -0.02, -0.026);
    headGroup.add(drape);
  } else {
    // 1700'ler Katmanlı Osmanlı Kavuğu & Sarığı
    const kavukMat = makeFabricMaterial('#991b1b', { roughness: 0.78, sheen: 0.45 });
    const turbanMat = makeFabricMaterial(appearance.turbanColor || '#f8fafc', {
      roughness: 0.8,
      sheen: 0.5,
    });
    const kavuk = new THREE.Mesh(
      new THREE.SphereGeometry(0.112, 24, 18),
      kavukMat
    );
    kavuk.scale.set(1, 1.22, 1);
    kavuk.position.y = 0.125;
    kavuk.castShadow = true;
    headGroup.add(kavuk);

    [0.075, 0.118].forEach((wy, idx) => {
      const wrap = new THREE.Mesh(
        new THREE.TorusGeometry(0.124 - idx * 0.01, 0.044 - idx * 0.006, 16, 32),
        turbanMat
      );
      wrap.rotation.x = Math.PI * 0.5 + (idx === 0 ? 0.08 : -0.06);
      wrap.position.y = wy;
      wrap.castShadow = true;
      headGroup.add(wrap);
    });
  }

  // Şerbetçi Süleyman'ın sırtındaki dövme pirinç Osmanlı güğümü
  if (hasSherbetTank) {
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: '#eab308',
      metalness: 0.88,
      roughness: 0.2,
      clearcoat: 0.35,
    });
    const tankPts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.135, 0.02),
      new THREE.Vector2(0.145, 0.22),
      new THREE.Vector2(0.11, 0.46),
      new THREE.Vector2(0.055, 0.58),
      new THREE.Vector2(0.075, 0.65),
      new THREE.Vector2(0.01, 0.72),
    ];
    const tank = new THREE.Mesh(new THREE.LatheGeometry(tankPts, 28), brassMat);
    tank.position.set(0, 0.92, -0.24);
    tank.rotation.x = -0.1;
    tank.castShadow = true;
    body.add(tank);

    const spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.06, 1.48, -0.2),
      new THREE.Vector3(0.16, 1.66, -0.1),
      new THREE.Vector3(0.22, 1.56, 0.1),
    ]);
    const spout = new THREE.Mesh(
      new THREE.TubeGeometry(spoutCurve, 18, 0.018, 12, false),
      brassMat
    );
    spout.castShadow = true;
    body.add(spout);
  }

  // Simitçi Yusuf'un kenarlı ahşap tablası & susamlı simitleri
  if (hasSimitTray) {
    const trayMat = new THREE.MeshStandardMaterial({ color: '#784212', roughness: 0.72 });
    const simitMat = new THREE.MeshStandardMaterial({
      color: '#d97706',
      roughness: 0.62,
      bumpMap: getFabricBump(),
      bumpScale: 0.015,
    });
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.036, 28), trayMat);
    tray.position.set(0, 1.86, 0.02);
    tray.castShadow = true;
    body.add(tray);

    const trayRim = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.015, 10, 32), trayMat);
    trayRim.rotation.x = Math.PI / 2;
    trayRim.position.set(0, 1.88, 0.02);
    body.add(trayRim);

    for (let s = 0; s < 7; s += 1) {
      const ang = (s / 7) * Math.PI * 2;
      const rad = s === 0 ? 0 : 0.155;
      const simit = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.023, 12, 24), simitMat);
      simit.rotation.x = Math.PI * 0.5;
      simit.position.set(Math.cos(ang) * rad, 1.905, 0.02 + Math.sin(ang) * rad);
      simit.castShadow = true;
      body.add(simit);
    }
    rightArm.rotation.x = -2.4;
    rightArm.rotation.z = -0.25;
  }

  const label = createNameSprite(name, '#fbbf24');
  label.position.y = 2.1 * hScale;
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
    speedRatio = 0,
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

  const crouchDrop = isCrouching ? rig.baseHipY * 0.36 : 0;
  const strideBob =
    isMoving && isGrounded
      ? Math.abs(Math.sin(phase)) * (isRunning ? 0.055 : 0.028)
      : Math.sin(time * 2.2) * 0.008;
  const targetHipY = rig.baseHipY - crouchDrop + strideBob;
  rig.hips.position.y += (targetHipY - rig.hips.position.y) * lerp;

  const targetTorsoPitch = isCrouching
    ? 0.34
    : isRunning && isMoving
    ? 0.16
    : isMoving
    ? 0.05
    : 0;
  rig.torso.rotation.x += (targetTorsoPitch - rig.torso.rotation.x) * lerp;

  if (!isGrounded) {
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

  if (rig.pigtails && rig.pigtails.length > 0) {
    const bounce = isMoving ? Math.sin(phase * 2) * 0.18 : Math.sin(time * 2.3) * 0.04;
    rig.pigtails.forEach(({ pivot, side }) => {
      pivot.rotation.z = side * (0.06 + Math.abs(bounce));
      pivot.rotation.x = isMoving ? 0.22 + bounce * 0.5 : 0.05;
    });
  }
}
