# Garde ton aile

Petit jeu pour s'entraîner au gonflage en parapente : l'aile part d'un côté, on va dessous, on freine le côté haut, ou les deux. Un troisième exercice, Tempo, fait monter l'aile de profil puis demande de décider : décoller ou arrêter.

En ligne : **[gonflage.podpacer.cc](https://gonflage.podpacer.cc)**. Historique : [CHANGELOG.md](CHANGELOG.md).

Le jeu est une page statique, sans installation ni serveur : ouvrir `index.html` dans un navigateur suffit. Sur le site, `sw.js`, `manifest.json` et les icônes permettent en plus de l'installer comme une appli et d'y jouer hors connexion après une première visite (la police de secours est alors utilisée).

## Réglages

Les réglages tiennent en deux onglets : « Jeu » (exercice, position, freins, vent, durée) et « Décor » (langue, aile, site, options).

- **Langue** : français ou anglais, selon le navigateur au premier lancement.
- **Exercice** : Réflexe (pied, frein ou les deux, du bon côté) Équilibre (garder l'aile 10 secondes au-dessus, autant de fois que choisi) ou Tempo (voir plus bas).
- **Position** : dos voile ou face voile. En face voile, choisir la tenue des freins : « Croisés » (dans les mains de vol) ou « Chacun son côté » (chaque main en face d'elle).
- **Aile** : rouge, bleue, verte ou orange. Change la couleur, pas le comportement.
- **Site** : Colline, Plage, Alpes ou Atlas. Change le décor, pas le vent.
- **Vent** : calme, moyen, agité.
- **Durée** (Réflexe) : de 1 à 60 minutes. **Fois 10 s** (Équilibre) : de 1 à 60, sans limite de temps ; une chute ne fait perdre que les 10 secondes en cours. **Essais** (Tempo) : nombre de gonflages, 5 par défaut.
- **Options** : « Aides » (messages de conseil et boutons surlignés après une erreur) et « Vibration » (le téléphone vibre quand l'aile tire ou tombe ; Android seulement, l'iPhone ne le permet pas à un site).

## Tempo

La scène est vue de profil. À chaque essai :

1. **Monter l'aile** : charger pour la faire monter, freiner quand elle arrive au-dessus. Trop tôt, elle retombe derrière ; trop tard, elle dépasse et se ferme.
2. **La tenir 10 secondes** : charger quand le vent faiblit, décharger et freiner dans la rafale. Avec les aides, une jauge montre la pression qu'on sentirait dans les freins.
3. **Décider** : « Je décolle » si l'aile est propre, « J'arrête » si elle a un défaut (suspente emmêlée, bord d'attaque fermé, vent qui a tourné, aile encore devant).

La fin de partie compte les décollages avec un défaut, les tempos réussies, le temps tenu et les bonnes décisions. Ces règles sont simplifiées : à valider avec un moniteur.

## Commandes

| Geste | Téléphone | Clavier |
|---|---|---|
| Frein main gauche / droite | boutons jaune / rose | Q / M (ou P) |
| Pas à gauche / droite | boutons bleus | S / L ou flèches |
| Pied et frein du même côté | bouton blanc (face voile, freins croisés), ou glisser le pouce | deux touches voisines |
| Tempo : décharger / freiner / charger | trois boutons | S ou ← / espace / L ou → |
| Tempo : j'arrête / je décolle | deux boutons blancs | S ou ← / L ou → |
| Pause | bouton Pause | Échap |
| Son | bouton haut-parleur | |

## Dessin et son

L'aile est dessinée par le code, d'après les proportions publiées de la Gin Bolero 8 (36 caissons, allongement à plat 4,8) et sa photo de couverture : bord d'attaque blanc, bande noire, arrière rouge. Suspentes A, B, C et freins en cascade, simplifiés. On voit le dessus de l'aile en dos voile et le dessous en face voile ; les couleurs du dessous sont inventées. Le pilote est toujours vu de derrière, pour que sa gauche et sa droite restent celles du joueur. Projet personnel, sans lien avec Gin Gliders. Les sons sont fabriqués par le navigateur, sans fichier audio.

## Limites

Le jeu entraîne la décision, pas les sensations. Le mouvement de l'aile est simplifié. Il ne remplace ni le terrain ni un moniteur. Les scores restent dans le navigateur.

## Lire et modifier le code

| Fichier | Contenu |
|---|---|
| `index.html` | la page : décor (SVG), écrans des réglages, de pause et de fin, puis la liste des fichiers de code |
| `css/style.css` | tout le style, dont les couleurs de chaque site |
| `js/base.js` | lexique des noms courts (`game`, `cfg`, `ctx`…), réglages gardés dans le navigateur, couleurs des sites et des ailes |
| `js/physique.js` | le vent et le mouvement de l'aile dans les trois exercices. Ne touche jamais à la page : c'est ce fichier que les tests chargent seul |
| `js/textes.js` | textes : le français est dans la page et le code, l'anglais dans le dictionnaire `EN` |
| `js/reglages.js`, `js/partie.js`, `js/commandes.js` | écran des réglages, début de partie et pause, boutons, tactile et clavier |
| `js/reflexe.js`, `js/equilibre.js`, `js/tempo.js` | les règles des trois exercices |
| `js/son.js` | les sons, fabriqués par le navigateur |
| `js/decor.js`, `js/canevas.js`, `js/aile.js`, `js/pilote.js`, `js/scene.js`, `js/tempo-dessin.js` | le dessin |
| `js/boucle.js` | boucle d'animation, historique, écran de fin, démarrage |
| `sw.js`, `manifest.json`, icônes | jeu hors connexion et installation comme appli |

Les fichiers de `js/` sont de simples scripts chargés dans l'ordre par `index.html` et qui partagent leurs noms : pas de modules, pas d'étape de construction, et le jeu marche en ouvrant le fichier. En contrepartie, l'ordre des lignes `<script>` compte, et un fichier ajouté doit l'être à trois endroits : dans `js/`, dans `index.html` et dans la liste `FILES` de `sw.js` (un test le vérifie).

Mise en forme avec Prettier (réglages dans `.prettierrc`) : `npm run forme`.

## Tests

Il faut Node 22 ou plus, rien à installer.

| Commande | Ce qu'elle vérifie | Durée |
|---|---|---|
| `npm run test:rapide` | la physique (des joueurs simulés jouent des centaines de parties : le bon geste réussit, chaque erreur donne la bonne faute, les trois vents sont vraiment différents) et le site (fichiers présents, mode hors connexion) | 6 s |
| `npm run test:navigateur` | des robots jouent de vraies parties dans Chrome sans écran : les trois exercices, les réglages, la pause, l'historique, le tactile, les tailles d'écran. Aucune erreur JavaScript n'est tolérée | 2 min |
| `npm test` | tout | 2 min |

Les robots ont besoin de Chrome ou Chromium ; s'il n'est pas trouvé, donner son chemin dans la variable `CHROME`. Ils laissent des captures d'écran dans `tests/captures/`. `NAVIGATEURS=1 npm run test:navigateur` lance un seul navigateur à la fois (3 par défaut), utile sur une petite machine.

Ce que les tests ne voient pas : le ressenti, le son, la vibration, un vrai téléphone.

## Intégration continue et mise en ligne

`.github/workflows/ci.yml`, à chaque envoi sur GitHub :

1. **Tests** : mise en forme, tests sans navigateur, robots dans Chrome. Les captures d'écran des robots sont gardées 14 jours (onglet Actions, artefact « captures »).
2. **Publication**, sur `main` seulement et si les tests sont verts : `npm run site` prépare le dossier `_site/`, publié sur GitHub Pages. Chaque fichier y porte la même empreinte de version (dans son adresse, et dans le nom du cache du mode hors connexion) : un navigateur ne peut donc jamais mélanger deux versions.

Mettre le site à jour, c'est donc : modifier le code, ajouter une entrée dans `CHANGELOG.md`, lancer `npm test`, pousser sur `main`. Le site suit en trois minutes environ.

Réglages côté GitHub, déjà faits : dépôt public, Pages en mode « GitHub Actions » avec le domaine `gonflage.podpacer.cc`, variable `PAGES` du dépôt à `oui` (la retirer coupe la publication sans toucher aux tests). Côté homelab, `apps/gonflage/` n'est plus qu'un relais vers GitHub Pages, comme pour `me.` et `tmb.` : il n'y a plus rien à y copier.
