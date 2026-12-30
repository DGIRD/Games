# 🎈🏎️ Mes Jeux

Portail de jeux pour enfants, pensé pour tablette. Il s'installe comme une appli et fonctionne ensuite sans internet.

**Mots de la semaine** (utilisent la liste de `pendu/dictee.json`)
- **🎈 Le Pendu des Ballons** (`pendu/`) : jeu du pendu, 3 niveaux + mode Dictée.
- **🎣 La Pêche aux Mots** (`peche-aux-mots/`) : la tablette dit le mot, on pêche les poissons-lettres dans l'ordre (pièges é/è/e, c/ç aux niveaux supérieurs).
- **🚂 Le Train des Syllabes** (`train-des-syllabes/`) : accrocher les wagons-syllabes dans l'ordre (é-co-le), avec wagons pièges en difficile.
- **🎯 Le Bon Choix** (`bon-choix/`) : phrase à trou, choisir avant que le ballon éclate. Règles : a/à, et/est, son/sont, on/ont, ou/où, c/ç, g/gu, ce/se, é/er.
- **🧩 Le Bon Article** (`bon-article/`) : glisser le, la, un ou une devant les noms de la semaine (+ une réserve d'autres noms).

**Calcul et logique**
- **🏎️ La Course du Calcul** (`course-du-calcul/`) : chaque bonne réponse fait avancer la voiture ; additions, soustractions, tables.
- **🥐 La Boulangerie** (`boulangerie/`) : payer la somme exacte en pièces et billets ; niveaux euros entiers, deux articles, centimes, rendre la monnaie.
- **🔢 Les Suites** (`suites/`) : trouver la suite (formes/couleurs, nombres +1 +2 +5 +10, montantes/descendantes, ×2).

## Installer sur la tablette

1. Ouvrir l'adresse GitHub Pages du portail dans le navigateur de la tablette (une seule fois, avec internet).
2. **iPad (Safari)** : bouton Partager → « Sur l'écran d'accueil ».
   **Android (Chrome)** : menu ⋮ → « Installer l'application » ou « Ajouter à l'écran d'accueil ».
3. Lancer depuis l'icône : les deux jeux marchent ensuite hors connexion.

Une tablette où le Pendu était déjà installé ouvre directement le portail, rien à réinstaller.
**Pour s'amuser**
- **🐴 Le Poney Club** (`poney/`) : chaque joueur a son profil et son poney (nom, robe, crinière, marques). Mode animal virtuel : faim, soif, propreté, litière, fers, santé et moral baissent avec le temps réel ; on donne foin, granulés, eau, on brosse, on douche, on ramasse le crottin, on va au pré, on appelle le vétérinaire (température, cœur, médicament, vaccin tous les 7 jours) et le maréchal-ferrant (curer et ferrer les 4 sabots). La course d'obstacles rapporte des carottes pour les friandises et la sellerie. Dessins dans `poney/poney-dessin.js`.
- **🃏 Le Memory des Chevaux** (`memory-chevaux/`) : 6, 8 ou 12 paires de chevaux dessinés (licorne, Pégase, pommelé…), seul (record de coups) ou à deux chacun son tour.
- **🌿 Le Labyrinthe** (`labyrinthe/`) : labyrinthe nouveau à chaque partie (7×7 à 21×21), ramasser les carottes et rentrer à l'écurie ; mode nuit avec lanterne ; doigt ou flèches.
- **🐍 Le Serpent Gourmand** (`snake/`) : snake avec 3 vitesses, murs magiques ou vrais murs, carotte bonus, record par mode.

## Mots de la semaine

Tout est dans `pendu/dictee.json` :

```json
{
  "titre": "Semaine du 30 novembre · L'école",
  "regle": "c-ç",
  "mots": ["une école", "un garçon", "travailler"],
  "syllabes": { "aujourd'hui": "au-jour-d'hui" },
  "phrases": [["un gar_on", "ç"]],
  "cp": { "titre": "Semaine du 30 novembre · CP", "mots": ["papa", "maman", "un bébé"] }
}
```

- `mots` : la liste CE2 (avec l'article pour les noms). Ne garder que les mots surlignés du cahier.
- `cp` : la liste CP (tous les mots de la feuille). Le Pendu a deux boutons Dictée CE2 / Dictée CP ; les autres jeux de mots ont un choix « Mots du CE2 / Mots du CP ».
- `regle` (facultatif) : la règle mise en avant dans Le Bon Choix (`a-à`, `et-est`, `son-sont`, `on-ont`, `ou-où`, `c-ç`, `g-gu`, `ce-se`, `é-er`).
- `syllabes` (facultatif) : pour corriger un découpage automatique.
- `phrases` (facultatif) : phrases en plus pour la règle de la semaine (`___` ou `_` marque le trou).

La tablette récupère la nouvelle liste dès qu'elle est connectée, puis la garde pour jouer hors-ligne.

## Fichiers

- `index.html` : le portail (choix du jeu)
- un dossier par jeu, avec son `index.html`
- `commun/jeux.css`, `commun/jeux.js` : style, sons, voix, écran de fin, chargement des mots et découpage en syllabes partagés par les nouveaux jeux
- `manifest.webmanifest` : nom, icône, plein écran
- `sw.js` : mise en cache pour le mode hors-ligne
- `icon-*.png`, `apple-touch-icon.png` : icônes de l'appli

Pour publier une mise à jour, augmenter le numéro de `CACHE = "jeux-v…"` dans `sw.js` afin que les tablettes récupèrent la nouvelle version.
Pour ajouter un jeu : créer son dossier, ajouter une carte dans `index.html` et ses fichiers dans la liste `FILES` de `sw.js`.
