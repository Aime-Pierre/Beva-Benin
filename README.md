# BEVA — Site officiel

Page d'inscription de Bénin Vivi Académie (rentrée février 2027), publiée sur https://join-beva.com via GitHub Pages (branche `main`, racine du dépôt).

## Structure

- `index.html` : tous les textes, en 13 parties numérotées en commentaire.
- `css/style.css` : couleurs, tailles, mise en page. Bleu nuit `#04122E`, bleu `#0B3D91`, or `#F2C230`, ivoire `#F6F3EA`.
- `js/main.js` : titre rotatif, mur animé, comparateur, calcul du prix, message WhatsApp.
- `img/` : photos et vidéos (`img/mur/` : le mur animé du premier écran).
- `fonts/` : Barlow et Noto Sans JP, licence libre (OFL).
- `CNAME` : domaine `join-beva.com`. Ne pas supprimer.
- `politique-confidentialite/` et `suppression-donnees/` : pages légales. Ne pas supprimer.

## Mettre à jour

- Un texte : dans `index.html`, chercher la phrase et la remplacer.
- Un prix : à trois endroits, `js/main.js` fonction `tarif()`, le tableau des prix dans `index.html` partie 11, et les autres mentions (chercher `105`, `150`, `200`, `210`).
- Le numéro WhatsApp : chercher `2290159717192` dans `index.html` et `js/main.js`.
- Une photo : garder le même nom de fichier et des proportions proches, format WebP.
- Le mur animé : `img/mur/atlas.mp4` contient les clips en grille de 4 colonnes, cases de 240 x 426 px ; pour changer un clip, refaire cette vidéo et `img/mur/atlas.webp`.
- Le japonais : `fonts/noto-jp-beva.woff2` ne contient que les caractères utilisés ; si le texte japonais change, refaire ce fichier.
