import * as THREE from 'three';

let maxAnisotropy = 16;

export function setTextureMaxAnisotropy(aniso) {
  maxAnisotropy = Math.max(4, Math.min(16, aniso || 8));
}

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function createRng(seedStart) {
  let seed = seedStart % 2147483647;
  if (seed <= 0) seed += 2147483646;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function addFineGrain(ctx, w, h, amount = 12, seed = 91) {
  const rand = createRng(seed);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const n = (rand() - 0.5) * 2 * amount;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n * 0.96));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n * 0.9));
  }
  ctx.putImageData(img, 0, 0);
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * 1024px Doğal Yıpranmış 1724 İstanbul Arnavut Kaldırımı (Color + Bump + Roughness)
 * Sıcak toprak/kumlu derzler ve doğal şekilli taş blokları
 */
export function createCobblestoneTextures(repeat = 24) {
  const size = 1024;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const { canvas: cRough, ctx: rCtx } = makeCanvas(size, size);
  const rand = createRng(1724);

  // Doğal tozlu toprak & harç zemini
  ctx.fillStyle = '#64594c';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#1c1c1c';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#f2f2f2';
  rCtx.fillRect(0, 0, size, size);

  // Zemin ton geçişi (güneş görmüş tozlu lekeler)
  for (let i = 0; i < 60; i += 1) {
    const mx = rand() * size;
    const my = rand() * size;
    const mr = 40 + rand() * 90;
    const g = ctx.createRadialGradient(mx, my, 4, mx, my, mr);
    g.addColorStop(0, rand() > 0.5 ? 'rgba(138, 121, 98, 0.25)' : 'rgba(72, 63, 52, 0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  const rows = 15;
  const rowH = size / rows;

  for (let r = 0; r < rows; r += 1) {
    let x = -((r % 2) * 34);
    while (x < size + 40) {
      const w = 52 + rand() * 38;
      const h = rowH - 6 - rand() * 5;
      const y = r * rowH + 3 + (rand() - 0.5) * 4;

      // Gerçekçi sıcak gri, kumtaşı ve bazalt taş tonları
      const palPick = rand();
      let baseR;
      let baseG;
      let baseB;
      if (palPick < 0.45) {
        // Sıcak kumtaşı grisi
        const l = 132 + Math.floor(rand() * 34);
        baseR = l + 10;
        baseG = l + 3;
        baseB = l - 9;
      } else if (palPick < 0.8) {
        // Koyu İstanbul bazaltı
        const l = 98 + Math.floor(rand() * 30);
        baseR = l + 4;
        baseG = l + 2;
        baseB = l - 2;
      } else {
        // Açık kalker taşı
        const l = 156 + Math.floor(rand() * 26);
        baseR = l + 8;
        baseG = l + 2;
        baseB = l - 10;
      }

      // Organik çokgen taş şekli (hafif kırık köşeli)
      const drawStonePath = (targetCtx) => {
        const px = x + 3;
        const py = y;
        const pw = w - 6;
        const ph = h;
        const c1 = 4 + rand() * 5;
        targetCtx.beginPath();
        targetCtx.moveTo(px + c1, py + (rand() - 0.5) * 2);
        targetCtx.lineTo(px + pw - c1, py + (rand() - 0.5) * 2);
        targetCtx.lineTo(px + pw + (rand() - 0.5) * 2, py + c1);
        targetCtx.lineTo(px + pw + (rand() - 0.5) * 2, py + ph - c1);
        targetCtx.lineTo(px + pw - c1, py + ph + (rand() - 0.5) * 2);
        targetCtx.lineTo(px + c1, py + ph + (rand() - 0.5) * 2);
        targetCtx.lineTo(px + (rand() - 0.5) * 2, py + ph - c1);
        targetCtx.lineTo(px + (rand() - 0.5) * 2, py + c1);
        targetCtx.closePath();
      };

      const grad = ctx.createLinearGradient(x, y, x + w * 0.6, y + h);
      grad.addColorStop(0, `rgb(${Math.min(235, baseR + 14)}, ${Math.min(230, baseG + 12)}, ${Math.min(220, baseB + 9)})`);
      grad.addColorStop(0.6, `rgb(${baseR}, ${baseG}, ${baseB})`);
      grad.addColorStop(1, `rgb(${Math.max(30, baseR - 22)}, ${Math.max(30, baseG - 22)}, ${Math.max(28, baseB - 20)})`);

      ctx.fillStyle = grad;
      drawStonePath(ctx);
      ctx.fill();

      // Taş yüzeyi ince aşınma çizgisi
      ctx.strokeStyle = 'rgba(235, 224, 205, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Bump haritası
      const bGrad = bCtx.createRadialGradient(
        x + w * 0.48,
        y + h * 0.46,
        4,
        x + w * 0.5,
        y + h * 0.5,
        Math.max(w, h) * 0.68
      );
      bGrad.addColorStop(0, '#f0f0f0');
      bGrad.addColorStop(0.75, '#b0b0b0');
      bGrad.addColorStop(1, '#3a3a3a');
      bCtx.fillStyle = bGrad;
      drawStonePath(bCtx);
      bCtx.fill();

      // Roughness (taşın orta tepesi yürünmekten hafif parlak)
      const rv = 135 + Math.floor(rand() * 45);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      drawStonePath(rCtx);
      rCtx.fill();

      x += w;
    }
  }

  addFineGrain(ctx, size, size, 13, 303);
  addFineGrain(bCtx, size, size, 9, 404);

  return {
    map: finalizeTexture(cColor, repeat, repeat, true),
    bumpMap: finalizeTexture(cBump, repeat, repeat, false),
    roughnessMap: finalizeTexture(cRough, repeat, repeat, false),
  };
}

/**
 * 1024px Tarihi Yıpranmış Osmanlı Küfeki Taşı Duvarı (Cami, Avlu Duvarı, Türbe)
 */
export function createOttomanStoneBrickPBR(repeatX = 3, repeatY = 2) {
  const size = 1024;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const { canvas: cRough, ctx: rCtx } = makeCanvas(size, size);
  const rand = createRng(1703);

  ctx.fillStyle = '#928775';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#323232';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#ececec';
  rCtx.fillRect(0, 0, size, size);

  let y = 0;
  let rowIdx = 0;
  while (y < size) {
    const isBrickBand = rowIdx % 4 === 3;
    if (!isBrickBand) {
      const h = 76 + (rowIdx % 2) * 14;
      let x = -((rowIdx * 47) % 85);
      while (x < size) {
        const w = 128 + Math.floor(rand() * 64);
        const shade = 166 + Math.floor(rand() * 32) - 14;
        const warm = Math.floor(rand() * 14);
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, `rgb(${shade + 12 + warm}, ${shade + 6 + Math.floor(warm * 0.7)}, ${shade - 8})`);
        g.addColorStop(1, `rgb(${shade - 2 + warm}, ${shade - 8 + Math.floor(warm * 0.6)}, ${shade - 20})`);

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(x + 3, y + 3, w - 6, h - 6, 3);
        ctx.fill();

        // Doğal yaşlanma / yağmur izi lekesi
        if (rand() > 0.62) {
          ctx.fillStyle = 'rgba(78, 72, 58, 0.14)';
          ctx.fillRect(x + 6, y + 4, w - 12, (h - 8) * (0.3 + rand() * 0.5));
        }

        bCtx.fillStyle = '#d8d8d8';
        bCtx.beginPath();
        bCtx.roundRect(x + 3, y + 3, w - 6, h - 6, 3);
        bCtx.fill();

        const rv = 185 + Math.floor(rand() * 35);
        rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rCtx.fillRect(x + 3, y + 3, w - 6, h - 6);

        x += w;
      }
      y += h;
    } else {
      // İnce Horasan tuğla hatılı
      for (let br = 0; br < 2; br += 1) {
        const h = 24;
        const off = br * 44;
        for (let x = -44; x < size + 44; x += 88) {
          const rVal = 136 + Math.floor(rand() * 26);
          ctx.fillStyle = `rgb(${rVal}, ${Math.floor(rVal * 0.52)}, ${Math.floor(rVal * 0.4)})`;
          ctx.fillRect(x + off + 3, y + 2, 82, h - 4);
          bCtx.fillStyle = '#bababa';
          bCtx.fillRect(x + off + 3, y + 2, 82, h - 4);
        }
        y += h;
      }
    }
    rowIdx += 1;
  }

  addFineGrain(ctx, size, size, 13, 701);
  addFineGrain(bCtx, size, size, 10, 702);

  return {
    map: finalizeTexture(cColor, repeatX, repeatY, true),
    bumpMap: finalizeTexture(cBump, repeatX, repeatY, false),
    roughnessMap: finalizeTexture(cRough, repeatX, repeatY, false),
  };
}

export function createOttomanStoneBrickTexture(repeatX = 3, repeatY = 2) {
  return createOttomanStoneBrickPBR(repeatX, repeatY).map;
}

/**
 * 512px Doğal Yaşlanmış Marmara Mermeri + İnce Oyma Kabartma Dokusu
 */
export function createMarblePBR(repeatX = 2, repeatY = 2, tint = '#ded5c6') {
  const size = 512;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const { canvas: cRough, ctx: rCtx } = makeCanvas(size, size);
  const rand = createRng(17249);

  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#c8c8c8';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#929292'; // Yarı mat doğal antik mermer
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 40; i += 1) {
    const cx = rand() * size;
    const cy = rand() * size;
    const r = 35 + rand() * 95;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    g.addColorStop(0, 'rgba(135, 124, 106, 0.16)');
    g.addColorStop(1, 'rgba(135, 124, 106, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  for (let v = 0; v < 28; v += 1) {
    ctx.strokeStyle =
      v % 3 === 0 ? 'rgba(115, 106, 94, 0.25)' : 'rgba(165, 155, 138, 0.26)';
    ctx.lineWidth = 1 + rand() * 2.8;
    ctx.beginPath();
    let vx = rand() * size;
    let vy = 0;
    ctx.moveTo(vx, vy);
    for (let step = 1; step <= 8; step += 1) {
      vx += (rand() - 0.45) * 68;
      vy = (step / 8) * size;
      ctx.lineTo(vx, vy);
    }
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(95, 86, 72, 0.22)';
  ctx.lineWidth = 2;
  bCtx.strokeStyle = '#555555';
  bCtx.lineWidth = 3;
  for (let y = 0; y <= size; y += 256) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(size, y);
    bCtx.stroke();
  }

  addFineGrain(ctx, size, size, 7, 811);

  return {
    map: finalizeTexture(cColor, repeatX, repeatY, true),
    bumpMap: finalizeTexture(cBump, repeatX, repeatY, false),
    roughnessMap: finalizeTexture(cRough, repeatX, repeatY, false),
  };
}

/**
 * 512px Oymalı Mermer Çeşme Kitabe & Arabesk Kabartma Paneli (Örnek görseldeki çeşme gibi!)
 */
export function createCarvedMarbleReliefPBR() {
  const size = 512;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);

  ctx.fillStyle = '#d6ccbc';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const drawFrame = (targetCtx, col, lw) => {
    targetCtx.strokeStyle = col;
    targetCtx.lineWidth = lw;
    targetCtx.strokeRect(20, 20, size - 40, size - 40);
    targetCtx.strokeRect(42, 42, size - 84, size - 84);
  };
  drawFrame(ctx, '#9f9380', 10);
  drawFrame(bCtx, '#e8e8e8', 10);

  // Üst dikdörtgen kitabe kartuşu
  ctx.fillStyle = '#c8bdab';
  ctx.fillRect(72, 68, size - 144, 92);
  ctx.strokeStyle = '#8d806c';
  ctx.lineWidth = 5;
  ctx.strokeRect(72, 68, size - 144, 92);
  bCtx.fillStyle = '#5c5c5c';
  bCtx.fillRect(72, 68, size - 144, 92);

  // İnce hat kabartması çizgileri
  ctx.strokeStyle = '#7e715e';
  ctx.lineWidth = 3;
  bCtx.strokeStyle = '#dcdcdc';
  bCtx.lineWidth = 3;
  for (let row = 0; row < 2; row += 1) {
    const ry = 98 + row * 34;
    ctx.beginPath();
    bCtx.beginPath();
    for (let x = 96; x < size - 96; x += 26) {
      ctx.moveTo(x, ry);
      ctx.quadraticCurveTo(x + 12, ry - 10, x + 22, ry + 4);
      bCtx.moveTo(x, ry);
      bCtx.quadraticCurveTo(x + 12, ry - 10, x + 22, ry + 4);
    }
    ctx.stroke();
    bCtx.stroke();
  }

  // Sivri Osmanlı Kemeri kabartması
  const drawArch = (targetCtx, strokeCol, fillCol) => {
    targetCtx.beginPath();
    targetCtx.moveTo(94, 468);
    targetCtx.lineTo(94, 305);
    targetCtx.quadraticCurveTo(94, 215, 256, 182);
    targetCtx.quadraticCurveTo(418, 215, 418, 305);
    targetCtx.lineTo(418, 468);
    targetCtx.closePath();
    if (fillCol) {
      targetCtx.fillStyle = fillCol;
      targetCtx.fill();
    }
    targetCtx.strokeStyle = strokeCol;
    targetCtx.lineWidth = 10;
    targetCtx.stroke();
  };

  drawArch(ctx, '#8b7e6b', '#bfb4a2');
  drawArch(bCtx, '#f0f0f0', '#484848');

  // Köşelik rozetleri (spandrel madalyonları)
  [
    [122, 206],
    [390, 206],
  ].forEach(([rx, ry]) => {
    ctx.fillStyle = '#b4a792';
    ctx.beginPath();
    ctx.arc(rx, ry, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7c705e';
    ctx.lineWidth = 3;
    ctx.stroke();
    bCtx.fillStyle = '#e0e0e0';
    bCtx.beginPath();
    bCtx.arc(rx, ry, 22, 0, Math.PI * 2);
    bCtx.fill();
  });

  // Merkez zarif vazo/lale rölyefi
  ctx.fillStyle = '#afa28e';
  ctx.beginPath();
  ctx.moveTo(256, 392);
  ctx.bezierCurveTo(212, 360, 218, 294, 256, 258);
  ctx.bezierCurveTo(294, 294, 300, 360, 256, 392);
  ctx.fill();
  bCtx.fillStyle = '#dcdcdc';
  bCtx.beginPath();
  bCtx.moveTo(256, 392);
  bCtx.bezierCurveTo(212, 360, 218, 294, 256, 258);
  bCtx.bezierCurveTo(294, 294, 300, 360, 256, 392);
  bCtx.fill();

  addFineGrain(ctx, size, size, 8, 919);

  return {
    map: finalizeTexture(cColor, 1, 1, true),
    bumpMap: finalizeTexture(cBump, 1, 1, false),
  };
}

/**
 * 512px İznik Çinisi (Doğal antika tonlarda sırlı seramik)
 */
export function createIznikTilePBR(repeatX = 2, repeatY = 1) {
  const size = 512;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const { canvas: cRough, ctx: rCtx } = makeCanvas(size, size);

  ctx.fillStyle = '#ebe6da';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#e0e0e0';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#383838';
  rCtx.fillRect(0, 0, size, size);

  const drawTile = (ox, oy, s) => {
    ctx.save();
    ctx.translate(ox, oy);

    ctx.strokeStyle = '#1f3b6e';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, s - 16, s - 16);

    ctx.strokeStyle = '#1b7a8a';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(20, 20, s - 40, s - 40);

    const cx = s / 2;
    const cy = s / 2;

    ctx.fillStyle = '#1f8a9c';
    ctx.beginPath();
    for (let i = 0; i < 16; i += 1) {
      const a = (i * Math.PI) / 8;
      const r = i % 2 === 0 ? s * 0.33 : s * 0.26;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1e3a6d';
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ebe6da';
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#a82c24';
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.11);
    ctx.bezierCurveTo(cx - s * 0.1, cy + s * 0.05, cx - s * 0.08, cy - s * 0.07, cx - s * 0.04, cy - s * 0.11);
    ctx.lineTo(cx, cy - s * 0.13);
    ctx.lineTo(cx + s * 0.04, cy - s * 0.11);
    ctx.bezierCurveTo(cx + s * 0.08, cy - s * 0.07, cx + s * 0.1, cy + s * 0.05, cx, cy + s * 0.11);
    ctx.fill();

    ctx.strokeStyle = 'rgba(100, 92, 82, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, s - 3, s - 3);
    ctx.restore();

    bCtx.strokeStyle = '#404040';
    bCtx.lineWidth = 5;
    bCtx.strokeRect(ox + 2, oy + 2, s - 4, s - 4);
    rCtx.strokeStyle = '#d4d4d4';
    rCtx.lineWidth = 5;
    rCtx.strokeRect(ox + 2, oy + 2, s - 4, s - 4);
  };

  drawTile(0, 0, 256);
  drawTile(256, 0, 256);
  drawTile(0, 256, 256);
  drawTile(256, 256, 256);
  addFineGrain(ctx, size, size, 6, 211);

  return {
    map: finalizeTexture(cColor, repeatX, repeatY, true),
    bumpMap: finalizeTexture(cBump, repeatX, repeatY, false),
    roughnessMap: finalizeTexture(cRough, repeatX, repeatY, false),
  };
}

export function createIznikTileTexture(repeatX = 2, repeatY = 1) {
  return createIznikTilePBR(repeatX, repeatY).map;
}

/**
 * 1024px Doğal Yıpranmış Ceviz/Sedir Osmanlı Ahşap Konak Kaplaması (Color + Bump + Roughness)
 * Örnek görseldeki sıcak kahverengi/eskitilmiş ahşap yalı baskısı tahtaları
 */
export function createOttomanTimberPlankPBR(baseColor = '#664f3a', repeatX = 1, repeatY = 1) {
  const size = 1024;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const { canvas: cRough, ctx: rCtx } = makeCanvas(size, size);
  const rand = createRng((baseColor.charCodeAt(1) || 77) * 97 + 1724);

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#b4b4b4';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#d6d6d6';
  rCtx.fillRect(0, 0, size, size);

  const plankH = 32;
  for (let y = 0; y < size; y += plankH) {
    const shade = (rand() - 0.5) * 26;
    ctx.fillStyle =
      shade > 0
        ? `rgba(230, 205, 175, ${(shade / 165).toFixed(3)})`
        : `rgba(24, 15, 8, ${(-shade / 115).toFixed(3)})`;
    ctx.fillRect(0, y, size, plankH - 3);

    // Yoğun ahşap damarları
    ctx.strokeStyle = 'rgba(32, 18, 9, 0.14)';
    ctx.lineWidth = 1.4;
    for (let g = 0; g < 4; g += 1) {
      const gy = y + 4 + g * 7;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(size * 0.33, gy + (rand() - 0.5) * 5, size * 0.66, gy + (rand() - 0.5) * 5, size, gy);
      ctx.stroke();
    }

    // Bindirme gölgesi
    const seamG = ctx.createLinearGradient(0, y + plankH - 7, 0, y + plankH);
    seamG.addColorStop(0, 'rgba(18, 10, 5, 0)');
    seamG.addColorStop(1, 'rgba(18, 10, 5, 0.52)');
    ctx.fillStyle = seamG;
    ctx.fillRect(0, y + plankH - 7, size, 7);

    bCtx.fillStyle = '#383838';
    bCtx.fillRect(0, y + plankH - 4, size, 4);
  }

  // Dikey yaşlanma izleri
  for (let s = 0; s < 22; s += 1) {
    const sx = rand() * size;
    const sw = 18 + rand() * 48;
    const sg = ctx.createLinearGradient(sx, 0, sx, size);
    sg.addColorStop(0, 'rgba(28, 18, 10, 0.16)');
    sg.addColorStop(0.5, 'rgba(28, 18, 10, 0.04)');
    sg.addColorStop(1, 'rgba(28, 18, 10, 0.14)');
    ctx.fillStyle = sg;
    ctx.fillRect(sx, 0, sw, size);
  }

  addFineGrain(ctx, size, size, 10, 923);
  addFineGrain(bCtx, size, size, 8, 924);

  return {
    map: finalizeTexture(cColor, repeatX, repeatY, true),
    bumpMap: finalizeTexture(cBump, repeatX, repeatY, false),
    roughnessMap: finalizeTexture(cRough, repeatX, repeatY, false),
  };
}

export function createOttomanHouseFacadePBR(baseColor = '#664f3a') {
  return createOttomanTimberPlankPBR(baseColor, 1, 1);
}

export function createOttomanHouseFacade(baseColor = '#664f3a') {
  return createOttomanTimberPlankPBR(baseColor, 1, 1).map;
}

/**
 * 512px Alaturka Yıpranmış Kiremit Çatı (Örnek görseldeki sıcak toprak kiremit)
 */
export function createRoofTilePBR(repeatX = 3, repeatY = 2) {
  const size = 512;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const rand = createRng(17241);

  ctx.fillStyle = '#5e2c1c';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#202020';
  bCtx.fillRect(0, 0, size, size);

  const rows = 10;
  const cols = 10;
  const tw = size / cols;
  const th = size / rows;

  for (let row = 0; row < rows; row += 1) {
    const y = row * th;
    for (let col = 0; col < cols; col += 1) {
      const x = col * tw;
      const v = (rand() - 0.5) * 34;
      const rHi = Math.min(185, Math.max(108, Math.floor(148 + v)));
      const gHi = Math.floor(rHi * 0.52 + (rand() - 0.5) * 10);
      const bHi = Math.floor(rHi * 0.36 + (rand() - 0.5) * 8);

      const g = ctx.createLinearGradient(x, y, x + tw, y);
      g.addColorStop(0, `rgb(${Math.floor(rHi * 0.55)}, ${Math.floor(gHi * 0.54)}, ${Math.floor(bHi * 0.52)})`);
      g.addColorStop(0.45, `rgb(${rHi}, ${gHi}, ${bHi})`);
      g.addColorStop(1, `rgb(${Math.floor(rHi * 0.44)}, ${Math.floor(gHi * 0.44)}, ${Math.floor(bHi * 0.42)})`);

      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 3, tw - 4, th - 3, [14, 14, 3, 3]);
      ctx.fill();

      ctx.fillStyle = 'rgba(20, 10, 5, 0.42)';
      ctx.fillRect(x + 2, y + th - 4, tw - 4, 4);

      const bg = bCtx.createLinearGradient(x, y, x + tw, y);
      bg.addColorStop(0, '#444444');
      bg.addColorStop(0.5, '#f0f0f0');
      bg.addColorStop(1, '#333333');
      bCtx.fillStyle = bg;
      bCtx.beginPath();
      bCtx.roundRect(x + 2, y + 3, tw - 4, th - 3, [14, 14, 3, 3]);
      bCtx.fill();
    }
  }

  addFineGrain(ctx, size, size, 12, 513);

  return {
    map: finalizeTexture(cColor, repeatX, repeatY, true),
    bumpMap: finalizeTexture(cBump, repeatX, repeatY, false),
  };
}

export function createRoofTileTexture(repeatX = 3, repeatY = 2) {
  return createRoofTilePBR(repeatX, repeatY).map;
}

/**
 * 512px Doğal Kurşun Kubbe & Çeşme Çatısı Dokusu (Kenetli eskitilmiş kurşun patina)
 */
export function createLeadDomePBR() {
  const size = 512;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const { canvas: cRough, ctx: rCtx } = makeCanvas(size, size);

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#8d969c');
  grad.addColorStop(0.5, '#727b82');
  grad.addColorStop(1, '#586168');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#8e8e8e';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#888888';
  rCtx.fillRect(0, 0, size, size);

  for (let x = 0; x < size; x += 28) {
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(x, 0, 3, size);
    ctx.fillStyle = 'rgba(20,26,32,0.34)';
    ctx.fillRect(x + 3, 0, 3, size);
    bCtx.fillStyle = '#ffffff';
    bCtx.fillRect(x, 0, 4, size);
    rCtx.fillStyle = '#5a5a5a';
    rCtx.fillRect(x, 0, 4, size);
  }

  for (let y = 0; y < size; y += 64) {
    ctx.fillStyle = 'rgba(20,26,32,0.16)';
    ctx.fillRect(0, y, size, 3);
    bCtx.fillStyle = '#585858';
    bCtx.fillRect(0, y, size, 3);
  }

  addFineGrain(ctx, size, size, 10, 619);

  return {
    map: finalizeTexture(cColor, 2, 1, true),
    bumpMap: finalizeTexture(cBump, 2, 1, false),
    roughnessMap: finalizeTexture(cRough, 2, 1, false),
  };
}

export function createLeadDomeTexture() {
  return createLeadDomePBR().map;
}

/**
 * 512px Doğal Keten / Çizgili Osmanlı Çarşı Tentesi Dokusu
 */
export function createStripedAwningTexture(mainColor = '#d4c6ae', stripeColor = '#bfb096') {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.fillStyle = mainColor;
  ctx.fillRect(0, 0, size, size);

  const stripeW = 54;
  for (let x = 0; x < size; x += stripeW * 2) {
    ctx.fillStyle = stripeColor;
    ctx.fillRect(x, 0, stripeW, size);
  }

  // Kumaş dokusu & hafif güneş yıpranması
  ctx.fillStyle = 'rgba(42, 32, 20, 0.08)';
  for (let y = 0; y < size; y += 6) {
    ctx.fillRect(0, y, size, 2);
  }
  addFineGrain(ctx, size, size, 11, 888);

  return finalizeTexture(canvas, 2, 1, true);
}

/**
 * 512px Eskitilmiş Ahşap Kasa / Sandık Dokusu + Bump
 */
export function createWoodCratePBR() {
  const size = 512;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const rand = createRng(411);

  ctx.fillStyle = '#7d5634';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#b4b4b4';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 64) {
    const shade = Math.floor((rand() - 0.5) * 18);
    ctx.fillStyle = `rgb(${128 + shade}, ${88 + Math.floor(shade * 0.7)}, ${52 + Math.floor(shade * 0.5)})`;
    ctx.fillRect(0, y, size, 60);
    ctx.fillStyle = '#3d2511';
    ctx.fillRect(0, y + 60, size, 4);
    bCtx.fillStyle = '#383838';
    bCtx.fillRect(0, y + 60, size, 4);
  }

  ctx.strokeStyle = '#56361a';
  ctx.lineWidth = 40;
  ctx.strokeRect(20, 20, size - 40, size - 40);
  bCtx.strokeStyle = '#ececec';
  bCtx.lineWidth = 40;
  bCtx.strokeRect(20, 20, size - 40, size - 40);

  ctx.beginPath();
  ctx.moveTo(40, 40);
  ctx.lineTo(size - 40, size - 40);
  ctx.lineWidth = 30;
  ctx.stroke();

  addFineGrain(ctx, size, size, 12, 412);

  return {
    map: finalizeTexture(cColor, 1, 1, true),
    bumpMap: finalizeTexture(cBump, 1, 1, false),
  };
}

export function createWoodCrateTexture() {
  return createWoodCratePBR().map;
}

/**
 * 512px Gerçekçi Çınar Gövdesi Kabuğu (Alacalı açık/koyu çınar kabuğu)
 */
export function createBarkPBR(repeatX = 2, repeatY = 3, isPlaneTree = false) {
  const size = 512;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const rand = createRng(isPlaneTree ? 1729 : 991);

  ctx.fillStyle = isPlaneTree ? '#70685b' : '#4e3b2b';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  if (isPlaneTree) {
    // Çınar ağacının karakteristik soyulan krem/gri/zeytin alacalı kabuğu!
    for (let i = 0; i < 95; i += 1) {
      const px = rand() * size;
      const py = rand() * size;
      const rw = 16 + rand() * 34;
      const rh = 34 + rand() * 72;
      const pick = rand();
      ctx.fillStyle =
        pick < 0.35
          ? 'rgba(170, 162, 142, 0.55)'
          : pick < 0.7
          ? 'rgba(96, 90, 74, 0.58)'
          : 'rgba(64, 58, 46, 0.55)';
      ctx.beginPath();
      ctx.ellipse(px, py, rw, rh, (rand() - 0.5) * 0.3, 0, Math.PI * 2);
      ctx.fill();

      bCtx.fillStyle = pick < 0.4 ? '#c6c6c6' : '#424242';
      bCtx.beginPath();
      bCtx.ellipse(px, py, rw * 0.8, rh * 0.8, 0, 0, Math.PI * 2);
      bCtx.fill();
    }
  } else {
    for (let i = 0; i < 140; i += 1) {
      const x = rand() * size;
      const w = 4 + rand() * 14;
      const shade = Math.floor(rand() * 32);
      ctx.fillStyle =
        rand() > 0.4
          ? `rgb(${68 + shade}, ${52 + Math.floor(shade * 0.7)}, ${36 + Math.floor(shade * 0.5)})`
          : `rgb(${42 + shade}, ${32 + Math.floor(shade * 0.7)}, ${22 + Math.floor(shade * 0.5)})`;
      ctx.fillRect(x, 0, w, size);
      bCtx.fillStyle = rand() > 0.45 ? '#d0d0d0' : '#2a2a2a';
      bCtx.fillRect(x, 0, w * 0.7, size);
    }
  }

  addFineGrain(ctx, size, size, 12, 992);

  return {
    map: finalizeTexture(cColor, repeatX, repeatY, true),
    bumpMap: finalizeTexture(cBump, repeatX, repeatY, false),
  };
}

/**
 * 512px ALPHA-CUTOUT BOTANİK ÇINAR YAPRAK KÜMESİ DOKUSU!
 * Örnek görseldeki güneş süzen, doğal yapraklı ulu çınar tacı için!
 */
export function createPlaneTreeFoliageTexture() {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  const rand = createRng(172477);

  ctx.clearRect(0, 0, size, size);

  // İnce dallar
  ctx.strokeStyle = '#5a4a38';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let b = 0; b < 6; b += 1) {
    const ang = (b / 6) * Math.PI * 2 + rand() * 0.4;
    ctx.beginPath();
    ctx.moveTo(256, 256);
    ctx.quadraticCurveTo(
      256 + Math.cos(ang) * 90 + (rand() - 0.5) * 30,
      256 + Math.sin(ang) * 90 + (rand() - 0.5) * 30,
      256 + Math.cos(ang) * 185,
      256 + Math.sin(ang) * 185
    );
    ctx.stroke();
  }

  // Güneş ışıklı zeytin-yeşil, altın-yeşil ve gölgeli koyu çınar yaprakları
  const leafPalette = [
    '#526b32',
    '#677e39',
    '#7c8f42',
    '#435a2a',
    '#8f9c4a',
    '#3d5227',
    '#a3a852',
  ];

  const drawPlaneLeaf = (lx, ly, r, rot, col) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.fillStyle = col;
    ctx.beginPath();
    // 5 loplu çınar yaprağı silueti
    const lobes = [
      [-0.95, 0.2],
      [-0.65, -0.55],
      [0, -1.0],
      [0.65, -0.55],
      [0.95, 0.2],
    ];
    ctx.moveTo(0, r * 0.45);
    lobes.forEach(([px, py]) => {
      ctx.lineTo(px * r * 0.48, py * r * 0.48);
      ctx.lineTo(px * r, py * r);
    });
    ctx.closePath();
    ctx.fill();

    // İnce yaprak damarı
    ctx.strokeStyle = 'rgba(220, 224, 155, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.4);
    ctx.lineTo(0, -r * 0.78);
    ctx.stroke();
    ctx.restore();
  };

  for (let i = 0; i < 115; i += 1) {
    const ang = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand()) * 205;
    const lx = 256 + Math.cos(ang) * dist;
    const ly = 256 + Math.sin(ang) * dist;
    const r = 18 + rand() * 20;
    const col = leafPalette[Math.floor(rand() * leafPalette.length)];
    drawPlaneLeaf(lx, ly, r, rand() * Math.PI * 2, col);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 256px Dokuma Kumaş Bump Haritası
 */
export function createFabricBumpTexture(repeatX = 4, repeatY = 4) {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const bright = ((x + y) / 4) % 2 === 0;
      ctx.fillStyle = bright ? '#969696' : '#6c6c6c';
      ctx.fillRect(x, y, 2, 2);
    }
  }
  return finalizeTexture(canvas, repeatX, repeatY, false);
}

/**
 * 512px Antika Anadolu Halısı Dokusu
 */
export function createCarpetTexture() {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.fillStyle = '#752224';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#c28c3a';
  ctx.lineWidth = 24;
  ctx.strokeRect(20, 20, size - 40, size - 40);

  ctx.strokeStyle = '#1f365c';
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 48, size - 96, size - 96);

  ctx.strokeStyle = '#e8dcc2';
  ctx.lineWidth = 4;
  ctx.strokeRect(64, 64, size - 128, size - 128);

  [156, 356].forEach((cy) => {
    ctx.fillStyle = '#1f365c';
    ctx.beginPath();
    ctx.moveTo(256, cy - 72);
    ctx.lineTo(352, cy);
    ctx.lineTo(256, cy + 72);
    ctx.lineTo(160, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#d49e44';
    ctx.beginPath();
    ctx.moveTo(256, cy - 42);
    ctx.lineTo(312, cy);
    ctx.lineTo(256, cy + 42);
    ctx.lineTo(200, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#992822';
    ctx.beginPath();
    ctx.arc(256, cy, 18, 0, Math.PI * 2);
    ctx.fill();
  });

  addFineGrain(ctx, size, size, 13, 333);
  return finalizeTexture(canvas, 1, 1, true);
}

/**
 * 512px Zeynep'in Siyah Çiçekli Elbise Dokusu
 */
export function createZeynepFloralDressTexture() {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.fillStyle = '#171920';
  ctx.fillRect(0, 0, size, size);

  const rand = createRng(4041);
  const flowerColors = ['#f3a6c8', '#f2a4ac', '#f6ecee', '#e8798e', '#ecd98f'];

  for (let i = 0; i < 210; i += 1) {
    const cx = rand() * size;
    const cy = rand() * size;
    const r = 4.2 + rand() * 3.6;
    const color = flowerColors[Math.floor(rand() * flowerColors.length)];

    ctx.fillStyle = '#4c6e22';
    ctx.beginPath();
    ctx.ellipse(cx + r * 1.1, cy + r * 0.7, r * 1.0, r * 0.45, 0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = color;
    for (let p = 0; p < 5; p += 1) {
      const ang = (p * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * r * 0.76, cy + Math.sin(ang) * r * 0.76, r * 0.54, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f5e48d';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }

  addFineGrain(ctx, size, size, 5, 405);
  return finalizeTexture(canvas, 2, 2, true);
}

/**
 * 512px Yumuşak Gölgeli Gerçekçi Karakter Yüz Dokusu
 */
export function createFaceTexture({
  skinColor = '#dfb18e',
  eyeColor = '#2b1b14',
  lipColor = '#b96d65',
  blush = true,
  beard = false,
  smile = 1,
}) {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);

  const skinGrad = ctx.createRadialGradient(256, 224, 40, 256, 256, 300);
  skinGrad.addColorStop(0, skinColor);
  skinGrad.addColorStop(1, '#bd8e6b');
  ctx.fillStyle = skinGrad;
  ctx.fillRect(0, 0, size, size);

  if (blush) {
    [154, 358].forEach((bx) => {
      const bg = ctx.createRadialGradient(bx, 294, 4, bx, 294, 48);
      bg.addColorStop(0, 'rgba(215, 114, 108, 0.26)');
      bg.addColorStop(1, 'rgba(215, 114, 108, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, 294, 48, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  [176, 336].forEach((ex) => {
    const eg = ctx.createRadialGradient(ex, 232, 8, ex, 234, 48);
    eg.addColorStop(0, 'rgba(120, 74, 52, 0.2)');
    eg.addColorStop(1, 'rgba(120, 74, 52, 0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(ex, 234, 48, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.strokeStyle = '#251812';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(126, 188);
  ctx.quadraticCurveTo(174, 170, 222, 186);
  ctx.moveTo(290, 186);
  ctx.quadraticCurveTo(338, 170, 386, 188);
  ctx.stroke();

  [176, 336].forEach((ex) => {
    const sclG = ctx.createLinearGradient(ex, 212, ex, 256);
    sclG.addColorStop(0, '#d6dce4');
    sclG.addColorStop(0.35, '#fbfbfb');
    sclG.addColorStop(1, '#eeeeee');
    ctx.fillStyle = sclG;
    ctx.beginPath();
    ctx.ellipse(ex, 234, 32, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    const irisG = ctx.createRadialGradient(ex, 238, 4, ex, 234, 19);
    irisG.addColorStop(0, '#5a3a26');
    irisG.addColorStop(0.65, eyeColor);
    irisG.addColorStop(1, '#120a07');
    ctx.fillStyle = irisG;
    ctx.beginPath();
    ctx.arc(ex, 234, 18.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#070709';
    ctx.beginPath();
    ctx.arc(ex, 234, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.arc(ex - 6, 227, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1c120d';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(ex, 238, 32, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  });

  if (beard) {
    const bGrad = ctx.createLinearGradient(256, 320, 256, 512);
    bGrad.addColorStop(0, '#36261d');
    bGrad.addColorStop(1, '#1d130e');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.moveTo(116, 330);
    ctx.quadraticCurveTo(256, 488, 396, 330);
    ctx.lineTo(394, 512);
    ctx.lineTo(118, 512);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#231711';
    ctx.lineWidth = 17;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(182, 326);
    ctx.quadraticCurveTo(256, 304, 330, 326);
    ctx.stroke();
  }

  ctx.strokeStyle = lipColor;
  ctx.lineWidth = 8.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(210, 344);
  ctx.quadraticCurveTo(256, 344 + smile * 30, 302, 344);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 1024px Eskitilmiş Ahşap / Mermer Osmanlı Tabelası
 */
export function createSignTexture(title, subtitle = '', bg = '#2b2016', border = '#c89b4b') {
  const { canvas, ctx } = makeCanvas(1024, 320);

  const bgGrad = ctx.createLinearGradient(0, 0, 0, 320);
  bgGrad.addColorStop(0, bg);
  bgGrad.addColorStop(1, '#17110c');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 320);

  ctx.strokeStyle = border;
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 996, 292);

  ctx.strokeStyle = 'rgba(244, 228, 190, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, 960, 256);

  ctx.fillStyle = '#f5e8cc';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 8;
  ctx.font = 'bold 74px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 512, subtitle ? 124 : 162);

  if (subtitle) {
    ctx.fillStyle = '#dfc07c';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText(subtitle, 512, 224);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Yumuşak Karakter Zemin Temas Gölgesi
 */
export function createContactShadowTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(18, 13, 8, 0.56)');
  g.addColorStop(0.55, 'rgba(18, 13, 8, 0.24)');
  g.addColorStop(1, 'rgba(18, 13, 8, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
