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

function createNameSprite(label, accentColor = '#d4a353') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 3;

  const grad = ctx.createLinearGradient(0, 20, 0, 108);
  grad.addColorStop(0, 'rgba(28, 22, 16, 0.9)');
  grad.addColorStop(1, 'rgba(15, 11, 8, 0.92)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(24, 20, 464, 88, 44);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(24, 20, 464, 88, 44);
  ctx.stroke();

  ctx.fillStyle = '#f8f3e8';
  ctx.font = '700 42px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 65);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.18, 0.295, 1);
  return sprite;
}

function makeFabricMaterial(color, opts = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: opts.roughness ?? 0.86,
    metalness: opts.metalness ?? 0.0,
    sheen: opts.sheen ?? 0.28,
    sheenRoughness: 0.78,
    sheenColor: new THREE.Color(opts.sheenColor || '#ede2cf'),
    bumpMap: getFabricBump(),
    bumpScale: opts.bumpScale ?? 0.008,
    ...(opts.map ? { map: opts.map } : {}),
  });
}

function createSculptedShoe(length, width, height, upperMat, soleMat) {
  const g = new THREE.Group();

  const sole = new THREE.Mesh(
    new RoundedBoxGeometry(width * 1.04, height * 0.28, length * 1.04, 3, height * 0.1),
    soleMat
  );
  sole.position.set(0, -height * 0.36, length * 0.2);
  sole.castShadow = true;
  g.add(sole);

  const upper = new THREE.Mesh(
    new RoundedBoxGeometry(width, height * 0.7, length * 0.9, 4, height * 0.26),
    upperMat
  );
  upper.position.set(0, 0, length * 0.18);
  upper.castShadow = true;
  g.add(upper);

  const toe = new THREE.Mesh(new THREE.SphereGeometry(width * 0.48, 16, 12), upperMat);
  toe.scale.set(1, 0.56, 1.15);
  toe.position.set(0, -height * 0.08, length * 0.56);
  toe.castShadow = true;
  g.add(toe);

  return g;
}

/**
 * Dirsek eklemli doğal insan kolu oluşturucu (shoulder -> upperArm -> elbow -> forearm -> hand)
 */
function buildArticulatedArm({
  side,
  shoulderPos,
  upperLen,
  lowerLen,
  upperRadius,
  lowerRadius,
  upperMat,
  lowerMat,
  skinMat,
  cuffMat = null,
}) {
  const shoulder = new THREE.Group();
  shoulder.position.set(side * shoulderPos.x, shoulderPos.y, shoulderPos.z || 0);

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(upperRadius * 1.08, 16, 14),
    upperMat
  );
  cap.castShadow = true;
  shoulder.add(cap);

  const upperMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(upperRadius, Math.max(0.02, upperLen - upperRadius * 1.6), 10, 18),
    upperMat
  );
  upperMesh.position.y = -upperLen * 0.5;
  upperMesh.castShadow = true;
  shoulder.add(upperMesh);

  const elbow = new THREE.Group();
  elbow.position.y = -upperLen;
  shoulder.add(elbow);

  const elbowJointMesh = new THREE.Mesh(
    new THREE.SphereGeometry(lowerRadius * 1.04, 14, 12),
    lowerMat
  );
  elbow.add(elbowJointMesh);

  const forearmMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(lowerRadius, Math.max(0.02, lowerLen - lowerRadius * 1.6), 10, 18),
    lowerMat
  );
  forearmMesh.position.y = -lowerLen * 0.5;
  forearmMesh.castShadow = true;
  elbow.add(forearmMesh);

  if (cuffMat) {
    const cuff = new THREE.Mesh(
      new THREE.TorusGeometry(lowerRadius * 1.05, 0.007, 8, 18),
      cuffMat
    );
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -lowerLen + 0.015;
    elbow.add(cuff);
  }

  const hand = new THREE.Mesh(new THREE.SphereGeometry(lowerRadius * 1.06, 14, 12), skinMat);
  hand.scale.set(0.84, 1.18, 0.72);
  hand.position.y = -lowerLen - lowerRadius * 0.75;
  hand.castShadow = true;
  elbow.add(hand);

  return { shoulder, elbow, hand };
}

/**
 * Diz ve ayak bileği eklemli doğal insan bacağı oluşturucu
 */
function buildArticulatedLeg({
  side,
  hipX,
  hipY,
  thighLen,
  shinLen,
  thighRadius,
  shinRadius,
  pantsMat,
  shoeMat,
  soleMat,
  shoeDim,
}) {
  const hipJoint = new THREE.Group();
  hipJoint.position.set(side * hipX, hipY, 0);

  const upperLeg = new THREE.Mesh(
    new THREE.CapsuleGeometry(thighRadius, Math.max(0.02, thighLen - thighRadius * 1.6), 10, 20),
    pantsMat
  );
  upperLeg.position.y = -thighLen * 0.5;
  upperLeg.castShadow = true;
  hipJoint.add(upperLeg);

  const kneeJoint = new THREE.Group();
  kneeJoint.position.y = -thighLen;
  hipJoint.add(kneeJoint);

  const lowerLeg = new THREE.Mesh(
    new THREE.CapsuleGeometry(shinRadius, Math.max(0.02, shinLen - shinRadius * 1.6), 10, 20),
    pantsMat
  );
  lowerLeg.position.y = -shinLen * 0.5;
  lowerLeg.castShadow = true;
  kneeJoint.add(lowerLeg);

  const ankleJoint = new THREE.Group();
  ankleJoint.position.y = -shinLen;
  kneeJoint.add(ankleJoint);

  const shoe = createSculptedShoe(
    shoeDim.length,
    shoeDim.width,
    shoeDim.height,
    shoeMat,
    soleMat
  );
  shoe.position.y = -shoeDim.height * 0.2;
  ankleJoint.add(shoe);

  return { hipJoint, kneeJoint, ankleJoint };
}

/**
 * Yasir — Tam eklemli (dirsek + diz + ayak bileği), doğal oranlı 3B karakter
 */
export function buildYasirCharacter() {
  const root = new THREE.Group();
  root.name = 'yasir';
  root.add(getContactShadow(0.38));

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: '#dfb08c',
    roughness: 0.65,
    clearcoat: 0.04,
  });
  const shirtMat = makeFabricMaterial('#3b4a33', { roughness: 0.86, sheen: 0.22 });
  const pantsMat = makeFabricMaterial('#243040', { roughness: 0.88, sheen: 0.16 });
  const shoeMat = new THREE.MeshPhysicalMaterial({
    color: '#1b2029',
    roughness: 0.52,
    clearcoat: 0.14,
  });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#dcd7cd', roughness: 0.72 });
  const hairMat = new THREE.MeshPhysicalMaterial({
    color: '#1c1410',
    roughness: 0.74,
    sheen: 0.36,
    sheenColor: new THREE.Color('#4a3529'),
  });
  const frameMat = new THREE.MeshPhysicalMaterial({
    color: '#1d1917',
    roughness: 0.24,
    metalness: 0.55,
  });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: '#dbeeff',
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    clearcoat: 0.9,
  });

  const hips = new THREE.Group();
  const baseHipY = 0.83;
  hips.position.y = baseHipY;
  root.add(hips);

  const pelvis = new THREE.Mesh(
    new RoundedBoxGeometry(0.3, 0.16, 0.19, 4, 0.06),
    pantsMat
  );
  pelvis.castShadow = true;
  pelvis.receiveShadow = true;
  hips.add(pelvis);

  const belt = new THREE.Mesh(
    new THREE.TorusGeometry(0.142, 0.017, 10, 28),
    new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.6 })
  );
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.06, 0.68, 1);
  belt.position.y = 0.064;
  hips.add(belt);

  const torso = new THREE.Group();
  torso.position.y = 0.07;
  hips.add(torso);

  // Doğal omuz ve bel konturlu gövde
  const torsoPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.142, 0.02),
    new THREE.Vector2(0.146, 0.15),
    new THREE.Vector2(0.168, 0.31),
    new THREE.Vector2(0.184, 0.43),
    new THREE.Vector2(0.135, 0.485),
    new THREE.Vector2(0.06, 0.5),
  ];
  const chest = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 30), shirtMat);
  chest.scale.set(1.04, 1, 0.66);
  chest.castShadow = true;
  chest.receiveShadow = true;
  torso.add(chest);

  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.066, 0.013, 10, 24),
    makeFabricMaterial('#2f3c28', { roughness: 0.86 })
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.492, 0.008);
  torso.add(collar);

  // Doğal kanvas sırt çantası
  const bagMat = makeFabricMaterial('#3c4654', { roughness: 0.84 });
  const bag = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.31, 0.1, 4, 0.036), bagMat);
  bag.position.set(0, 0.26, -0.145);
  bag.castShadow = true;
  torso.add(bag);

  const bagPocket = new THREE.Mesh(
    new RoundedBoxGeometry(0.18, 0.12, 0.035, 3, 0.015),
    makeFabricMaterial('#28303b', { roughness: 0.84 })
  );
  bagPocket.position.set(0, 0.19, -0.195);
  torso.add(bagPocket);

  [-0.095, 0.095].forEach((sx) => {
    const strap = new THREE.Mesh(
      new THREE.TorusGeometry(0.125, 0.013, 8, 22, Math.PI * 1.15),
      bagMat
    );
    strap.rotation.y = Math.PI / 2;
    strap.rotation.z = -0.3;
    strap.position.set(sx, 0.32, -0.02);
    torso.add(strap);
  });

  // Boyun ve Baş
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.055, 0.1, 18), skinMat);
  neck.position.y = 0.525;
  neck.castShadow = true;
  torso.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.66;
  torso.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.122, 36, 28), skinMat);
  headMesh.scale.set(0.93, 1.05, 0.96);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.022, 6, 12), skinMat);
  nose.position.set(0, -0.004, 0.116);
  nose.rotation.x = 0.28;
  headGroup.add(nose);

  const faceTex = createFaceTexture({
    skinColor: '#dfb08c',
    eyeColor: '#231710',
    blush: false,
    smile: 0.65,
  });
  const facePlane = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.1232,
      36,
      28,
      -Math.PI * 0.34,
      Math.PI * 0.68,
      Math.PI * 0.24,
      Math.PI * 0.56
    ),
    new THREE.MeshPhysicalMaterial({ map: faceTex, roughness: 0.65 })
  );
  facePlane.rotation.y = Math.PI * 0.5;
  facePlane.scale.set(0.93, 1.05, 0.96);
  headGroup.add(facePlane);

  [-0.112, 0.112].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.023, 14, 12), skinMat);
    ear.position.set(ex, -0.006, -0.005);
    ear.scale.set(0.55, 1.12, 0.78);
    headGroup.add(ear);
  });

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.position.set(0, 0.012, -0.015);
  hairCap.rotation.x = -0.36;
  hairCap.castShadow = true;
  headGroup.add(hairCap);

  [
    [-0.072, 0.102, 0.074, 0.035],
    [-0.028, 0.116, 0.084, 0.037],
    [0.028, 0.115, 0.084, 0.036],
    [0.072, 0.101, 0.072, 0.034],
    [-0.096, 0.074, 0.03, 0.034],
    [0.096, 0.074, 0.03, 0.034],
    [-0.052, 0.132, 0.024, 0.038],
    [0.048, 0.133, 0.018, 0.038],
    [0.0, 0.14, -0.022, 0.04],
    [-0.08, 0.086, -0.062, 0.036],
    [0.08, 0.086, -0.062, 0.036],
    [0.0, 0.058, -0.104, 0.038],
  ].forEach(([cx, cy, cz, r]) => {
    const curl = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), hairMat);
    curl.scale.set(1.12, 0.86, 1.05);
    curl.position.set(cx, cy, cz);
    curl.castShadow = true;
    headGroup.add(curl);
  });

  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.008, 0.126);
  headGroup.add(glassesGroup);
  [-0.042, 0.042].forEach((gx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.004, 12, 32), frameMat);
    rim.position.x = gx;
    glassesGroup.add(rim);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.03, 24), lensMat);
    lens.position.set(gx, 0, -0.001);
    glassesGroup.add(lens);
  });
  const bridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.0028, 0.018, 6, 10), frameMat);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.008, 0);
  glassesGroup.add(bridge);
  [-0.074, 0.074].forEach((tx) => {
    const temple = new THREE.Mesh(new THREE.CapsuleGeometry(0.0028, 0.118, 6, 10), frameMat);
    temple.rotation.x = Math.PI / 2;
    temple.position.set(tx, 0.005, -0.062);
    glassesGroup.add(temple);
  });

  // Dirsek eklemli kollar
  const leftArm = buildArticulatedArm({
    side: -1,
    shoulderPos: { x: 0.212, y: 0.435, z: 0 },
    upperLen: 0.24,
    lowerLen: 0.24,
    upperRadius: 0.045,
    lowerRadius: 0.033,
    upperMat: shirtMat,
    lowerMat: skinMat,
    skinMat,
  });
  const rightArm = buildArticulatedArm({
    side: 1,
    shoulderPos: { x: 0.212, y: 0.435, z: 0 },
    upperLen: 0.24,
    lowerLen: 0.24,
    upperRadius: 0.045,
    lowerRadius: 0.033,
    upperMat: shirtMat,
    lowerMat: skinMat,
    skinMat,
  });
  torso.add(leftArm.shoulder, rightArm.shoulder);

  // Diz & ayak bileği eklemli bacaklar
  const leftLeg = buildArticulatedLeg({
    side: -1,
    hipX: 0.09,
    hipY: -0.04,
    thighLen: 0.39,
    shinLen: 0.36,
    thighRadius: 0.055,
    shinRadius: 0.043,
    pantsMat,
    shoeMat,
    soleMat,
    shoeDim: { length: 0.2, width: 0.09, height: 0.07 },
  });
  const rightLeg = buildArticulatedLeg({
    side: 1,
    hipX: 0.09,
    hipY: -0.04,
    thighLen: 0.39,
    shinLen: 0.36,
    thighRadius: 0.055,
    shinRadius: 0.043,
    pantsMat,
    shoeMat,
    soleMat,
    shoeDim: { length: 0.2, width: 0.09, height: 0.07 },
  });
  hips.add(leftLeg.hipJoint, rightLeg.hipJoint);

  const marker = createNameSprite('Yasir', '#4ade80');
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
 * Zeynep — Tam eklemli, doğal oranlı 3B karakter
 */
export function buildZeynepCharacter() {
  const root = new THREE.Group();
  root.name = 'zeynep';
  root.add(getContactShadow(0.32));

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: '#e5b896',
    roughness: 0.64,
    clearcoat: 0.04,
  });
  const dressTex = createZeynepFloralDressTexture();
  const dressMat = makeFabricMaterial('#ffffff', {
    map: dressTex,
    roughness: 0.84,
    sheen: 0.26,
  });
  const cardiganMat = makeFabricMaterial('#8aa8be', {
    roughness: 0.9,
    sheen: 0.34,
    sheenColor: '#dbeafe',
    bumpScale: 0.012,
  });
  const tightsMat = makeFabricMaterial('#171a22', { roughness: 0.88, sheen: 0.16 });
  const shoeMat = new THREE.MeshPhysicalMaterial({ color: '#1b1d24', roughness: 0.5 });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#d5d0c6', roughness: 0.72 });
  const hairMat = new THREE.MeshPhysicalMaterial({
    color: '#191210',
    roughness: 0.68,
    sheen: 0.42,
    sheenColor: new THREE.Color('#4a3830'),
  });
  const tieMat = makeFabricMaterial('#5ba0c8', { roughness: 0.7 });

  const hips = new THREE.Group();
  const baseHipY = 0.51;
  hips.position.y = baseHipY;
  root.add(hips);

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

  const torso = new THREE.Group();
  torso.position.y = 0.05;
  hips.add(torso);

  const bodicePts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.11, 0.01),
    new THREE.Vector2(0.118, 0.14),
    new THREE.Vector2(0.124, 0.26),
    new THREE.Vector2(0.088, 0.305),
    new THREE.Vector2(0.044, 0.31),
  ];
  const bodice = new THREE.Mesh(new THREE.LatheGeometry(bodicePts, 28), dressMat);
  bodice.scale.set(1.04, 1, 0.68);
  bodice.castShadow = true;
  torso.add(bodice);

  const cardBack = new THREE.Mesh(
    new RoundedBoxGeometry(0.252, 0.295, 0.074, 4, 0.032),
    cardiganMat
  );
  cardBack.position.set(0, 0.155, -0.05);
  cardBack.castShadow = true;
  torso.add(cardBack);

  [-0.086, 0.086].forEach((cx) => {
    const flap = new THREE.Mesh(
      new RoundedBoxGeometry(0.084, 0.292, 0.156, 4, 0.028),
      cardiganMat
    );
    flap.position.set(cx, 0.152, 0.004);
    flap.castShadow = true;
    torso.add(flap);
  });

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.041, 0.07, 16), skinMat);
  neck.position.y = 0.325;
  torso.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.435;
  torso.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.104, 36, 28), skinMat);
  headMesh.scale.set(0.95, 1.03, 0.96);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.014, 6, 12), skinMat);
  nose.position.set(0, -0.006, 0.098);
  nose.rotation.x = 0.25;
  headGroup.add(nose);

  const faceTex = createFaceTexture({
    skinColor: '#e5b896',
    eyeColor: '#1f1410',
    blush: true,
    smile: 1.0,
  });
  const facePlane = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.1052,
      36,
      28,
      -Math.PI * 0.35,
      Math.PI * 0.7,
      Math.PI * 0.24,
      Math.PI * 0.56
    ),
    new THREE.MeshPhysicalMaterial({ map: faceTex, roughness: 0.64 })
  );
  facePlane.rotation.y = Math.PI * 0.5;
  facePlane.scale.set(0.95, 1.03, 0.96);
  headGroup.add(facePlane);

  const hairBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.111, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairBack.position.set(0, 0.01, -0.015);
  hairBack.rotation.x = -0.38;
  hairBack.castShadow = true;
  headGroup.add(hairBack);

  [-1, 1].forEach((side) => {
    const templeBand = new THREE.Mesh(new THREE.SphereGeometry(0.038, 18, 14), hairMat);
    templeBand.scale.set(0.84, 1.25, 0.68);
    templeBand.position.set(side * 0.074, 0.064, 0.042);
    headGroup.add(templeBand);
  });

  const pigtails = [];
  [-1, 1].forEach((side) => {
    const topClip = new THREE.Mesh(new THREE.SphereGeometry(0.02, 14, 12), hairMat);
    topClip.position.set(side * 0.062, 0.095, -0.015);
    headGroup.add(topClip);

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.006, 10, 20), tieMat);
    band.position.set(side * 0.094, -0.024, -0.038);
    band.rotation.y = Math.PI * 0.5;
    headGroup.add(band);

    const tailPivot = new THREE.Group();
    tailPivot.position.set(side * 0.096, -0.026, -0.04);
    headGroup.add(tailPivot);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.018, -0.055, -0.006),
      new THREE.Vector3(side * 0.026, -0.125, -0.016),
      new THREE.Vector3(side * 0.014, -0.18, -0.008),
    ]);
    const tailMesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 16, 0.023, 14, false),
      hairMat
    );
    tailMesh.castShadow = true;
    tailPivot.add(tailMesh);

    pigtails.push({ pivot: tailPivot, side });
  });

  // Dirsek eklemli kollar
  const leftArm = buildArticulatedArm({
    side: -1,
    shoulderPos: { x: 0.152, y: 0.272, z: 0 },
    upperLen: 0.145,
    lowerLen: 0.145,
    upperRadius: 0.034,
    lowerRadius: 0.028,
    upperMat: cardiganMat,
    lowerMat: cardiganMat,
    skinMat,
  });
  const rightArm = buildArticulatedArm({
    side: 1,
    shoulderPos: { x: 0.152, y: 0.272, z: 0 },
    upperLen: 0.145,
    lowerLen: 0.145,
    upperRadius: 0.034,
    lowerRadius: 0.028,
    upperMat: cardiganMat,
    lowerMat: cardiganMat,
    skinMat,
  });
  torso.add(leftArm.shoulder, rightArm.shoulder);

  // Diz & ayak bileği eklemli bacaklar
  const leftLeg = buildArticulatedLeg({
    side: -1,
    hipX: 0.062,
    hipY: -0.04,
    thighLen: 0.22,
    shinLen: 0.21,
    thighRadius: 0.036,
    shinRadius: 0.029,
    pantsMat: tightsMat,
    shoeMat,
    soleMat,
    shoeDim: { length: 0.145, width: 0.07, height: 0.05 },
  });
  const rightLeg = buildArticulatedLeg({
    side: 1,
    hipX: 0.062,
    hipY: -0.04,
    thighLen: 0.22,
    shinLen: 0.21,
    thighRadius: 0.036,
    shinRadius: 0.029,
    pantsMat: tightsMat,
    shoeMat,
    soleMat,
    shoeDim: { length: 0.145, width: 0.07, height: 0.05 },
  });
  hips.add(leftLeg.hipJoint, rightLeg.hipJoint);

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
 * 1724 Osmanlı Mahalle Sakini / Esnafı / Seyyar Satıcısı — Tam Eklemli Yürüyebilen 3B Model
 */
export function buildOttomanNpc(npcDef, showLabel = true) {
  const { appearance, name, hasSherbetTank, hasSimitTray, hasBasket } = npcDef;
  const hScale = (appearance.height || 1.7) / 1.7;

  const root = new THREE.Group();
  root.name = `npc_${npcDef.id}`;
  root.add(getContactShadow(0.44 * hScale));

  const skinMat = new THREE.MeshPhysicalMaterial({ color: '#d8a680', roughness: 0.68 });
  const robeMat = makeFabricMaterial(appearance.robeColor, { roughness: 0.86, sheen: 0.32 });
  const vestMat = makeFabricMaterial(appearance.vestColor, {
    roughness: 0.82,
    sheen: 0.36,
    sheenColor: '#e9d8b8',
  });
  const sashMat = makeFabricMaterial(appearance.sashColor, { roughness: 0.78, sheen: 0.38 });
  const salvarMat = makeFabricMaterial('#2c241d', { roughness: 0.9 });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: '#c99738',
    metalness: 0.72,
    roughness: 0.34,
  });
  const shoeMat = new THREE.MeshPhysicalMaterial({ color: '#3b2114', roughness: 0.58 });

  const body = new THREE.Group();
  body.scale.setScalar(hScale);
  root.add(body);

  const hips = new THREE.Group();
  hips.position.y = 0.86;
  body.add(hips);

  // Şalvarlı yürüyen bacaklar (alt kaftanın içinden adım atar!)
  const leftLeg = buildArticulatedLeg({
    side: -1,
    hipX: 0.105,
    hipY: -0.02,
    thighLen: 0.42,
    shinLen: 0.38,
    thighRadius: 0.075,
    shinRadius: 0.052,
    pantsMat: salvarMat,
    shoeMat,
    soleMat: shoeMat,
    shoeDim: { length: 0.21, width: 0.095, height: 0.062 },
  });
  const rightLeg = buildArticulatedLeg({
    side: 1,
    hipX: 0.105,
    hipY: -0.02,
    thighLen: 0.42,
    shinLen: 0.38,
    thighRadius: 0.075,
    shinRadius: 0.052,
    pantsMat: salvarMat,
    shoeMat,
    soleMat: shoeMat,
    shoeDim: { length: 0.21, width: 0.095, height: 0.062 },
  });
  hips.add(leftLeg.hipJoint, rightLeg.hipJoint);

  // Kaftan / Entari etek kısmı (diz altı dökümlü kesim)
  const skirtPts = [
    new THREE.Vector2(0.275, -0.58),
    new THREE.Vector2(0.255, -0.32),
    new THREE.Vector2(0.22, -0.05),
    new THREE.Vector2(0.195, 0.09),
  ];
  const lowerRobe = new THREE.Mesh(new THREE.LatheGeometry(skirtPts, 28), robeMat);
  lowerRobe.scale.set(1.02, 1, 0.78);
  lowerRobe.castShadow = true;
  lowerRobe.receiveShadow = true;
  hips.add(lowerRobe);

  // Üst gövde & İşlemeli Yelek + Kuşak
  const torso = new THREE.Group();
  torso.position.y = 0.06;
  hips.add(torso);

  [0.01, 0.065].forEach((sy, idx) => {
    const fold = new THREE.Mesh(
      new THREE.TorusGeometry(0.192 + idx * 0.004, 0.04, 12, 28),
      sashMat
    );
    fold.rotation.x = Math.PI / 2;
    fold.scale.set(1.06, 0.78, 1);
    fold.position.y = sy;
    fold.castShadow = true;
    torso.add(fold);
  });

  const upperPts = [
    new THREE.Vector2(0.185, 0.04),
    new THREE.Vector2(0.205, 0.22),
    new THREE.Vector2(0.22, 0.4),
    new THREE.Vector2(0.145, 0.48),
    new THREE.Vector2(0.062, 0.5),
  ];
  const upperBody = new THREE.Mesh(new THREE.LatheGeometry(upperPts, 28), robeMat);
  upperBody.scale.set(1.04, 1, 0.72);
  upperBody.castShadow = true;
  torso.add(upperBody);

  const vest = new THREE.Mesh(
    new RoundedBoxGeometry(0.38, 0.4, 0.26, 4, 0.075),
    vestMat
  );
  vest.position.y = 0.27;
  vest.castShadow = true;
  torso.add(vest);

  [-0.045, 0.045].forEach((gx) => {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.39, 0.014), goldTrimMat);
    trim.position.set(gx, 0.27, 0.132);
    torso.add(trim);
  });

  // Dirsek eklemli kaftan kolları
  const leftArm = buildArticulatedArm({
    side: -1,
    shoulderPos: { x: 0.235, y: 0.42, z: 0 },
    upperLen: 0.24,
    lowerLen: 0.24,
    upperRadius: 0.056,
    lowerRadius: 0.044,
    upperMat: robeMat,
    lowerMat: robeMat,
    skinMat,
    cuffMat: goldTrimMat,
  });
  const rightArm = buildArticulatedArm({
    side: 1,
    shoulderPos: { x: 0.235, y: 0.42, z: 0 },
    upperLen: 0.24,
    lowerLen: 0.24,
    upperRadius: 0.056,
    lowerRadius: 0.044,
    upperMat: robeMat,
    lowerMat: robeMat,
    skinMat,
    cuffMat: goldTrimMat,
  });
  torso.add(leftArm.shoulder, rightArm.shoulder);

  // Boyun, Baş & 1724 Sarık / Yazma
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.1, 16), skinMat);
  neck.position.y = 0.52;
  torso.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.64;
  torso.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 30, 24), skinMat);
  head.scale.set(0.94, 1.04, 0.96);
  head.castShadow = true;
  headGroup.add(head);

  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.022, 6, 10), skinMat);
  nose.position.set(0, -0.006, 0.123);
  nose.rotation.x = 0.25;
  headGroup.add(nose);

  const faceTex = createFaceTexture({
    skinColor: '#d8a680',
    beard: Boolean(appearance.beard),
    blush: appearance.gender === 'female',
    smile: 0.72,
  });
  const faceShell = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.1312,
      30,
      24,
      -Math.PI * 0.35,
      Math.PI * 0.7,
      Math.PI * 0.22,
      Math.PI * 0.58
    ),
    new THREE.MeshPhysicalMaterial({ map: faceTex, roughness: 0.68 })
  );
  faceShell.rotation.y = Math.PI * 0.5;
  faceShell.scale.set(0.94, 1.04, 0.96);
  headGroup.add(faceShell);

  if (appearance.gender === 'female') {
    const scarfMat = makeFabricMaterial(appearance.headscarfColor || '#ece4d5', {
      roughness: 0.85,
      sheen: 0.35,
    });
    const scarf = new THREE.Mesh(
      new THREE.SphereGeometry(0.142, 26, 20, 0, Math.PI * 2, 0, Math.PI * 0.62),
      scarfMat
    );
    scarf.position.set(0, 0.012, -0.018);
    scarf.rotation.x = -0.35;
    scarf.castShadow = true;
    headGroup.add(scarf);

    const drapePts = [
      new THREE.Vector2(0.17, -0.2),
      new THREE.Vector2(0.145, -0.09),
      new THREE.Vector2(0.114, 0.0),
    ];
    const drape = new THREE.Mesh(new THREE.LatheGeometry(drapePts, 24), scarfMat);
    drape.position.set(0, -0.02, -0.026);
    headGroup.add(drape);
  } else {
    const kavukMat = makeFabricMaterial('#7f2222', { roughness: 0.84, sheen: 0.35 });
    const turbanMat = makeFabricMaterial(appearance.turbanColor || '#ede7da', {
      roughness: 0.84,
      sheen: 0.38,
    });
    const kavuk = new THREE.Mesh(new THREE.SphereGeometry(0.108, 22, 16), kavukMat);
    kavuk.scale.set(1, 1.2, 1);
    kavuk.position.y = 0.125;
    kavuk.castShadow = true;
    headGroup.add(kavuk);

    [0.075, 0.116].forEach((wy, idx) => {
      const wrap = new THREE.Mesh(
        new THREE.TorusGeometry(0.122 - idx * 0.01, 0.042 - idx * 0.006, 14, 30),
        turbanMat
      );
      wrap.rotation.x = Math.PI * 0.5 + (idx === 0 ? 0.08 : -0.06);
      wrap.position.y = wy;
      wrap.castShadow = true;
      headGroup.add(wrap);
    });
  }

  // Şerbetçi Süleyman'ın dövme pirinç güğümü
  if (hasSherbetTank) {
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: '#c9942a',
      metalness: 0.85,
      roughness: 0.26,
      clearcoat: 0.25,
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
    tank.position.set(0, 0.02, -0.24);
    tank.rotation.x = -0.1;
    tank.castShadow = true;
    torso.add(tank);

    const spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.06, 0.56, -0.2),
      new THREE.Vector3(0.16, 0.74, -0.1),
      new THREE.Vector3(0.22, 0.64, 0.1),
    ]);
    const spout = new THREE.Mesh(
      new THREE.TubeGeometry(spoutCurve, 18, 0.018, 12, false),
      brassMat
    );
    torso.add(spout);
  }

  // Simitçi Yusuf'un susamlı simit tablası
  if (hasSimitTray) {
    const trayMat = new THREE.MeshStandardMaterial({ color: '#6b3e1b', roughness: 0.76 });
    const simitMat = new THREE.MeshStandardMaterial({
      color: '#c2711b',
      roughness: 0.68,
      bumpMap: getFabricBump(),
      bumpScale: 0.015,
    });
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.036, 28), trayMat);
    tray.position.set(0, 0.94, 0.02);
    tray.castShadow = true;
    torso.add(tray);

    const trayRim = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.015, 10, 32), trayMat);
    trayRim.rotation.x = Math.PI / 2;
    trayRim.position.set(0, 0.96, 0.02);
    torso.add(trayRim);

    for (let s = 0; s < 7; s += 1) {
      const ang = (s / 7) * Math.PI * 2;
      const rad = s === 0 ? 0 : 0.155;
      const simit = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.023, 12, 24), simitMat);
      simit.rotation.x = Math.PI * 0.5;
      simit.position.set(Math.cos(ang) * rad, 0.985, 0.02 + Math.sin(ang) * rad);
      simit.castShadow = true;
      torso.add(simit);
    }
  }

  // Gezgin mahalle sakinleri için hasır pazar sepeti
  if (hasBasket) {
    const basketMat = makeFabricMaterial('#9a7748', { roughness: 0.92, bumpScale: 0.02 });
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.22, 16), basketMat);
    basket.position.set(0, -0.34, 0.06);
    basket.castShadow = true;
    rightArm.elbow.add(basket);
  }

  let label = null;
  if (showLabel && name) {
    label = createNameSprite(name, '#d4a353');
    label.position.y = 2.08 * hScale;
    root.add(label);
  }

  return {
    root,
    body,
    hips,
    baseHipY: 0.86,
    torso,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    label,
    def: npcDef,
    patrolAngle: npcDef.initialAngle || 0,
  };
}

/**
 * Doğal biyomekanik insan yürüyüşü, koşusu, zıplama, eğilme, uzanma ve sohbet animasyonu
 * (kalça salınımı + gövde karşı dönüşü + dirsek bükülmesi + diz/ayak bileği açısı!)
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

  const isMoving = speedRatio > 0.06;
  const freq = isRunning ? 10.8 : isCrouching ? 6.4 : 7.4;
  const phase = time * freq;
  const lerp = Math.min(1, dt * 11);

  const sinP = Math.sin(phase);
  const cosP = Math.cos(phase);

  // 1) Kalça dikey yaylanması + doğal yanal ağırlık aktarımı + pelvik dönüş
  const crouchDrop = isCrouching ? rig.baseHipY * 0.34 : 0;
  const strideBob =
    isMoving && isGrounded
      ? Math.abs(sinP) * (isRunning ? 0.048 : 0.026) - (isRunning ? 0.02 : 0.008)
      : Math.sin(time * 2.1) * 0.006;
  const targetHipY = rig.baseHipY - crouchDrop + strideBob;
  rig.hips.position.y += (targetHipY - rig.hips.position.y) * lerp;

  const targetHipX = isMoving && isGrounded ? cosP * (isRunning ? 0.022 : 0.015) : 0;
  rig.hips.position.x += (targetHipX - rig.hips.position.x) * lerp;

  const targetHipYaw = isMoving && isGrounded ? sinP * (isRunning ? 0.14 : 0.085) : 0;
  rig.hips.rotation.y += (targetHipYaw - rig.hips.rotation.y) * lerp;

  // 2) Üst gövde karşı dönüşü (insan yürüyüşündeki doğal omuz-kalça zıtlığı!) + nefes
  const targetTorsoPitch = isCrouching
    ? 0.34
    : isRunning && isMoving
    ? 0.16
    : isMoving
    ? 0.055
    : Math.sin(time * 1.9) * 0.015;
  const targetTorsoYaw = isMoving && isGrounded ? -sinP * (isRunning ? 0.18 : 0.1) : 0;
  const targetTorsoRoll = isMoving && isGrounded ? -cosP * (isRunning ? 0.045 : 0.025) : 0;
  rig.torso.rotation.x += (targetTorsoPitch - rig.torso.rotation.x) * lerp;
  rig.torso.rotation.y += (targetTorsoYaw - rig.torso.rotation.y) * lerp;
  rig.torso.rotation.z += (targetTorsoRoll - rig.torso.rotation.z) * lerp;

  if (!isGrounded) {
    // Havada atletik sıçrama duruşu
    rig.leftLeg.hipJoint.rotation.x += (-0.48 - rig.leftLeg.hipJoint.rotation.x) * lerp;
    rig.rightLeg.hipJoint.rotation.x += (0.24 - rig.rightLeg.hipJoint.rotation.x) * lerp;
    rig.leftLeg.kneeJoint.rotation.x += (0.78 - rig.leftLeg.kneeJoint.rotation.x) * lerp;
    rig.rightLeg.kneeJoint.rotation.x += (0.48 - rig.rightLeg.kneeJoint.rotation.x) * lerp;
    rig.leftLeg.ankleJoint.rotation.x += (0.28 - rig.leftLeg.ankleJoint.rotation.x) * lerp;
    rig.rightLeg.ankleJoint.rotation.x += (0.22 - rig.rightLeg.ankleJoint.rotation.x) * lerp;

    rig.leftArm.shoulder.rotation.x += (-0.65 - rig.leftArm.shoulder.rotation.x) * lerp;
    rig.rightArm.shoulder.rotation.x += (-0.55 - rig.rightArm.shoulder.rotation.x) * lerp;
    rig.leftArm.elbow.rotation.x += (-0.75 - rig.leftArm.elbow.rotation.x) * lerp;
    rig.rightArm.elbow.rotation.x += (-0.75 - rig.rightArm.elbow.rotation.x) * lerp;
  } else if (isMoving) {
    // 3) Doğal adım döngüsü: diz kaldırma + topuk basışı / parmak ucu itişi
    const legAmp = isRunning ? 0.78 : isCrouching ? 0.44 : 0.54;
    const crouchHipBias = isCrouching ? -0.56 : 0;
    const crouchKneeBias = isCrouching ? 1.04 : 0.06;

    const lHip = crouchHipBias + sinP * legAmp;
    const rHip = crouchHipBias - sinP * legAmp;
    const lKnee = crouchKneeBias + Math.max(0, -cosP) * (isRunning ? 1.05 : 0.62);
    const rKnee = crouchKneeBias + Math.max(0, cosP) * (isRunning ? 1.05 : 0.62);
    const lAnkle = -sinP * 0.22 + (lKnee > 0.35 ? 0.18 : -0.06);
    const rAnkle = sinP * 0.22 + (rKnee > 0.35 ? 0.18 : -0.06);

    rig.leftLeg.hipJoint.rotation.x += (lHip - rig.leftLeg.hipJoint.rotation.x) * lerp;
    rig.rightLeg.hipJoint.rotation.x += (rHip - rig.rightLeg.hipJoint.rotation.x) * lerp;
    rig.leftLeg.kneeJoint.rotation.x += (lKnee - rig.leftLeg.kneeJoint.rotation.x) * lerp;
    rig.rightLeg.kneeJoint.rotation.x += (rKnee - rig.rightLeg.kneeJoint.rotation.x) * lerp;
    rig.leftLeg.ankleJoint.rotation.x += (lAnkle - rig.leftLeg.ankleJoint.rotation.x) * lerp;
    rig.rightLeg.ankleJoint.rotation.x += (rAnkle - rig.rightLeg.ankleJoint.rotation.x) * lerp;

    // 4) Doğal dirsek bükümlü kol salınımı!
    const armAmp = isRunning ? 0.78 : isCrouching ? 0.34 : 0.46;
    const lShoulder = -sinP * armAmp;
    const rShoulder = sinP * armAmp;
    const lElbow = isRunning
      ? -1.15 - Math.max(0, -sinP) * 0.35
      : -0.24 - Math.max(0, -sinP) * 0.42;
    const rElbow = isRunning
      ? -1.15 - Math.max(0, sinP) * 0.35
      : -0.24 - Math.max(0, sinP) * 0.42;

    rig.leftArm.shoulder.rotation.x += (lShoulder - rig.leftArm.shoulder.rotation.x) * lerp;
    rig.leftArm.elbow.rotation.x += (lElbow - rig.leftArm.elbow.rotation.x) * lerp;
    rig.leftArm.shoulder.rotation.z += (0.06 - rig.leftArm.shoulder.rotation.z) * lerp;

    if (reachTimer <= 0) {
      rig.rightArm.shoulder.rotation.x += (rShoulder - rig.rightArm.shoulder.rotation.x) * lerp;
      rig.rightArm.elbow.rotation.x += (rElbow - rig.rightArm.elbow.rotation.x) * lerp;
      rig.rightArm.shoulder.rotation.z += (-0.06 - rig.rightArm.shoulder.rotation.z) * lerp;
    }
  } else {
    // 5) Doğal nefes alan & hafif ağırlık değiştiren duruş (Idle)
    const crouchHipBias = isCrouching ? -0.6 : 0;
    const crouchKneeBias = isCrouching ? 1.12 : 0.04;
    rig.leftLeg.hipJoint.rotation.x += (crouchHipBias - rig.leftLeg.hipJoint.rotation.x) * lerp;
    rig.rightLeg.hipJoint.rotation.x += (crouchHipBias - rig.rightLeg.hipJoint.rotation.x) * lerp;
    rig.leftLeg.kneeJoint.rotation.x += (crouchKneeBias - rig.leftLeg.kneeJoint.rotation.x) * lerp;
    rig.rightLeg.kneeJoint.rotation.x += (crouchKneeBias - rig.rightLeg.kneeJoint.rotation.x) * lerp;
    rig.leftLeg.ankleJoint.rotation.x += (0 - rig.leftLeg.ankleJoint.rotation.x) * lerp;
    rig.rightLeg.ankleJoint.rotation.x += (0 - rig.rightLeg.ankleJoint.rotation.x) * lerp;

    const idleSway = Math.sin(time * 1.8) * 0.035;
    rig.leftArm.shoulder.rotation.x += (idleSway - rig.leftArm.shoulder.rotation.x) * lerp;
    rig.leftArm.elbow.rotation.x += (-0.18 - rig.leftArm.elbow.rotation.x) * lerp;
    rig.leftArm.shoulder.rotation.z += (0.07 - rig.leftArm.shoulder.rotation.z) * lerp;

    if (reachTimer <= 0) {
      rig.rightArm.shoulder.rotation.x += (-idleSway - rig.rightArm.shoulder.rotation.x) * lerp;
      rig.rightArm.elbow.rotation.x += (-0.18 - rig.rightArm.elbow.rotation.x) * lerp;
      rig.rightArm.shoulder.rotation.z += (-0.07 - rig.rightArm.shoulder.rotation.z) * lerp;
    }
  }

  // Uzanma / Konuşma jestleri
  if (reachTimer > 0) {
    rig.rightArm.shoulder.rotation.x += (-1.2 - rig.rightArm.shoulder.rotation.x) * Math.min(1, dt * 16);
    rig.rightArm.elbow.rotation.x += (-0.35 - rig.rightArm.elbow.rotation.x) * Math.min(1, dt * 16);
    rig.rightArm.shoulder.rotation.z += (0.14 - rig.rightArm.shoulder.rotation.z) * Math.min(1, dt * 14);
  } else if (talkTimer > 0) {
    const gesture = Math.sin(time * 8.5) * 0.28;
    rig.leftArm.shoulder.rotation.x += (-0.52 + gesture - rig.leftArm.shoulder.rotation.x) * lerp;
    rig.rightArm.shoulder.rotation.x += (-0.52 - gesture - rig.rightArm.shoulder.rotation.x) * lerp;
    rig.leftArm.elbow.rotation.x += (-0.85 - rig.leftArm.elbow.rotation.x) * lerp;
    rig.rightArm.elbow.rotation.x += (-0.85 - rig.rightArm.elbow.rotation.x) * lerp;
    rig.headGroup.rotation.x += (Math.sin(time * 5.2) * 0.08 - rig.headGroup.rotation.x) * lerp;
  } else {
    const headLook = isMoving ? -targetTorsoYaw * 0.6 : Math.sin(time * 0.85) * 0.16;
    rig.headGroup.rotation.y += (headLook - rig.headGroup.rotation.y) * Math.min(1, dt * 5);
    rig.headGroup.rotation.x += ((isCrouching ? -0.22 : 0) - rig.headGroup.rotation.x) * lerp;
  }

  // Zeynep'in kavisli saç kuyruklarının doğal hareketi
  if (rig.pigtails && rig.pigtails.length > 0) {
    const bounce = isMoving ? Math.sin(phase * 2) * 0.16 : Math.sin(time * 2.1) * 0.03;
    rig.pigtails.forEach(({ pivot, side }) => {
      pivot.rotation.z = side * (0.05 + Math.abs(bounce));
      pivot.rotation.x = isMoving ? 0.18 + bounce * 0.45 : 0.04;
    });
  }
}

/**
 * 1724 Osmanlı NPC'leri için yürüyüş & canlı nefes/sohbet animasyonu
 */
export function animateNpcRig(npc, isWalking, time, idx, dt) {
  const lerp = Math.min(1, dt * 10);
  if (isWalking) {
    const phase = time * 6.8 + idx * 1.7;
    const sinP = Math.sin(phase);
    const cosP = Math.cos(phase);

    npc.hips.position.y = npc.baseHipY + Math.abs(sinP) * 0.025;
    npc.hips.rotation.y = sinP * 0.07;
    npc.torso.rotation.y = -sinP * 0.09;
    npc.torso.rotation.x = 0.04;

    npc.leftLeg.hipJoint.rotation.x = sinP * 0.48;
    npc.rightLeg.hipJoint.rotation.x = -sinP * 0.48;
    npc.leftLeg.kneeJoint.rotation.x = Math.max(0, -cosP) * 0.55;
    npc.rightLeg.kneeJoint.rotation.x = Math.max(0, cosP) * 0.55;

    npc.leftArm.shoulder.rotation.x = -sinP * 0.4;
    npc.leftArm.elbow.rotation.x = -0.25 - Math.max(0, -sinP) * 0.32;

    if (npc.def.hasSimitTray) {
      npc.rightArm.shoulder.rotation.x = -2.35;
      npc.rightArm.shoulder.rotation.z = -0.22;
      npc.rightArm.elbow.rotation.x = -0.4;
    } else if (npc.def.hasBasket) {
      npc.rightArm.shoulder.rotation.x = -0.22;
      npc.rightArm.elbow.rotation.x = -0.95;
    } else {
      npc.rightArm.shoulder.rotation.x = sinP * 0.4;
      npc.rightArm.elbow.rotation.x = -0.25 - Math.max(0, sinP) * 0.32;
    }
  } else {
    npc.hips.position.y = npc.baseHipY + Math.sin(time * 2.0 + idx) * 0.008;
    npc.torso.rotation.x += (Math.sin(time * 1.6 + idx) * 0.02 - npc.torso.rotation.x) * lerp;
    npc.headGroup.rotation.y = Math.sin(time * 0.8 + idx * 2.1) * 0.16;
    npc.leftArm.shoulder.rotation.x += (Math.sin(time * 1.5 + idx) * 0.05 - npc.leftArm.shoulder.rotation.x) * lerp;
    npc.leftArm.elbow.rotation.x += (-0.25 - npc.leftArm.elbow.rotation.x) * lerp;
    npc.rightArm.shoulder.rotation.x += (-Math.sin(time * 1.5 + idx) * 0.05 - npc.rightArm.shoulder.rotation.x) * lerp;
    npc.rightArm.elbow.rotation.x += (-0.25 - npc.rightArm.elbow.rotation.x) * lerp;
  }
}
