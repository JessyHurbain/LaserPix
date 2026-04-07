/**
 * materials.js — Profils matériaux pour LASERCUT v3.0
 * Chaque profil définit les paramètres optimaux par défaut
 * pour le matériau correspondant.
 */

var MATS = {
  wood: {
    name: 'BOIS',
    desc: 'Contraste élevé recommandé. Tramage Floyd-Steinberg optimal. Détails fins préservés.',
    c: 30, b: 10, p: 70, s: 40, d: 300, t: 140
  },
  acrylic: {
    name: 'ACRYLIQUE',
    desc: 'Très haute précision. Seuillage net conseillé. Éviter les demi-teintes floues.',
    c: 50, b: 0, p: 55, s: 60, d: 600, t: 120
  },
  leather: {
    name: 'CUIR',
    desc: 'Contraste modéré. Tramage doux. Détails fins sans brûler les bords.',
    c: 20, b: -5, p: 45, s: 50, d: 300, t: 150
  },
  metal: {
    name: 'MÉTAL',
    desc: 'Seuillage binaire strict. Contours renforcés. Haute résolution nécessaire.',
    c: 60, b: 5, p: 90, s: 20, d: 600, t: 100
  },
  cardboard: {
    name: 'CARTON',
    desc: 'Basse puissance. Tramage ordonné pour éviter la combustion. Vitesse élevée.',
    c: 15, b: 5, p: 35, s: 70, d: 150, t: 160
  },
  fabric: {
    name: 'TISSU',
    desc: 'Tramage large. Faible puissance. Privilégier les contours simples.',
    c: 25, b: 0, p: 40, s: 55, d: 150, t: 145
  },
  stone: {
    name: 'PIERRE',
    desc: 'Haute puissance, lente. Tramage aléatoire ou Stucki pour l\'aspect naturel.',
    c: 40, b: 10, p: 85, s: 15, d: 300, t: 130
  },
  glass: {
    name: 'VERRE',
    desc: 'Tramage doux, seuil élevé. Puissance maîtrisée pour éviter les micro-fissures.',
    c: 35, b: 0, p: 60, s: 30, d: 300, t: 170
  }
};
