import * as THREE from 'three';

let maxAnisotropy = 8;

export function setTextureMaxAnisotropy(aniso) {
  maxAnisotropy = Math.max(4, Math.min(16, aniso || 8));
}

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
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
 * 1024px HD Arnavut Kaldırımı (Color + Bump + Roughness PBR set)
 */
export function createCobblestoneTextures(repeat = 26) {
  const size = 1024;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const { canvas: cRough, ctx: rCtx } = makeCanvas(size, size);

  // Derz harcı ve hafif yosunlu toprak zemin
  ctx.fillStyle = '#3f3830';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#141414';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#f2f2f2'; // Derz çok mat
  rCtx.fillRect(0, 0, size, size);

  const rand = createRng(1724);

  // Derz içine ince toprak ve yosun lekeleri
  for (let i = 0; i < 160; i += 1) {
    const mx = rand() * size;
    const my = rand() * size;
    const mr = 8 + rand() * 24;
    ctx.fillStyle =
      rand() > 0.65
        ? 'rgba(72, 92, 54, 0.24)'
        : 'rgba(92, 78, 62, 0.22)';
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }

  const rows = 14;
  const cols = 14;
  const cellW = size / cols;
  const cellH = size / rows;

  for (let r = 0; r < rows; r += 1) {
    const offset = (r % 2) * (cellW * 0.5);
    for (let c = -1; c <= cols; c += 1) {
      const jitterX = (rand() - 0.5) * 6;
      const jitterY = (rand() - 0.5) * 5;
      const x = c * cellW + offset + jitterX;
      const y = r * cellH + jitterY;
      const w = cellW - 7 - rand() * 5;
      const h = cellH - 7 - rand() * 5;
      const radius = 10 + rand() * 6;

      // Gerçek İstanbul granit/bazalt/kalker renk çeşitliliği
      const baseLum = 118 + Math.floor(rand() * 52);
      const warmTint = rand() > 0.35 ? 1 : -1;
      const tR = Math.min(240, baseLum + warmTint * Math.floor(rand() * 18) + 8);
      const tG = Math.min(235, baseLum + warmTint * Math.floor(rand() * 10) + 2);
      const tB = Math.min(230, baseLum - warmTint * Math.floor(rand() * 12) - 4);

      const grad = ctx.createRadialGradient(
        x + w * 0.35,
        y + h * 0.3,
        4,
        x + w * 0.5,
        y + h * 0.52,
        w * 0.78
      );
      grad.addColorStop(0, `rgb(${Math.min(255, tR + 22)}, ${Math.min(255, tG + 19)}, ${Math.min(255, tB + 16)})`);
      grad.addColorStop(0.65, `rgb(${tR}, ${tG}, ${tB})`);
      grad.addColorStop(1, `rgb(${Math.max(20, tR - 30)}, ${Math.max(20, tG - 30)}, ${Math.max(20, tB - 28)})`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x + 3, y + 3, w, h, radius);
      ctx.fill();

      // Taş kenar aşınma vurgusu
      ctx.strokeStyle = 'rgba(255, 245, 230, 0.14)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Bump haritası (kubbeli taş yüzeyi)
      const bGrad = bCtx.createRadialGradient(
        x + w * 0.48,
        y + h * 0.45,
        3,
        x + w * 0.5,
        y + h * 0.5,
        w * 0.68
      );
      bGrad.addColorStop(0, '#ffffff');
      bGrad.addColorStop(0.75, '#b6b6b6');
      bGrad.addColorStop(1, '#4c4c4c');
      bCtx.fillStyle = bGrad;
      bCtx.beginPath();
      bCtx.roundRect(x + 3, y + 3, w, h, radius);
      bCtx.fill();

      // Roughness haritası (aşınmış taş tepeleri hafif parlak, kenarları mat)
      const smoothVal = 110 + Math.floor(rand() * 48);
      const rGrad = rCtx.createRadialGradient(
        x + w * 0.5,
        y + h * 0.5,
        3,
        x + w * 0.5,
        y + h * 0.5,
        w * 0.68
      );
      rGrad.addColorStop(0, `rgb(${smoothVal}, ${smoothVal}, ${smoothVal})`);
      rGrad.addColorStop(1, '#d8d8d8');
      rCtx.fillStyle = rGrad;
      rCtx.beginPath();
      rCtx.roundRect(x + 3, y + 3, w, h, radius);
      rCtx.fill();
    }
  }

  addFineGrain(ctx, size, size, 10, 303);
  addFineGrain(bCtx, size, size, 8, 404);

  return {
    map: finalizeTexture(cColor, repeat, repeat, true),
    bumpMap: finalizeTexture(cBump, repeat, repeat, false),
    roughnessMap: finalizeTexture(cRough, repeat, repeat, false),
  };
}

/**
 * 1024px HD Almaşık Osmanlı Küfeki Taşı & Horasan Tuğlası (Color + Bump + Roughness)
 */
export function createOttomanStoneBrickPBR(repeatX = 3, repeatY = 2) {
  const size = 1024;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const { canvas: cRough, ctx: rCtx } = makeCanvas(size, size);

  const rand = createRng(1703);

  // Horasan kireç harcı
  ctx.fillStyle = '#c8baa4';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#383838';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#f0f0f0';
  rCtx.fillRect(0, 0, size, size);

  let y = 0;
  let band = 0;
  while (y < size) {
    if (band % 2 === 0) {
      // Kesme Küfeki Taşı sırası
      const h = 88;
      let x = -((band * 37) % 70);
      while (x < size) {
        const w = 136 + Math.floor(rand() * 44);
        const shade = 204 + Math.floor(rand() * 26) - 10;
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, `rgb(${shade + 14}, ${shade + 7}, ${shade - 8})`);
        g.addColorStop(1, `rgb(${shade + 2}, ${shade - 5}, ${shade - 20})`);

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 4);
        ctx.fill();

        // İnce traverten damarları ve aşınma
        ctx.strokeStyle = 'rgba(110, 92, 72, 0.22)';
        ctx.lineWidth = 2;
        ctx.stroke();

        bCtx.fillStyle = '#dcdcdc';
        bCtx.beginPath();
        bCtx.roundRect(x + 4, y + 4, w - 8, h - 8, 4);
        bCtx.fill();

        const rv = 175 + Math.floor(rand() * 32);
        rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rCtx.fillRect(x + 4, y + 4, w - 8, h - 8);

        x += w;
      }
      y += h;
    } else {
      // 3 ince kırmızı Osmanlı Horasan tuğlası sırası
      for (let row = 0; row < 3; row += 1) {
        const h = 28;
        const off = (row % 2) * 48;
        for (let x = -48; x < size + 48; x += 96) {
          const rVal = 144 + Math.floor(rand() * 34);
          const gVal = Math.floor(rVal * 0.44 + rand() * 8);
          const bVal = Math.floor(rVal * 0.33 + rand() * 6);
          ctx.fillStyle = `rgb(${rVal}, ${gVal}, ${bVal})`;
          ctx.beginPath();
          ctx.roundRect(x + off + 3, y + 3, 88, h - 6, 3);
          ctx.fill();

          bCtx.fillStyle = '#c4c4c4';
          bCtx.beginPath();
          bCtx.roundRect(x + off + 3, y + 3, 88, h - 6, 3);
          bCtx.fill();

          rCtx.fillStyle = '#dcdcdc';
          rCtx.fillRect(x + off + 3, y + 3, 88, h - 6);
        }
        y += h;
      }
    }
    band += 1;
  }

  addFineGrain(ctx, size, size, 12, 701);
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
 * 512px HD Marmara / Prokonnesos Damarlı Mermer (Color + Bump + Roughness)
 */
export function createMarblePBR(repeatX = 2, repeatY = 2, tint = '#f2ece1') {
  const size = 512;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const { canvas: cRough, ctx: rCtx } = makeCanvas(size, size);
  const rand = createRng(17249);

  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#c8c8c8';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#5c5c5c'; // Cilalı mermer parlaklığı
  rCtx.fillRect(0, 0, size, size);

  // Yumuşak mermer bulutları
  for (let i = 0; i < 36; i += 1) {
    const cx = rand() * size;
    const cy = rand() * size;
    const r = 40 + rand() * 100;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    g.addColorStop(0, 'rgba(180, 170, 154, 0.14)');
    g.addColorStop(1, 'rgba(180, 170, 154, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  // Zarif Marmara mermeri damarları
  for (let v = 0; v < 26; v += 1) {
    ctx.strokeStyle =
      v % 3 === 0 ? 'rgba(148, 140, 128, 0.24)' : 'rgba(195, 185, 168, 0.28)';
    ctx.lineWidth = 1 + rand() * 3.2;
    ctx.beginPath();
    let vx = rand() * size;
    let vy = 0;
    ctx.moveTo(vx, vy);
    for (let step = 1; step <= 8; step += 1) {
      vx += (rand() - 0.45) * 70;
      vy = (step / 8) * size;
      ctx.lineTo(vx, vy);
    }
    ctx.stroke();

    rCtx.strokeStyle = 'rgba(140,140,140,0.3)';
    rCtx.lineWidth = 2;
    rCtx.stroke();
  }

  // İnce blok ek yerleri
  ctx.strokeStyle = 'rgba(120, 110, 96, 0.18)';
  ctx.lineWidth = 2;
  bCtx.strokeStyle = '#606060';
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

  addFineGrain(ctx, size, size, 4, 811);

  return {
    map: finalizeTexture(cColor, repeatX, repeatY, true),
    bumpMap: finalizeTexture(cBump, repeatX, repeatY, false),
    roughnessMap: finalizeTexture(cRough, repeatX, repeatY, false),
  };
}

/**
 * 512px HD İznik Çinisi (Sırlı Seramik + Derz Bump + Parlak Sır Roughness)
 */
export function createIznikTilePBR(repeatX = 2, repeatY = 1) {
  const size = 512;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const { canvas: cRough, ctx: rCtx } = makeCanvas(size, size);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#e8e8e8';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#242424'; // Cam sırlı seramik parlaklığı
  rCtx.fillRect(0, 0, size, size);

  // Çini derz çizgileri (2x2 karo)
  const drawTile = (ox, oy, s) => {
    ctx.save();
    ctx.translate(ox, oy);

    // Dış kobalt & turkuaz rumi çerçeve
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, s - 16, s - 16);

    ctx.strokeStyle = '#0891b2';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(19, 19, s - 38, s - 38);

    // İnce altın-sarı iç hat
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(25, 25, s - 50, s - 50);

    const cx = s / 2;
    const cy = s / 2;

    // 8 yapraklı turkuaz yıldız madalyon
    ctx.fillStyle = '#06b6d4';
    ctx.beginPath();
    for (let i = 0; i < 16; i += 1) {
      const a = (i * Math.PI) / 8;
      const r = i % 2 === 0 ? s * 0.34 : s * 0.27;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Kobalt halka
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.23, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.18, 0, Math.PI * 2);
    ctx.fill();

    // Kıvrımlı yeşil yapraklar
    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = 3;
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy + s * 0.13);
      ctx.quadraticCurveTo(cx + dir * s * 0.12, cy + s * 0.04, cx + dir * s * 0.09, cy - s * 0.06);
      ctx.stroke();
    });

    // Merkez mercan kırmızısı Osmanlı lalesi
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.12);
    ctx.bezierCurveTo(cx - s * 0.11, cy + s * 0.06, cx - s * 0.09, cy - s * 0.08, cx - s * 0.05, cy - s * 0.12);
    ctx.lineTo(cx - s * 0.02, cy - s * 0.05);
    ctx.lineTo(cx, cy - s * 0.14);
    ctx.lineTo(cx + s * 0.02, cy - s * 0.05);
    ctx.lineTo(cx + s * 0.05, cy - s * 0.12);
    ctx.bezierCurveTo(cx + s * 0.09, cy - s * 0.08, cx + s * 0.11, cy + s * 0.06, cx, cy + s * 0.12);
    ctx.fill();
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Köşe karanfil / rozet motifleri
    [
      [40, 40],
      [s - 40, 40],
      [40, s - 40],
      [s - 40, s - 40],
    ].forEach(([rx, ry]) => {
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(rx, ry, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(rx, ry, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(rx, ry, 2.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Karo derzi
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, s - 3, s - 3);
    ctx.restore();

    bCtx.strokeStyle = '#404040';
    bCtx.lineWidth = 5;
    bCtx.strokeRect(ox + 2, oy + 2, s - 4, s - 4);
    rCtx.strokeStyle = '#dcdcdc';
    rCtx.lineWidth = 5;
    rCtx.strokeRect(ox + 2, oy + 2, s - 4, s - 4);
  };

  drawTile(0, 0, 256);
  drawTile(256, 0, 256);
  drawTile(0, 256, 256);
  drawTile(256, 256, 256);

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
 * 1024px HD Osmanlı Ahşap Konak Cephesi (Ahşap damarlı + Oymalı Kafesli Pencere + Bump/Roughness)
 */
export function createOttomanHouseFacadePBR(baseColor = '#c98a55', trimColor = '#3f2414') {
  const size = 1024;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const { canvas: cRough, ctx: rCtx } = makeCanvas(size, size);
  const rand = createRng(baseColor.charCodeAt(1) * 131 + 1724);

  // Yatay ahşap yalı baskısı tahtaları
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#c0c0c0';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#cccdcd';
  rCtx.fillRect(0, 0, size, size);

  const plankH = 32;
  for (let y = 0; y < size; y += plankH) {
    const shade = (rand() - 0.5) * 18;
    ctx.fillStyle =
      shade > 0
        ? `rgba(255, 244, 226, ${(shade / 150).toFixed(3)})`
        : `rgba(25, 12, 4, ${(-shade / 120).toFixed(3)})`;
    ctx.fillRect(0, y, size, plankH - 3);

    // İnce ahşap damar çizgileri
    ctx.strokeStyle = 'rgba(42, 22, 8, 0.08)';
    ctx.lineWidth = 1.2;
    for (let g = 0; g < 3; g += 1) {
      const gy = y + 5 + g * 8;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(size * 0.3, gy + (rand() - 0.5) * 4, size * 0.7, gy + (rand() - 0.5) * 4, size, gy);
      ctx.stroke();
    }

    // Yalı baskısı alt gölgesi
    const seamG = ctx.createLinearGradient(0, y + plankH - 6, 0, y + plankH);
    seamG.addColorStop(0, 'rgba(30, 14, 5, 0)');
    seamG.addColorStop(1, 'rgba(26, 12, 4, 0.38)');
    ctx.fillStyle = seamG;
    ctx.fillRect(0, y + plankH - 6, size, 6);

    bCtx.fillStyle = '#505050';
    bCtx.fillRect(0, y + plankH - 3, size, 3);
  }

  // Oymalı ahşap dikey pilastrlar & kat silmeleri
  const drawTimberBeam = (bx, by, bw, bh) => {
    ctx.fillStyle = trimColor;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = 'rgba(255, 220, 175, 0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 2, by + 2, bw - 4, bh - 4);
    bCtx.fillStyle = '#f2f2f2';
    bCtx.fillRect(bx, by, bw, bh);
    rCtx.fillStyle = '#b4b4b4';
    rCtx.fillRect(bx, by, bw, bh);
  };

  drawTimberBeam(0, 0, 38, size);
  drawTimberBeam(size - 38, 0, 38, size);
  drawTimberBeam(size / 2 - 16, 0, 32, size);
  drawTimberBeam(0, 0, size, 38);
  drawTimberBeam(0, 492, size, 36);
  drawTimberBeam(0, size - 38, size, 38);

  // Detaylı Osmanlı Kafesli Pencereleri (kemerli tepe + parlak cam + kafes)
  const drawWindow = (wx, wy, ww, wh) => {
    // Gölge derinliği
    ctx.fillStyle = 'rgba(18, 10, 5, 0.45)';
    ctx.fillRect(wx - 16, wy - 14, ww + 36, wh + 34);

    // Oymalı pervaz
    drawTimberBeam(wx - 16, wy - 16, ww + 32, wh + 32);

    // Pencere camı (sıcak iç ışık + gökyüzü yansıması)
    const glassG = ctx.createLinearGradient(wx, wy, wx + ww * 0.3, wy + wh);
    glassG.addColorStop(0, '#ffe4a3');
    glassG.addColorStop(0.35, '#e8a24c');
    glassG.addColorStop(0.7, '#7c4521');
    glassG.addColorStop(1, '#26140c');
    ctx.fillStyle = glassG;
    ctx.fillRect(wx, wy, ww, wh);

    // Cam üstü çapraz gökyüzü parlaması
    ctx.fillStyle = 'rgba(255, 250, 230, 0.18)';
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + ww * 0.55, wy);
    ctx.lineTo(wx, wy + wh * 0.48);
    ctx.closePath();
    ctx.fill();

    // Cam alanı çok parlak roughness + derinde bump
    bCtx.fillStyle = '#262626';
    bCtx.fillRect(wx, wy, ww, wh);
    rCtx.fillStyle = '#1c1c1c';
    rCtx.fillRect(wx, wy, ww, wh);

    // Üst kemerli vitray kemer çizgisi
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(wx + ww / 2, wy);
    ctx.lineTo(wx + ww / 2, wy + wh);
    ctx.moveTo(wx, wy + wh * 0.3);
    ctx.lineTo(wx + ww, wy + wh * 0.3);
    ctx.moveTo(wx, wy + wh * 0.64);
    ctx.lineTo(wx + ww, wy + wh * 0.64);
    ctx.stroke();

    // Alt ahşap kafes (mashrabiya) çapraz çıtaları
    ctx.save();
    ctx.beginPath();
    ctx.rect(wx, wy + wh * 0.64, ww, wh * 0.36);
    ctx.clip();
    ctx.strokeStyle = 'rgba(63, 36, 20, 0.88)';
    ctx.lineWidth = 3.5;
    for (let d = -wh; d < ww + wh; d += 22) {
      ctx.beginPath();
      ctx.moveTo(wx + d, wy + wh * 0.64);
      ctx.lineTo(wx + d + wh * 0.36, wy + wh);
      ctx.moveTo(wx + d + wh * 0.36, wy + wh * 0.64);
      ctx.lineTo(wx + d, wy + wh);
      ctx.stroke();
    }
    ctx.restore();

    // Pencere denizliği
    drawTimberBeam(wx - 24, wy + wh + 10, ww + 48, 18);
  };

  drawWindow(132, 108, 250, 310);
  drawWindow(642, 108, 250, 310);
  drawWindow(132, 594, 250, 310);
  drawWindow(642, 594, 250, 310);

  addFineGrain(ctx, size, size, 7, 922);

  return {
    map: finalizeTexture(cColor, 1, 1, true),
    bumpMap: finalizeTexture(cBump, 1, 1, false),
    roughnessMap: finalizeTexture(cRough, 1, 1, false),
  };
}

export function createOttomanHouseFacade(baseColor = '#c98a55', trimColor = '#3f2414') {
  return createOttomanHouseFacadePBR(baseColor, trimColor).map;
}

/**
 * 512px HD Alaturka Oluklu Kiremit Çatı (Color + Bump)
 */
export function createRoofTilePBR(repeatX = 3, repeatY = 2) {
  const size = 512;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const rand = createRng(17241);

  ctx.fillStyle = '#6c2917';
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
      const v = (rand() - 0.5) * 28;
      const rHi = Math.min(220, Math.max(120, Math.floor(182 + v)));
      const gHi = Math.floor(rHi * 0.44);
      const bHi = Math.floor(rHi * 0.26);

      const g = ctx.createLinearGradient(x, y, x + tw, y);
      g.addColorStop(0, `rgb(${Math.floor(rHi * 0.52)}, ${Math.floor(gHi * 0.5)}, ${Math.floor(bHi * 0.5)})`);
      g.addColorStop(0.45, `rgb(${rHi}, ${gHi}, ${bHi})`);
      g.addColorStop(1, `rgb(${Math.floor(rHi * 0.42)}, ${Math.floor(gHi * 0.42)}, ${Math.floor(bHi * 0.42)})`);

      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 3, tw - 4, th - 3, [14, 14, 3, 3]);
      ctx.fill();

      // Alt gölge çizgisi
      ctx.fillStyle = 'rgba(20, 8, 4, 0.38)';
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

  addFineGrain(ctx, size, size, 10, 513);

  return {
    map: finalizeTexture(cColor, repeatX, repeatY, true),
    bumpMap: finalizeTexture(cBump, repeatX, repeatY, false),
  };
}

export function createRoofTileTexture(repeatX = 3, repeatY = 2) {
  return createRoofTilePBR(repeatX, repeatY).map;
}

/**
 * 512px HD Kurşun Kubbe Dokusu (Metalik Patina + Kenet Çizgileri Bump/Roughness)
 */
export function createLeadDomePBR() {
  const size = 512;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const { canvas: cRough, ctx: rCtx } = makeCanvas(size, size);

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#9eb1be');
  grad.addColorStop(0.45, '#6b7e8f');
  grad.addColorStop(1, '#465666');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#6c6c6c';
  rCtx.fillRect(0, 0, size, size);

  // Dikey kenetli kurşun dilimleri
  for (let x = 0; x < size; x += 24) {
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(x, 0, 3, size);
    ctx.fillStyle = 'rgba(15,23,42,0.34)';
    ctx.fillRect(x + 3, 0, 3, size);

    bCtx.fillStyle = '#ffffff';
    bCtx.fillRect(x, 0, 4, size);
    rCtx.fillStyle = '#484848';
    rCtx.fillRect(x, 0, 4, size);
  }

  // Yatay kurşun levha bindirmeleri
  for (let y = 0; y < size; y += 64) {
    ctx.fillStyle = 'rgba(15,23,42,0.16)';
    ctx.fillRect(0, y, size, 3);
    bCtx.fillStyle = '#5a5a5a';
    bCtx.fillRect(0, y, size, 3);
  }

  addFineGrain(ctx, size, size, 8, 619);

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
 * 512px HD Çizgili Osmanlı Çarşı Tentesi Dokusu
 */
export function createStripedAwningTexture(mainColor = '#991b1b', stripeColor = '#f5ead6') {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.fillStyle = mainColor;
  ctx.fillRect(0, 0, size, size);

  const stripeW = 48;
  for (let x = 0; x < size; x += stripeW * 2) {
    ctx.fillStyle = stripeColor;
    ctx.fillRect(x, 0, stripeW, size);
  }

  // Dokuma kumaş çizgileri
  ctx.fillStyle = 'rgba(20, 12, 6, 0.08)';
  for (let y = 0; y < size; y += 6) {
    ctx.fillRect(0, y, size, 2);
  }
  addFineGrain(ctx, size, size, 9, 888);

  return finalizeTexture(canvas, 2, 1, true);
}

/**
 * 512px HD Ahşap Kasa / Sandık Dokusu + Bump
 */
export function createWoodCratePBR() {
  const size = 512;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const rand = createRng(411);

  ctx.fillStyle = '#9c6634';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#b4b4b4';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 64) {
    const shade = Math.floor((rand() - 0.5) * 18);
    ctx.fillStyle = `rgb(${156 + shade}, ${102 + Math.floor(shade * 0.7)}, ${52 + Math.floor(shade * 0.5)})`;
    ctx.fillRect(0, y, size, 60);
    ctx.fillStyle = '#472a11';
    ctx.fillRect(0, y + 60, size, 4);
    bCtx.fillStyle = '#383838';
    bCtx.fillRect(0, y + 60, size, 4);
  }

  // Çerçeve ve çapraz destek
  ctx.strokeStyle = '#663c19';
  ctx.lineWidth = 42;
  ctx.strokeRect(21, 21, size - 42, size - 42);
  bCtx.strokeStyle = '#ececec';
  bCtx.lineWidth = 42;
  bCtx.strokeRect(21, 21, size - 42, size - 42);

  ctx.beginPath();
  ctx.moveTo(42, 42);
  ctx.lineTo(size - 42, size - 42);
  ctx.lineWidth = 34;
  ctx.stroke();

  // Köşe demir çivileri
  ctx.fillStyle = '#292524';
  [
    [30, 30],
    [size - 30, 30],
    [30, size - 30],
    [size - 30, size - 30],
  ].forEach(([nx, ny]) => {
    ctx.beginPath();
    ctx.arc(nx, ny, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  addFineGrain(ctx, size, size, 11, 412);

  return {
    map: finalizeTexture(cColor, 1, 1, true),
    bumpMap: finalizeTexture(cBump, 1, 1, false),
  };
}

export function createWoodCrateTexture() {
  return createWoodCratePBR().map;
}

/**
 * 512px HD Ağaç Kabuğu Dokusu (Çınar & Selvi gövdeleri)
 */
export function createBarkPBR(repeatX = 2, repeatY = 3) {
  const size = 512;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);
  const rand = createRng(991);

  ctx.fillStyle = '#533c29';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#646464';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 140; i += 1) {
    const x = rand() * size;
    const w = 4 + rand() * 14;
    const shade = Math.floor(rand() * 35);
    ctx.fillStyle =
      rand() > 0.4
        ? `rgb(${70 + shade}, ${50 + Math.floor(shade * 0.7)}, ${34 + Math.floor(shade * 0.5)})`
        : `rgb(${44 + shade}, ${31 + Math.floor(shade * 0.7)}, ${20 + Math.floor(shade * 0.5)})`;
    ctx.fillRect(x, 0, w, size);

    bCtx.fillStyle = rand() > 0.45 ? '#d0d0d0' : '#2a2a2a';
    bCtx.fillRect(x, 0, w * 0.7, size);
  }
  addFineGrain(ctx, size, size, 12, 992);

  return {
    map: finalizeTexture(cColor, repeatX, repeatY, true),
    bumpMap: finalizeTexture(cBump, repeatX, repeatY, false),
  };
}

/**
 * 512px HD Dokuma Kumaş / Osmanlı Kaftanı Dokusu (Hafif dokuma bump'lı)
 */
export function createFabricBumpTexture(repeatX = 4, repeatY = 4) {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const bright = ((x + y) / 4) % 2 === 0;
      ctx.fillStyle = bright ? '#989898' : '#6c6c6c';
      ctx.fillRect(x, y, 2, 2);
    }
  }
  return finalizeTexture(canvas, repeatX, repeatY, false);
}

/**
 * 512px HD Anadolu Halısı Dokusu (Çarşı Tezgahları için)
 */
export function createCarpetTexture() {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.fillStyle = '#8b1a22';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 24;
  ctx.strokeRect(20, 20, size - 40, size - 40);

  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 48, size - 96, size - 96);

  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 4;
  ctx.strokeRect(64, 64, size - 128, size - 128);

  [156, 356].forEach((cy) => {
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.moveTo(256, cy - 72);
    ctx.lineTo(352, cy);
    ctx.lineTo(256, cy + 72);
    ctx.lineTo(160, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(256, cy - 42);
    ctx.lineTo(312, cy);
    ctx.lineTo(256, cy + 42);
    ctx.lineTo(200, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(256, cy, 18, 0, Math.PI * 2);
    ctx.fill();
  });

  addFineGrain(ctx, size, size, 12, 333);
  return finalizeTexture(canvas, 1, 1, true);
}

/**
 * 512px HD Zeynep'in Çiçekli Siyah Elbise Dokusu
 */
export function createZeynepFloralDressTexture() {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.fillStyle = '#15171f';
  ctx.fillRect(0, 0, size, size);

  const rand = createRng(4041);
  const flowerColors = ['#f9a8d4', '#fda4af', '#fff1f2', '#fb7185', '#fde68a'];

  for (let i = 0; i < 210; i += 1) {
    const cx = rand() * size;
    const cy = rand() * size;
    const r = 4.5 + rand() * 3.8;
    const color = flowerColors[Math.floor(rand() * flowerColors.length)];

    ctx.fillStyle = '#4d7c0f';
    ctx.beginPath();
    ctx.ellipse(cx + r * 1.1, cy + r * 0.7, r * 1.0, r * 0.45, 0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = color;
    for (let p = 0; p < 5; p += 1) {
      const ang = (p * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(
        cx + Math.cos(ang) * r * 0.76,
        cy + Math.sin(ang) * r * 0.76,
        r * 0.54,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }

  addFineGrain(ctx, size, size, 5, 405);
  return finalizeTexture(canvas, 2, 2, true);
}

/**
 * 512px HD Yumuşak Gölgeli Karakter Yüz Dokusu
 */
export function createFaceTexture({
  skinColor = '#efc3a2',
  eyeColor = '#2b1b14',
  lipColor = '#c7746d',
  blush = true,
  beard = false,
  smile = 1,
}) {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);

  // Yumuşak ten tonu geçişi (alın & yanak ışığı, çene altı yumuşak gölge)
  const skinGrad = ctx.createRadialGradient(256, 224, 40, 256, 256, 300);
  skinGrad.addColorStop(0, skinColor);
  skinGrad.addColorStop(1, '#cfa07c');
  ctx.fillStyle = skinGrad;
  ctx.fillRect(0, 0, size, size);

  // Yumuşak yanak pembesi
  if (blush) {
    [154, 358].forEach((bx) => {
      const bg = ctx.createRadialGradient(bx, 294, 4, bx, 294, 48);
      bg.addColorStop(0, 'rgba(235, 122, 118, 0.3)');
      bg.addColorStop(1, 'rgba(235, 122, 118, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, 294, 48, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Yumuşak göz çukuru gölgesi
  [176, 336].forEach((ex) => {
    const eg = ctx.createRadialGradient(ex, 232, 8, ex, 234, 48);
    eg.addColorStop(0, 'rgba(135, 86, 62, 0.18)');
    eg.addColorStop(1, 'rgba(135, 86, 62, 0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(ex, 234, 48, 0, Math.PI * 2);
    ctx.fill();
  });

  // Doğal kaşlar
  ctx.strokeStyle = '#251812';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(126, 188);
  ctx.quadraticCurveTo(174, 168, 222, 185);
  ctx.moveTo(290, 185);
  ctx.quadraticCurveTo(338, 168, 386, 188);
  ctx.stroke();

  // Katmanlı, derinlikli, parlak gözler
  [176, 336].forEach((ex) => {
    // Sklera (yumuşak gölgeli beyaz)
    const sclG = ctx.createLinearGradient(ex, 212, ex, 258);
    sclG.addColorStop(0, '#dde3ec');
    sclG.addColorStop(0.35, '#ffffff');
    sclG.addColorStop(1, '#f4f4f6');
    ctx.fillStyle = sclG;
    ctx.beginPath();
    ctx.ellipse(ex, 234, 34, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // İris (dış koyu halka + sıcak iç ton)
    const irisG = ctx.createRadialGradient(ex, 238, 4, ex, 234, 20);
    irisG.addColorStop(0, '#5c3c28');
    irisG.addColorStop(0.65, eyeColor);
    irisG.addColorStop(1, '#120a07');
    ctx.fillStyle = irisG;
    ctx.beginPath();
    ctx.arc(ex, 234, 19.5, 0, Math.PI * 2);
    ctx.fill();

    // Göz bebeği
    ctx.fillStyle = '#070709';
    ctx.beginPath();
    ctx.arc(ex, 234, 9.5, 0, Math.PI * 2);
    ctx.fill();

    // Çift canlı ışık yansıması
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.arc(ex - 6.5, 226, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.arc(ex + 6, 241, 2.6, 0, Math.PI * 2);
    ctx.fill();

    // Üst kirpik & göz kapağı çizgisi
    ctx.strokeStyle = '#1c120d';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(ex, 238, 34, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  });

  // Yumuşak burun altı gölgesi (3B burun ile uyumlu)
  const noseG = ctx.createRadialGradient(256, 294, 2, 256, 294, 22);
  noseG.addColorStop(0, 'rgba(130, 80, 52, 0.3)');
  noseG.addColorStop(1, 'rgba(130, 80, 52, 0)');
  ctx.fillStyle = noseG;
  ctx.beginPath();
  ctx.ellipse(256, 294, 22, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sakal & bıyık (1700'ler erkek karakterleri)
  if (beard) {
    const bGrad = ctx.createLinearGradient(256, 320, 256, 512);
    bGrad.addColorStop(0, '#3a291f');
    bGrad.addColorStop(1, '#1e140f');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.moveTo(116, 330);
    ctx.quadraticCurveTo(256, 488, 396, 330);
    ctx.lineTo(394, 512);
    ctx.lineTo(118, 512);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#241812';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(182, 326);
    ctx.quadraticCurveTo(256, 304, 330, 326);
    ctx.stroke();
  }

  // Doğal gülümseme & dudak hacmi
  ctx.strokeStyle = lipColor;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(208, 344);
  ctx.quadraticCurveTo(256, 344 + smile * 32, 304, 344);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 226, 218, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(226, 354 + smile * 14);
  ctx.quadraticCurveTo(256, 360 + smile * 18, 286, 354 + smile * 14);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 1024px HD Altın Yaldızlı Osmanlı Dükkan / Kitabe Tabelası
 */
export function createSignTexture(title, subtitle = '', bg = '#1e293b', border = '#f59e0b') {
  const { canvas, ctx } = makeCanvas(1024, 320);

  const bgGrad = ctx.createLinearGradient(0, 0, 0, 320);
  bgGrad.addColorStop(0, bg);
  bgGrad.addColorStop(1, '#0c1322');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 320);

  ctx.strokeStyle = border;
  ctx.lineWidth = 16;
  ctx.strokeRect(14, 14, 996, 292);

  ctx.strokeStyle = 'rgba(254, 243, 199, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, 960, 256);

  // Köşe süslemeleri
  [
    [52, 52],
    [972, 52],
    [52, 268],
    [972, 268],
  ].forEach(([cx, cy]) => {
    ctx.fillStyle = border;
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#fef3c7';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 8;
  ctx.font = 'bold 76px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 512, subtitle ? 124 : 162);

  if (subtitle) {
    ctx.fillStyle = '#fcd34d';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText(subtitle, 512, 224);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Yumuşak Karakter Zemin Gölgesi (Contact Shadow)
 */
export function createContactShadowTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, 'rgba(15, 10, 6, 0.55)');
  g.addColorStop(0.55, 'rgba(15, 10, 6, 0.24)');
  g.addColorStop(1, 'rgba(15, 10, 6, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
