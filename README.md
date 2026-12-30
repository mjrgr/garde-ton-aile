# Garde ton aile

Petit jeu pour s'entraîner au gonflage en parapente : l'aile part d'un côté, on va dessous, on freine le côté haut, ou les deux. Un troisième exercice, Tempo, fait monter l'aile de profil puis demande de décider : décoller ou arrêter.

En ligne : **[gonflage.podpacer.cc](https://gonflage.podpacer.cc)**. Historique : [CHANGELOG.md](CHANGELOG.md).

Tout le jeu tient dans une page, `index.html`, sans installation ni serveur : l'ouvrir dans un navigateur suffit. Sur le site, `sw.js`, `manifest.json` et les icônes permettent en plus de l'installer comme une appli et d'y jouer hors connexion après une première visite (la police de secours est alors utilisée).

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

## Mettre le site à jour

1. Modifier `index.html` ici, ajouter une entrée dans `CHANGELOG.md`, pousser.
2. Copier `index.html` (et `sw.js`, `manifest.json` ou les icônes s'ils ont changé) dans `apps/gonflage/` du dépôt homelab et pousser sur `main`.
3. Le site suit en quelques minutes.

## Lire et modifier le code

Tout le jeu tient dans `index.html` : la page, le style, puis le script. Le script commence par un lexique des noms courts (`game`, `cfg`, `ctx`…) et suit cet ordre : réglages et textes, boutons, vent, Réflexe, Équilibre, sons, dessin, Tempo, fin de partie. Le fichier est mis en forme avec Prettier ; après une modification : `npx prettier@3 --parser html --print-width 130 --html-whitespace-sensitivity ignore --write index.html`.
