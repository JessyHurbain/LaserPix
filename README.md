# LASERCUT v3.0
### Optimiseur d'images pour découpeuse laser

> Convertissez et optimisez vos photos pour découpeuse laser — tramage avancé, profils matériaux, comparaison avant/après, histogramme. 100% local, aucune donnée envoyée.

---

## Démarrage rapide

Aucune installation requise. Ouvrir `index.html` dans un navigateur moderne.

```
lasercut/
├── index.html          ← Point d'entrée
├── css/
│   └── style.css       ← Styles (thème sombre/clair)
├── js/
│   ├── materials.js    ← Profils matériaux
│   ├── presets.js      ← Gestion des préréglages
│   ├── processing.js   ← Algorithmes de traitement image
│   ├── ui.js           ← Interactions interface
│   └── app.js          ← Contrôleur principal
└── README.md
```

---

## Fonctionnalités

### Profils matériaux (8)
Chaque matériau dispose de paramètres optimaux pré-configurés :

| Matériau   | DPI | Puissance | Vitesse | Tramage recommandé |
|------------|-----|-----------|---------|-------------------|
| Bois       | 300 | 70%       | 40%     | Floyd-Steinberg   |
| Acrylique  | 600 | 55%       | 60%     | Seuillage simple  |
| Cuir       | 300 | 45%       | 50%     | Atkinson          |
| Métal      | 600 | 90%       | 20%     | Seuillage simple  |
| Carton     | 150 | 35%       | 70%     | Tramage ordonné   |
| Tissu      | 150 | 40%       | 55%     | Ordonné           |
| Pierre     | 300 | 85%       | 15%     | Stucki            |
| Verre      | 300 | 60%       | 30%     | Atkinson          |

### Algorithmes de tramage
- **Floyd-Steinberg** — diffusion d'erreur classique, résultats naturels
- **Atkinson** — rétention d'erreur partielle, détails fins
- **Stucki** — diffusion large, aspect doux
- **Seuillage simple** — binaire pur, arêtes nettes
- **Tramage ordonné** — matrice Bayer 4×4, motif régulier
- **Demi-teintes** — cellules rondes, rendu typographique

### Modes de sortie
- **N&B** — tramage binaire, optimal pour la découpe
- **Niveaux de gris** — gravure multi-passes
- **Couleur** — avec ajustements luminosité/contraste

### Outils de visualisation
- **Comparateur glissant** — curseur drag avant/après en temps réel
- **Loupe ×4** — inspection pixel par pixel au survol
- **Histogramme** — distribution des tons sur 4 canaux (luminance, R, G, B) avec marqueur du seuil noir

### Préréglages
- 3 préréglages intégrés : Défaut, Gravure fine, Découpe
- Sauvegarde illimitée de préréglages personnalisés (session)

### Options de traitement
| Option | Description |
|--------|-------------|
| Inverser | Miroir laser (noir↔blanc) |
| Renforcement contours | Filtre Laplacien pondéré |
| Réduction bruit | Box blur 3×3 |
| Profil matériau auto | Applique les paramètres du matériau sélectionné |

### Réglages disponibles
- Luminosité : -100 → +100
- Contraste : -100 → +100
- Netteté : 0 → 100
- Seuil noir : 0 → 255
- Résolution : 72 → 600 DPI
- Puissance laser : 10 → 100%
- Vitesse laser : 1 → 100%

### Export
Formats disponibles : **PNG** (recommandé), **JPEG**, **BMP**

---

## Architecture technique

### Pipeline de traitement (`processing.js`)

```
Image source
    │
    ▼
[Luminosité + Contraste]    ← Formule Contrast Enhancement
    │
    ▼
[Réduction bruit]           ← Box blur 3×3 (optionnel)
    │
    ├─ Mode Couleur ─────────────────────────► Canvas output
    │
    ▼
[Conversion niveaux de gris] ← Rec. 709 : 0.299R + 0.587G + 0.114B
    │
    ├─ Mode Gris ────────────────────────────► Canvas output
    │
    ▼
[Tramage N&B]               ← Algorithme sélectionné
    │
    ▼
[Inversion]                 ← (optionnelle)
    │
    ▼
[Renforcement contours]     ← Laplacien pondéré (optionnel)
    │
    ▼
Canvas output
```

### Debounce
La prévisualisation est déclenchée avec un délai de **150ms** après le dernier événement slider pour éviter les recalculs excessifs sur les grandes images.

### Comparateur glissant
Implémenté via `clip-path: inset()` CSS, mis à jour en temps réel sur les événements `mousemove` et `touchmove`.

### Loupe
Zoom ×4 via `drawImage()` avec une fenêtre de source réduite. `imageSmoothingEnabled = false` pour conserver le rendu pixel.

---

## Compatibilité navigateurs

| Navigateur | Version minimale |
|------------|-----------------|
| Chrome     | 88+             |
| Firefox    | 85+             |
| Safari     | 14+             |
| Edge       | 88+             |

> Aucune dépendance externe. Aucun framework. Vanilla HTML/CSS/JS.

---

## Confidentialité

Tout le traitement se fait **localement dans le navigateur**.  
Aucune image n'est envoyée sur un serveur.  
Aucun cookie, aucune analytics, aucun appel réseau.

---

## Formats d'entrée supportés

`JPG` · `JPEG` · `PNG` · `BMP` · `WEBP` · `GIF` · `TIFF` *(support selon navigateur)*

---

## Personnalisation

### Ajouter un matériau
Dans `js/materials.js`, ajouter une entrée :

```javascript
mon_materiau: {
  name: 'MON MATÉRIAU',
  desc: 'Description courte des recommandations.',
  c: 40,    // contraste (-100 à 100)
  b: 0,     // luminosité (-100 à 100)
  p: 65,    // puissance laser (10 à 100)
  s: 35,    // vitesse laser (1 à 100)
  d: 300,   // DPI (72 à 600)
  t: 135    // seuil noir (0 à 255)
}
```

Puis ajouter le bouton correspondant dans `index.html`.

### Modifier les couleurs
Les variables CSS dans `css/style.css` :

```css
:root {
  --laser: #e85d00;      /* Couleur principale (orange laser) */
  --laser-bg: rgba(232, 93, 0, .10);
  --laser-border: rgba(232, 93, 0, .30);
}
```

---

## Licence

MIT — Libre d'utilisation, modification et distribution.

---

*LASERCUT v3.0 — Développé avec Claude (Anthropic)*
