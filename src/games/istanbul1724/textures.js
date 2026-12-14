import * as THREE from 'three';

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Arnavut Kaldırımı (1700'ler İstanbul taş döşemesi) + bump haritası
 */
export function createCobblestoneTextures(repeat = 26) {
  const size = 512;
  const { canvas: cColor, ctx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);

  ctx.fillStyle = '#4e463e';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#181818';
  bCtx.fillRect(0, 0, size, size);

  const rows = 10;
  const cols = 10;
  const cellW = size / cols;
  const cellH = size / rows;

  let seed = 1724;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let r = 0; r < rows; r += 1) {
    const offset = (r % 2) * (cellW * 0.5);
    for (let c = -1; c <= cols; c += 1) {
      const x = c * cellW + offset + (rand() - 0.5) * 4;
      const y = r * cellH + (rand() - 0.5) * 4;
      const w = cellW - 5 - rand() * 3;
      const h = cellH - 5 - rand() * 3;

      const warm = 135 + Math.floor(rand() * 44);
      const toneR = warm + Math.floor(rand() * 14);
      const toneG = warm - 4 + Math.floor(rand() * 8);
      const toneB = warm - 14 + Math.floor(rand() * 8);

      const grad = ctx.createRadialGradient(
        x + w * 0.35,
        y + h * 0.3,
        2,
        x + w * 0.5,
        y + h * 0.5,
        w * 0.72
      );
      grad.addColorStop(0, `rgb(${toneR + 18}, ${toneG + 14}, ${toneB + 10})`);
      grad.addColorStop(1, `rgb(${toneR - 18}, ${toneG - 18}, ${toneB - 16})`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, w, h, 8);
      ctx.fill();

      // Bump yüksekliği
      const bGrad = bCtx.createRadialGradient(
        x + w * 0.5,
        y + h * 0.5,
        2,
        x + w * 0.5,
        y + h * 0.5,
        w * 0.65
      );
      bGrad.addColorStop(0, '#f0f0f0');
      bGrad.addColorStop(1, '#787878');
      bCtx.fillStyle = bGrad;
      bCtx.beginPath();
      bCtx.roundRect(x + 2, y + 2, w, h, 8);
      bCtx.fill();
    }
  }

  return {
    map: finalizeTexture(cColor, repeat, repeat, true),
    bumpMap: finalizeTexture(cBump, repeat, repeat, false),
  };
}

/**
 * Almaşık Osmanlı Taş-Tuğla Duvarı (Cami, Türbe, Kemerler)
 */
export function createOttomanStoneBrickTexture(repeatX = 3, repeatY = 2) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#d8cbb8';
  ctx.fillRect(0, 0, 512, 512);

  let y = 0;
  let band = 0;
  while (y < 512) {
    if (band % 2 === 0) {
      // Kesme küfeki taşı sırası
      const h = 44;
      for (let x = 0; x < 512; x += 86) {
        const shade = 212 + ((x + y) % 24) - 12;
        ctx.fillStyle = `rgb(${shade + 12}, ${shade + 4}, ${shade - 12})`;
        ctx.fillRect(x + 2, y + 2, 82, h - 4);
        ctx.strokeStyle = 'rgba(92,76,58,0.35)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 2, y + 2, 82, h - 4);
      }
      y += h;
    } else {
      // İki ince kırmızı Horasan tuğlası sırası
      for (let row = 0; row < 2; row += 1) {
        const h = 16;
        const off = row * 24;
        for (let x = -24; x < 512; x += 48) {
          const r = 152 + ((x * 7 + y) % 28);
          ctx.fillStyle = `rgb(${r}, ${Math.floor(r * 0.45)}, ${Math.floor(
            r * 0.34
          )})`;
          ctx.fillRect(x + off + 2, y + 2, 44, h - 3);
        }
        y += h;
      }
    }
    band += 1;
  }

  return finalizeTexture(canvas, repeatX, repeatY, true);
}

/**
 * İznik Çinisi (Turkuaz, Kobalt Mavi & Lale Kırmızısı Osmanlı Çini Paneli)
 */
export function createIznikTileTexture(repeatX = 2, repeatY = 1) {
  const { canvas, ctx } = makeCanvas(256, 256);

  // Krem-beyaz zemin
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 256);

  // Kobalt dış bordür
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 240, 240);

  ctx.strokeStyle = '#0891b2';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 216, 216);

  // Merkez turkuaz madalyon
  ctx.fillStyle = '#06b6d4';
  ctx.beginPath();
  ctx.arc(128, 128, 74, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1d4ed8';
  ctx.beginPath();
  ctx.arc(128, 128, 56, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(128, 128, 42, 0, Math.PI * 2);
  ctx.fill();

  // Merkezde zarif kırmızı Osmanlı lalesi
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(128, 162);
  ctx.bezierCurveTo(98, 146, 102, 108, 114, 96);
  ctx.lineTo(122, 114);
  ctx.lineTo(128, 90);
  ctx.lineTo(134, 114);
  ctx.lineTo(142, 96);
  ctx.bezierCurveTo(154, 108, 158, 146, 128, 162);
  ctx.fill();

  // Köşe süslemeleri
  [
    [40, 40],
    [216, 40],
    [40, 216],
    [216, 216],
  ].forEach(([cx, cy]) => {
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  return finalizeTexture(canvas, repeatX, repeatY, true);
}

/**
 * Osmanlı Ahşap Konak Cephesi (Yatay ahşap kaplama + kafesli pencere)
 */
export function createOttomanHouseFacade(baseColor = '#c98a55', trimColor = '#4a2e1b') {
  const { canvas, ctx } = makeCanvas(512, 512);

  // Ahşap yatay tahtalar
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 22) {
    ctx.fillStyle = y % 44 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect(0, y, 512, 20);
    ctx.fillStyle = 'rgba(40,20,8,0.22)';
    ctx.fillRect(0, y + 20, 512, 2);
  }

  // Ahşap dikey ve yatay çerçeve direkleri
  ctx.fillStyle = trimColor;
  ctx.fillRect(0, 0, 20, 512);
  ctx.fillRect(492, 0, 20, 512);
  ctx.fillRect(0, 0, 512, 20);
  ctx.fillRect(0, 248, 512, 18);
  ctx.fillRect(0, 492, 512, 20);

  // Kafesli 2x2 Osmanlı Pencereleri (sıcak iç ışık yansımasıyla)
  const drawWindow = (wx, wy, ww, wh) => {
    ctx.fillStyle = trimColor;
    ctx.fillRect(wx - 8, wy - 8, ww + 16, wh + 16);

    const glow = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    glow.addColorStop(0, '#ffd88a');
    glow.addColorStop(0.55, '#d98a3c');
    glow.addColorStop(1, '#3b2416');
    ctx.fillStyle = glow;
    ctx.fillRect(wx, wy, ww, wh);

    // Ahşap kafes çıtaları
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(wx + ww / 2, wy);
    ctx.lineTo(wx + ww / 2, wy + wh);
    ctx.moveTo(wx, wy + wh * 0.35);
    ctx.lineTo(wx + ww, wy + wh * 0.35);
    ctx.moveTo(wx, wy + wh * 0.68);
    ctx.lineTo(wx + ww, wy + wh * 0.68);
    ctx.stroke();

    // Alt cumbalı kafes çaprazları
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(74,46,27,0.75)';
    for (let i = 0; i < ww; i += 14) {
      ctx.beginPath();
      ctx.moveTo(wx + i, wy + wh * 0.68);
      ctx.lineTo(wx + Math.min(ww, i + 18), wy + wh);
      ctx.stroke();
    }
  };

  drawWindow(72, 58, 128, 152);
  drawWindow(312, 58, 128, 152);
  drawWindow(72, 304, 128, 148);
  drawWindow(312, 304, 128, 148);

  return finalizeTexture(canvas, 1, 1, true);
}

/**
 * Kiremit Çatı Dokusu (Alaturka Oluklu Kiremit)
 */
export function createRoofTileTexture(repeatX = 3, repeatY = 2) {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#8b3a22';
  ctx.fillRect(0, 0, 256, 256);

  for (let row = 0; row < 8; row += 1) {
    const y = row * 32;
    for (let col = 0; col < 8; col += 1) {
      const x = col * 32;
      const g = ctx.createLinearGradient(x, y, x + 32, y);
      g.addColorStop(0, '#6b2815');
      g.addColorStop(0.45, '#b84f2c');
      g.addColorStop(1, '#5c1f10');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x + 1, y + 2, 30, 30, [8, 8, 2, 2]);
      ctx.fill();
    }
  }
  return finalizeTexture(canvas, repeatX, repeatY, true);
}

/**
 * Kurşun Kubbe Dokusu (Osmanlı Cami & Türbe Kubbeleri)
 */
export function createLeadDomeTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#8ea1ad');
  grad.addColorStop(0.5, '#64748b');
  grad.addColorStop(1, '#475569');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Dilimli kurşun ek yerleri
  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(x, 0, 2, 256);
    ctx.fillStyle = 'rgba(15,23,42,0.3)';
    ctx.fillRect(x + 2, 0, 2, 256);
  }
  return finalizeTexture(canvas, 2, 1, true);
}

/**
 * Ahşap Kasa / Sandık Dokusu
 */
export function createWoodCrateTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#9c6838';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? '#8c5a2d' : '#a87240';
    ctx.fillRect(0, y, 256, 30);
    ctx.fillStyle = '#573517';
    ctx.fillRect(0, y + 30, 256, 2);
  }

  // Çerçeve ve çapraz destek
  ctx.strokeStyle = '#633c1b';
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, 234, 234);

  ctx.beginPath();
  ctx.moveTo(22, 22);
  ctx.lineTo(234, 234);
  ctx.lineWidth = 18;
  ctx.stroke();

  return finalizeTexture(canvas, 1, 1, true);
}

/**
 * Anadolu Halısı Dokusu (Çarşı Tezgahları için)
 */
export function createCarpetTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#8f1d24';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, 232, 232);

  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, 200, 200);

  // Geometrik elmas madalyonlar
  [80, 176].forEach((cy) => {
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.moveTo(128, cy - 36);
    ctx.lineTo(176, cy);
    ctx.lineTo(128, cy + 36);
    ctx.lineTo(80, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(128, cy - 20);
    ctx.lineTo(154, cy);
    ctx.lineTo(128, cy + 20);
    ctx.lineTo(102, cy);
    ctx.closePath();
    ctx.fill();
  });

  return finalizeTexture(canvas, 1, 1, true);
}

/**
 * Zeynep'in Fotoğrafındaki Siyah Minik Çiçekli Elbise Dokusu!
 */
export function createZeynepFloralDressTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#15161c';
  ctx.fillRect(0, 0, 256, 256);

  let seed = 404;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const flowerColors = ['#f9a8d4', '#fda4af', '#fef2f2', '#fb7185', '#fde68a'];
  for (let i = 0; i < 150; i += 1) {
    const cx = rand() * 256;
    const cy = rand() * 256;
    const r = 2.6 + rand() * 2.2;
    const color = flowerColors[Math.floor(rand() * flowerColors.length)];

    // Minik yeşil yaprak
    ctx.fillStyle = '#4d7c0f';
    ctx.beginPath();
    ctx.ellipse(cx + r, cy + r * 0.7, r * 0.9, r * 0.45, 0.5, 0, Math.PI * 2);
    ctx.fill();

    // 5 taç yapraklı küçük çiçek
    ctx.fillStyle = color;
    for (let p = 0; p < 5; p += 1) {
      const ang = (p * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(
        cx + Math.cos(ang) * r * 0.75,
        cy + Math.sin(ang) * r * 0.75,
        r * 0.52,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(canvas, 2, 2, true);
}

/**
 * Karakter Yüz Dokusu (Yasir, Zeynep ve NPC'ler için canlı gözler, kaşlar, gülümseme)
 */
export function createFaceTexture({
  skinColor = '#efc3a2',
  eyeColor = '#2b1b14',
  lipColor = '#c97872',
  blush = true,
  beard = false,
  smile = 1,
}) {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = skinColor;
  ctx.fillRect(0, 0, 256, 256);

  // Hafif sıcak yanak rengi
  if (blush) {
    ctx.fillStyle = 'rgba(235, 130, 120, 0.22)';
    ctx.beginPath();
    ctx.ellipse(78, 146, 20, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(178, 146, 20, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Kaşlar
  ctx.strokeStyle = '#241712';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(64, 96);
  ctx.quadraticCurveTo(88, 86, 112, 95);
  ctx.moveTo(144, 95);
  ctx.quadraticCurveTo(168, 86, 192, 96);
  ctx.stroke();

  // Gözler (beyaz + iris + parlaklık)
  [88, 168].forEach((ex) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ex, 118, 17, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.arc(ex, 118, 9.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(ex, 118, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 3.5, 114, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Burun gölgesi
  ctx.strokeStyle = 'rgba(130, 82, 55, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 120);
  ctx.lineTo(124, 146);
  ctx.lineTo(134, 148);
  ctx.stroke();

  // Sakal / bıyık (1700'ler erkek NPC'leri)
  if (beard) {
    ctx.fillStyle = '#33241c';
    ctx.beginPath();
    ctx.moveTo(58, 166);
    ctx.quadraticCurveTo(128, 248, 198, 166);
    ctx.lineTo(196, 256);
    ctx.lineTo(60, 256);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#291c15';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(92, 164);
    ctx.quadraticCurveTo(128, 152, 164, 164);
    ctx.stroke();
  }

  // Gülümseme
  ctx.strokeStyle = lipColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(104, 172);
  ctx.quadraticCurveTo(128, 172 + smile * 18, 152, 172);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Osmanlı Dükkan / Kitabe Tabelası Dokusu
 */
export function createSignTexture(title, subtitle = '', bg = '#1e293b', border = '#f59e0b') {
  const { canvas, ctx } = makeCanvas(512, 160);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, subtitle ? 62 : 82);

  if (subtitle) {
    ctx.fillStyle = '#fcd34d';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText(subtitle, 256, 114);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
