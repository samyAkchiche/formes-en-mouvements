# Formes en mouvement

**Formes en mouvement** est une sculpture abstraite interactive réalisée dans le cadre du cours **Interface Design Interactive** du **Master CEN** (Création Édition Numérique) à l’Université Paris 8.

## Démonstration

Le projet est accessible en ligne :

**[Voir le site — formes-en-mouvements.vercel.app](https://formes-en-mouvements.vercel.app/)**

## Presentation

La page présente une sculpture composée de 94 sphères noires, ponctuées d’accents orange, sur plusieurs anneaux torsadés. Les formes réagissent au curseur ou au toucher et se dispersent temporairement avant de reprendre leur composition initiale.

## Fonctionnalités

- Sculpture 3D animee avec Three.js
- Rotation fluide selon la position du pointeur
- Dispersion des formes au clic ou au toucher
- Recomposition progressive des sphères
- Adaptation aux petits écrans
- Limitation du pixel ratio pour optimiser les performances
- Prise en compte de la préférence `prefers-reduced-motion`

## Technologies

- HTML5
- CSS3
- JavaScript
- [Three.js](https://threejs.org/) chargé depuis jsDelivr

## Lancer le projet localement

Ce projet ne nécessite aucune installation ni compilation. Comme les scripts utilisent des modules JavaScript, il est recommandé de le lancer depuis un serveur local :

```bash
python -m http.server 8000
```

Puis ouvrir [http://localhost:8000](http://localhost:8000).

## Structure

- `index.html` : structure de la page
- `style.css` : mise en page, typographie et responsive
- `script.js` : scène Three.js, animation et interactions

## Interaction

Déplacez le pointeur pour orienter doucement la sculpture. Cliquez ou touchez l’écran pour disperser les sphères.
