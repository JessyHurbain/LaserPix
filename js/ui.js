/**
 * ui.js — Interactions interface utilisateur pour LASERCUT v3.0
 *
 * Contient :
 *  - Comparateur glissant avant/après
 *  - Loupe de zoom ×4
 *  - Gestion des onglets
 *  - Thème clair/sombre
 *  - Tutorial & modale
 */

/* ---- THÈME ---- */

function toggleTheme(btn) {
  document.body.classList.toggle('theme-light');
  btn.classList.toggle('on');
  btn.textContent = document.body.classList.contains('theme-light')
    ? '◑ Thème sombre'
    : '☀ Thème clair';
}

/* ---- TUTORIAL ---- */

function openTutorial()  { document.getElementById('tut').classList.add('on'); }
function closeTutorial() { document.getElementById('tut').classList.remove('on'); }

// Fermer en cliquant en dehors
document.getElementById('tut').addEventListener('click', function(e) {
  if (e.target === this) closeTutorial();
});

/* ---- ONGLETS ---- */

function showTab(name, btn) {
  document.querySelectorAll('.tab').forEach(function(b) { b.classList.remove('active'); });
  btn.classList.add('active');
  document.querySelectorAll('.view').forEach(function(v) { v.classList.remove('on'); });
  var id = 'view' + name.charAt(0).toUpperCase() + name.slice(1);
  document.getElementById(id).classList.add('on');
  if (name === 'histo') drawHisto();
  if (name === 'zoom')  syncZoom();
}

/* ---- COMPARE SLIDER ---- */

var cmpDown = false;
var cmpPct  = 50;

function setCmpPct(pct) {
  cmpPct = Math.max(2, Math.min(98, pct));
  document.getElementById('cmpOpt').style.clipPath   = 'inset(0 ' + (100 - cmpPct) + '% 0 0)';
  document.getElementById('cmpDiv').style.left        = cmpPct + '%';
  document.getElementById('cmpHandle').style.left     = cmpPct + '%';
}

function moveCmp(e) {
  if (!cmpDown) return;
  var r = document.getElementById('cmpWrap').getBoundingClientRect();
  setCmpPct(((e.clientX - r.left) / r.width) * 100);
}

function moveCmpT(e) {
  if (!cmpDown) return;
  e.preventDefault();
  var r = document.getElementById('cmpWrap').getBoundingClientRect();
  setCmpPct(((e.touches[0].clientX - r.left) / r.width) * 100);
}

/* ---- LOUPE ×4 ---- */

var loupeVisible = false;

function showLoupe(v) {
  loupeVisible = v;
  document.getElementById('loupe').style.display = v ? 'block' : 'none';
}

function syncZoom() {
  var c  = document.getElementById('oc');
  if (!c.width) return;
  var zc = document.getElementById('zc');
  zc.width  = c.width;
  zc.height = c.height;
  zc.getContext('2d').drawImage(c, 0, 0);
}

function moveLoupe(e) {
  if (!loupeVisible) return;
  var wrap = document.getElementById('zoomWrap');
  var zc   = document.getElementById('zc');
  var r    = wrap.getBoundingClientRect();
  var mx   = e.clientX - r.left;
  var my   = e.clientY - r.top;
  var lp   = document.getElementById('loupe');
  var ls   = 120;

  lp.style.left = (mx - ls / 2) + 'px';
  lp.style.top  = (my - ls / 2) + 'px';

  var lc   = document.getElementById('lc');
  lc.width = lc.height = ls;
  var ctx  = lc.getContext('2d');
  var zoom = 4;
  var sx   = (mx / r.width)  * zc.width;
  var sy   = (my / r.height) * zc.height;

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(zc, sx - ls / (2 * zoom), sy - ls / (2 * zoom), ls / zoom, ls / zoom, 0, 0, ls, ls);

  // Réticule
  ctx.strokeStyle = 'rgba(232,93,0,.6)';
  ctx.lineWidth   = 1;
  ctx.beginPath(); ctx.moveTo(ls / 2, 0); ctx.lineTo(ls / 2, ls); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, ls / 2); ctx.lineTo(ls, ls / 2); ctx.stroke();
}

/* ---- UTILITAIRES UI ---- */

function sv(id, val) {
  document.getElementById(id).textContent = val;
}

function tog(id) {
  document.getElementById(id).classList.toggle('on');
  debPrev();
}

function setSlider(id, val, vid) {
  document.getElementById(id).value = val;
  sv(vid, val);
}

function setSt(msg, active) {
  document.getElementById('stxt').textContent = msg;
  var dot = document.getElementById('sdot');
  if (active) dot.classList.add('on');
  else        dot.classList.remove('on');
}
