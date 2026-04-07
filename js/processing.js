/**
 * processing.js — Algorithmes de traitement d'image pour LASERCUT v3.0
 *
 * Contient :
 *  - Conversion en niveaux de gris
 *  - Tramage (Floyd-Steinberg, Atkinson, Stucki, Seuillage, Ordonné, Demi-teintes)
 *  - Réduction de bruit (box blur)
 *  - Renforcement des contours (Laplacien)
 *  - Histogramme
 */

/** Retourne les paramètres courants depuis le DOM */
function getParams() {
  return {
    br:    parseInt(document.getElementById('bright').value),
    co:    parseInt(document.getElementById('cont').value),
    sh:    parseInt(document.getElementById('sharp').value),
    th:    parseInt(document.getElementById('thresh').value),
    inv:   document.getElementById('ci').classList.contains('on'),
    edge:  document.getElementById('ce').classList.contains('on'),
    noise: document.getElementById('cn').classList.contains('on'),
    algo:  document.getElementById('dith').value
  };
}

/**
 * runProc — Applique le pipeline de traitement complet sur une image
 * @param {HTMLImageElement} img    Image source
 * @param {HTMLCanvasElement} c     Canvas de sortie
 * @param {boolean} preview         true = réduction de taille pour la prévisualisation
 */
function runProc(img, c, preview) {
  var W = img.naturalWidth, H = img.naturalHeight;
  if (!W) return;

  var sc = preview ? Math.min(1, 500 / Math.max(W, H)) : 1;
  c.width  = Math.round(W * sc);
  c.height = Math.round(H * sc);

  var ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, c.width, c.height);

  var id = ctx.getImageData(0, 0, c.width, c.height);
  var d  = id.data;
  var p  = getParams();

  // 1. Luminosité + Contraste
  var f = (259 * (p.co + 255)) / (255 * (259 - p.co));
  for (var i = 0; i < d.length; i += 4) {
    for (var k = 0; k < 3; k++) {
      var v = d[i + k] + p.br;
      v = f * (v - 128) + 128;
      d[i + k] = Math.max(0, Math.min(255, v));
    }
  }

  // 2. Réduction du bruit (box blur 3×3)
  if (p.noise) {
    id = boxBlur(new ImageData(d, c.width, c.height), c.width, c.height);
    for (var i = 0; i < id.data.length; i++) d[i] = id.data[i];
  }

  // 3. Mode couleur : stop ici
  if (curMode === 'color') {
    ctx.putImageData(new ImageData(d, c.width, c.height), 0, 0);
    afterProc(c, preview);
    return;
  }

  // 4. Conversion en niveaux de gris (Rec. 709)
  var gray = [];
  for (var i = 0; i < d.length; i += 4) {
    var g = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
    d[i] = d[i + 1] = d[i + 2] = g;
    gray.push(g);
  }

  // 5. Tramage N&B
  if (curMode === 'bw') {
    dither(d, gray, c.width, c.height, p.th, p.algo);
  }

  // 6. Inversion
  if (p.inv) {
    for (var i = 0; i < d.length; i += 4) {
      d[i] = 255 - d[i];
      d[i + 1] = 255 - d[i + 1];
      d[i + 2] = 255 - d[i + 2];
    }
  }

  ctx.putImageData(new ImageData(d, c.width, c.height), 0, 0);

  // 7. Renforcement contours (Laplacien)
  if (p.edge && p.sh > 10) {
    sharpen(ctx, c.width, c.height, p.sh / 100);
  }

  afterProc(c, preview);
}

/** Post-traitement commun après runProc */
function afterProc(c, preview) {
  syncZoom();
  drawHisto();
  if (!preview) {
    c.toBlob(function(b) {
      var kb = (b.size / 1024).toFixed(1);
      document.getElementById('sf').textContent = kb + ' KB';
      if (curFile) {
        var r = Math.round((1 - b.size / curFile.size) * 100);
        document.getElementById('sc').textContent = (r >= 0 ? '-' : '+') + Math.abs(r) + '%';
      }
    });
  }
}

/* ---- ALGORITHMES DE TRAMAGE ---- */

function dither(d, gray, w, h, thresh, algo) {

  // Seuillage simple
  if (algo === 'threshold') {
    for (var i = 0; i < gray.length; i++) {
      var v = gray[i] < thresh ? 0 : 255;
      d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v;
    }
    return;
  }

  // Tramage ordonné (matrice Bayer 4×4)
  if (algo === 'ordered') {
    var m = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var i = y * w + x;
        var t = (m[y % 4][x % 4] / 16) * 255;
        var v = gray[i] > t ? 255 : 0;
        d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v;
      }
    }
    return;
  }

  // Demi-teintes (halftone)
  if (algo === 'halftone') {
    var cs = 5;
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var i = y * w + x;
        var cx2 = Math.floor(x / cs), cy2 = Math.floor(y / cs);
        var sum = 0, n = 0;
        for (var yy = cy2 * cs; yy < Math.min((cy2 + 1) * cs, h); yy++) {
          for (var xx = cx2 * cs; xx < Math.min((cx2 + 1) * cs, w); xx++) {
            sum += gray[yy * w + xx]; n++;
          }
        }
        var rad = (1 - (n ? sum / n : 0) / 255) * (cs / 2);
        var dx = x % cs - cs / 2 + 0.5, dy = y % cs - cs / 2 + 0.5;
        var v = Math.sqrt(dx * dx + dy * dy) < rad ? 0 : 255;
        d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v;
      }
    }
    return;
  }

  // Diffusion d'erreur (Floyd-Steinberg / Atkinson / Stucki)
  var KERNELS = {
    floyd: [
      [7/16, 1, 0], [3/16, -1, 1], [5/16, 0, 1], [1/16, 1, 1]
    ],
    atkinson: [
      [1/8, 1, 0], [1/8, 2, 0],
      [1/8, -1, 1], [1/8, 0, 1], [1/8, 1, 1],
      [1/8, 0, 2]
    ],
    stucki: [
      [8/42, 1, 0], [4/42, 2, 0],
      [2/42, -2, 1], [4/42, -1, 1], [8/42, 0, 1], [4/42, 1, 1], [2/42, 2, 1],
      [1/42, -2, 2], [2/42, -1, 2], [4/42, 0, 2], [2/42, 1, 2], [1/42, 2, 2]
    ]
  };

  var k = KERNELS[algo] || KERNELS.floyd;
  var err = new Float32Array(gray.length);

  for (var y = 0; y < h; y++) {
    for (var x = 0; x < w; x++) {
      var i = y * w + x;
      var old = Math.max(0, Math.min(255, gray[i] + err[i]));
      var nw  = old < thresh ? 0 : 255;
      d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = nw;
      var e = old - nw;
      for (var ki = 0; ki < k.length; ki++) {
        var kk = k[ki];
        var ni = (y + kk[2]) * w + (x + kk[1]);
        if (x + kk[1] >= 0 && x + kk[1] < w && y + kk[2] < h) {
          err[ni] += e * kk[0];
        }
      }
    }
  }
}

/* ---- FILTRES ---- */

/** Box blur 3×3 (réduction de bruit) */
function boxBlur(id, w, h) {
  var d = id.data;
  var out = new Uint8ClampedArray(d);
  for (var y = 1; y < h - 1; y++) {
    for (var x = 1; x < w - 1; x++) {
      for (var c = 0; c < 3; c++) {
        var sum = 0;
        for (var dy = -1; dy <= 1; dy++) {
          for (var dx = -1; dx <= 1; dx++) {
            sum += d[((y + dy) * w + (x + dx)) * 4 + c];
          }
        }
        out[(y * w + x) * 4 + c] = Math.round(sum / 9);
      }
      out[(y * w + x) * 4 + 3] = 255;
    }
  }
  return new ImageData(out, w, h);
}

/** Renforcement des contours (filtre Laplacien pondéré) */
function sharpen(ctx, w, h, str) {
  var id  = ctx.getImageData(0, 0, w, h);
  var d   = id.data;
  var out = new Uint8ClampedArray(d);
  for (var y = 1; y < h - 1; y++) {
    for (var x = 1; x < w - 1; x++) {
      for (var c = 0; c < 3; c++) {
        var ctr = d[(y * w + x) * 4 + c];
        var lap = 4 * ctr
          - d[((y - 1) * w + x) * 4 + c]
          - d[((y + 1) * w + x) * 4 + c]
          - d[(y * w + x - 1) * 4 + c]
          - d[(y * w + x + 1) * 4 + c];
        out[(y * w + x) * 4 + c] = Math.max(0, Math.min(255, ctr + lap * str * 0.5));
      }
    }
  }
  ctx.putImageData(new ImageData(out, w, h), 0, 0);
}

/* ---- HISTOGRAMME ---- */

var histoCh = 'lum';

function setHCh(ch, btn) {
  histoCh = ch;
  document.querySelectorAll('.hch').forEach(function(b) { b.classList.remove('on'); });
  btn.classList.add('on');
  drawHisto();
}

function drawHisto() {
  var c = document.getElementById('oc');
  if (!c.width) return;

  var hc  = document.getElementById('hc');
  var W   = hc.offsetWidth || 300;
  hc.width = W;
  var ctx = hc.getContext('2d');

  var imgData = c.getContext('2d').getImageData(0, 0, c.width, c.height);
  var d = imgData.data;

  var bins = new Array(256).fill(0);
  var ci   = histoCh === 'r' ? 0 : histoCh === 'g' ? 1 : histoCh === 'b' ? 2 : -1;

  for (var i = 0; i < d.length; i += 4) {
    if (ci >= 0) {
      bins[d[i + ci]]++;
    } else {
      bins[Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2])]++;
    }
  }

  var mx  = Math.max.apply(null, bins);
  var H   = hc.height;
  var CHR = { r: '#e85d00', g: '#22c55e', b: '#3b82f6', lum: '#888' };

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = CHR[histoCh] || '#888';

  for (var b = 0; b < 256; b++) {
    var bw = W / 256;
    var bh = (bins[b] / mx) * H;
    ctx.fillRect(b * bw, H - bh, bw + 0.5, bh);
  }

  // Ligne du seuil noir
  var th = parseInt(document.getElementById('thresh').value);
  ctx.strokeStyle = 'rgba(232,93,0,.5)';
  ctx.lineWidth   = 1;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo((th / 255) * W, 0);
  ctx.lineTo((th / 255) * W, H);
  ctx.stroke();
  ctx.setLineDash([]);
}
