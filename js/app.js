/**
 * app.js — Contrôleur principal de LASERCUT v3.0
 */

var curFile = null;
var curMode = 'bw';
var curMat  = 'wood';
var busy    = false;
var debTimer = null;

/* ---- DEBOUNCE PREVIEW ---- */
function debPrev() {
  clearTimeout(debTimer);
  debTimer = setTimeout(updatePrev, 150);
}

function updatePrev() {
  var img = document.getElementById('origImg');
  if (!img.naturalWidth) return;
  runProc(img, document.getElementById('oc'), true);
}

/* ---- MATÉRIAU ---- */
function setMat(m, btn) {
  curMat = m;
  document.querySelectorAll('.mat-btn').forEach(function(b) { b.classList.remove('active'); });
  btn.classList.add('active');
  var M = MATS[m];
  document.getElementById('matName').textContent = M.name;
  document.getElementById('matDesc').textContent = M.desc;
  document.getElementById('matInfo').classList.add('on');
  if (document.getElementById('cp').classList.contains('on')) applyProfile();
  debPrev();
}

function applyProfile() {
  var M = MATS[curMat];
  setSlider('cont',  M.c, 'cv');
  setSlider('bright',M.b, 'bv');
  setSlider('power', M.p, 'pv');
  setSlider('speed', M.s, 'spv');
  setSlider('dpi',   M.d, 'dv');
  setSlider('thresh',M.t, 'tv');
}

/* ---- MODE SORTIE ---- */
function setMode(m, btn) {
  curMode = m;
  document.querySelectorAll('.mode-btn').forEach(function(b) { b.classList.remove('active'); });
  btn.classList.add('active');
  debPrev();
}

/* ---- CHARGEMENT IMAGE ---- */
function loadFile(e) {
  var f = e.target ? e.target.files[0] : e;
  if (!f || !f.type.startsWith('image/')) return;
  curFile = f;

  var reader = new FileReader();
  reader.onload = function(ev) {
    var img = document.getElementById('origImg');
    img.onload = function() {
      var kb = (f.size / 1024).toFixed(1);
      document.getElementById('sw').textContent = img.naturalWidth;
      document.getElementById('sh').textContent = img.naturalHeight;
      document.getElementById('sf').textContent = kb + ' KB';
      document.getElementById('procBtn').disabled = false;
      document.getElementById('dz').style.display = 'none';
      document.getElementById('wsTabs').style.display = 'flex';
      document.getElementById('statsRow').style.display = 'grid';
      setSt('Image chargée — ' + img.naturalWidth + '×' + img.naturalHeight + ' px', false);
      setCmpPct(50);
      updatePrev();
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(f);
}

/* Drag & drop */
var dz = document.getElementById('dz');
dz.addEventListener('dragover', function(e) { e.preventDefault(); dz.classList.add('over'); });
dz.addEventListener('dragleave', function()  { dz.classList.remove('over'); });
dz.addEventListener('drop', function(e) {
  e.preventDefault();
  dz.classList.remove('over');
  if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
});

/* ---- TRAITEMENT PRINCIPAL ---- */
function delay(ms) { return new Promise(function(r) { setTimeout(r, ms); }); }

async function processImg() {
  if (!curFile || busy) return;
  busy = true;

  var btn = document.getElementById('procBtn');
  btn.textContent = 'TRAITEMENT...';
  btn.disabled = true;
  document.getElementById('pw').style.display = 'block';
  document.getElementById('cmpWrap').classList.add('scanning');
  setSt('Initialisation...', true);

  var steps = [
    [15,  'Chargement de l\'image...'],
    [35,  'Application du profil matériau...'],
    [55,  'Conversion & tramage...'],
    [75,  'Renforcement des contours...'],
    [90,  'Calibration laser...'],
    [100, 'Finalisation...']
  ];

  for (var i = 0; i < steps.length; i++) {
    await delay(280 + Math.random() * 130);
    document.getElementById('pb').style.width = steps[i][0] + '%';
    setSt(steps[i][1], true);
  }

  var img = document.getElementById('origImg');
  var c   = document.getElementById('oc');
  runProc(img, c, false);

  await delay(200);
  document.getElementById('cmpWrap').classList.remove('scanning');
  document.getElementById('dlBtn').style.display = 'block';
  btn.textContent = 'OPTIMISER';
  btn.disabled = false;
  setSt('✓ Optimisation terminée — prêt pour la découpeuse laser.', false);
  busy = false;
}

/* ---- EXPORT ---- */
function dlImg() {
  var c   = document.getElementById('oc');
  var fmt = document.getElementById('efmt').value;
  var a   = document.createElement('a');
  a.download = 'laser_export.' + fmt;
  a.href     = c.toDataURL(fmt === 'jpg' ? 'image/jpeg' : 'image/png', 0.95);
  a.click();
}

/* ---- RESET ---- */
function resetAll() {
  curFile = null;
  document.getElementById('dz').style.display = 'flex';
  document.getElementById('wsTabs').style.display = 'none';
  document.getElementById('statsRow').style.display = 'none';
  document.getElementById('pw').style.display = 'none';
  document.getElementById('pb').style.width = '0';
  document.getElementById('dlBtn').style.display = 'none';
  document.getElementById('procBtn').disabled = true;
  document.getElementById('fileInput').value = '';
  setSt("En attente d'une image...", false);
}
