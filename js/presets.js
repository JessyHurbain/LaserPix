/**
 * presets.js — Gestion des préréglages pour LASERCUT v3.0
 */

var BUILTIN_PRESETS = {
  default: {
    bright: 0, cont: 30, sharp: 0, thresh: 128,
    dpi: 300, power: 70, speed: 40, dith: 'floyd'
  },
  gravure_fine: {
    bright: 5, cont: 55, sharp: 60, thresh: 110,
    dpi: 600, power: 60, speed: 25, dith: 'stucki'
  },
  decoupe: {
    bright: 0, cont: 80, sharp: 20, thresh: 90,
    dpi: 300, power: 95, speed: 15, dith: 'threshold'
  }
};

// Préréglages utilisateur (sauvegardés en session)
var savedPresets = {};

function loadPreset(name, btn) {
  document.querySelectorAll('.preset-btn').forEach(function(b) { b.classList.remove('active'); });
  btn.classList.add('active');
  var p = BUILTIN_PRESETS[name] || savedPresets[name];
  if (!p) return;
  setSlider('bright', p.bright, 'bv');
  setSlider('cont',   p.cont,   'cv');
  setSlider('sharp',  p.sharp || 0, 'nv');
  setSlider('thresh', p.thresh, 'tv');
  setSlider('dpi',    p.dpi,    'dv');
  setSlider('power',  p.power,  'pv');
  setSlider('speed',  p.speed,  'spv');
  document.getElementById('dith').value = p.dith;
  debPrev();
}

function openSaveModal() {
  document.getElementById('saveModal').classList.add('on');
  document.getElementById('presetNameInput').value = '';
  document.getElementById('presetNameInput').focus();
}

function closeSaveModal() {
  document.getElementById('saveModal').classList.remove('on');
}

function confirmSavePreset() {
  var name = document.getElementById('presetNameInput').value.trim();
  if (!name) return;

  // Capture current settings
  savedPresets[name] = {
    bright: parseInt(document.getElementById('bright').value),
    cont:   parseInt(document.getElementById('cont').value),
    sharp:  parseInt(document.getElementById('sharp').value),
    thresh: parseInt(document.getElementById('thresh').value),
    dpi:    parseInt(document.getElementById('dpi').value),
    power:  parseInt(document.getElementById('power').value),
    speed:  parseInt(document.getElementById('speed').value),
    dith:   document.getElementById('dith').value
  };

  // Add button to UI
  var row = document.getElementById('presetRow');
  var btn = document.createElement('button');
  btn.className = 'preset-btn';
  btn.textContent = name;
  var n = name;
  btn.onclick = function() { loadPreset(n, btn); };
  row.appendChild(btn);

  closeSaveModal();
  setSt('Préréglage "' + name + '" sauvegardé.', false);
}
