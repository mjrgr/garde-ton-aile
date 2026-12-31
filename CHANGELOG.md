# Journal des versions

Les versions les plus récentes sont en haut. Le jeu n'a pas de numéro de version : chaque entrée porte sa date.

## 31/12/2026, soir (2)

Aucun changement dans le jeu lui-même : c'est l'organisation du code qui change.

- Le fichier unique est découpé : `index.html` (la page), `css/style.css`, et 17 fichiers dans `js/`, un par sujet. Pas d'étape de construction : ouvrir `index.html` suffit toujours.
- La physique (vent, Équilibre, Tempo) est regroupée dans `js/physique.js`, qui ne touche pas à la page et peut donc être testée seule.
- Les tests sont maintenant dans le dépôt (`tests/`) : 35 tests sans navigateur et 21 parties jouées par des robots dans Chrome. `npm test` lance tout. Vérifié en injectant neuf bugs volontaires : tous sont attrapés.
- Intégration continue GitHub Actions : mise en forme et tests à chaque envoi, captures d'écran des robots gardées 14 jours.
- Mise en ligne automatique : sur `main`, quand les tests sont verts, la CI publie le jeu sur GitHub Pages. Le dépôt est passé en public pour cela (GitHub n'autorise ni Pages ni assez de minutes de CI pour un dépôt privé sur un compte gratuit). Historique vérifié avant : aucun secret.
- `gonflage.podpacer.cc` est maintenant servi par GitHub Pages : le homelab n'est plus qu'un relais, comme pour `me.` et `tmb.`, et il n'y a plus de fichiers à y recopier.
- `npm run site` prépare le dossier publié et colle une empreinte de version sur chaque fichier, pour qu'un navigateur ne mélange jamais deux versions. Le mode hors connexion garde tous les nouveaux fichiers.

## 31/12/2026

- Vent calme un peu durci après essai (il était devenu trop facile) : en Équilibre l'aile part un peu plus vite, les rafales sont plus fortes et plus fréquentes, les commandes un peu plus franches ; en Réflexe, 5,6 s pour réagir au lieu de 6,5. Le calme reste nettement plus facile que le moyen.
- Équilibre : les trois vents sont maintenant vraiment différents. Avant, seule la force des rafales changeait, alors que la difficulté venait surtout de l'aile elle-même. Par vent calme, l'aile part lentement, se calme mieux toute seule, les rafales sont plus faibles et plus rares, et le pas et le frein agissent en douceur. Par vent agité, rien ne change. Le vent moyen est entre les deux.
- Réflexe : plus de temps pour réagir par vent calme (6,5 s au lieu de 5) et moyen (4,2 s au lieu de 3,6). Agité inchangé (2,5 s).
- Sautes de vent (Réflexe et Équilibre) : par vent calme une rafale s'installe en 1 à 1,5 s et repart lentement ; par vent agité elle arrive en 0,15 à 0,3 s, repart vite et pousse un peu plus fort. Avant, elle arrivait en 0,25 à 0,55 s quel que soit le vent.
- Simulation d'un joueur qui réagit en 0,6 s, en Équilibre : avant, il ne tenait jamais 10 secondes, même en calme ; maintenant il y arrive toujours en calme, rarement en moyen, jamais en agité.

## 30/12/2026, nuit (12)

- Caissons de l'aile redessinés dans les trois exercices : chaque caisson est un panneau bombé (sombre le long des nervures, clair au milieu), bords d'attaque et de fuite festonnés. Mêmes couleurs de dos et de face ; en face voile on voit en plus les bouches sous le bord d'attaque.
- Réflexe, face voile, freins croisés : deux boutons seulement, « Pied + frein gauche » et « Pied + frein droite », puisque le pied et la main vont du même côté. En dos voile et en « chacun son côté », les quatre boutons restent : le pied et le frein vont de côtés opposés, c'est l'exercice.
- Réglages en deux onglets : « Jeu » (exercice, position, freins, vent, durée) et « Décor » (langue, aile, site, options). 378 px de haut au lieu de 445. L'onglet ouvert n'est pas mémorisé, on revient toujours sur « Jeu ».
- Nouveau réglage « Aile » : rouge, bleue, verte ou orange, dans les trois exercices.

## 30/12/2026, nuit (11)

- Réflexe et Équilibre réagissent maintenant de la même façon, en plus souple : le pilote se déplace de la même distance dans les deux exercices et moins brusquement, les mains descendent au frein moins sèchement.
- Réflexe : l'aile part et revient progressivement au lieu de sauter d'un angle à l'autre.
- Équilibre : le pas et le frein s'installent progressivement, comme un vrai geste, au lieu d'agir d'un coup. L'effet total d'un appui est le même.

## 30/12/2026, nuit (10)

- Face voile : dessous de l'aile redessiné. Une bouche régulière par caisson sous le bord d'attaque, nervures fines, creux doux entre deux nervures ; les hachures en biais et les petits carrés ont disparu.
- Site « Alpes » à la place d'« Alpage » : grande crête enneigée avec versants à l'ombre, chaîne rocheuse plus proche, forêt de sapins, herbe verte. Un ancien réglage « Alpage » bascule tout seul sur « Alpes ».
- Réglages plus compacts : 445 px de haut en face voile au lieu de 514 (lignes moins hautes, note du bas sur une ligne).
- Code remis en forme pour être lisible : une instruction par ligne (Prettier, largeur 130), un lexique des noms courts en tête du script, et les trois variables les plus utilisées renommées (`game`, `ctx`, `clock`). Le fichier passe de 670 à 3 600 lignes, sans changement de comportement.

## 30/12/2026, soir (9)

- Tempo, physique de la montée : une voile au sol prend peu d'air, elle décolle lentement, accélère en se gonflant et arrive lancée au-dessus de la tête. Plus elle monte vite, plus elle prend d'air.
- Tempo, physique de la tenue : dans un vent mou l'aile devient lente et molle, dans un vent fort elle est ferme et vive. Une rafale qui arrive la pousse en avant. De petits remous s'ajoutent au vent.
- Tempo : un frein gardé plus d'une seconde fait reculer l'aile (elle décroche). Passée loin devant, elle plonge au lieu de revenir.
- Tempo : l'aile pique un peu quand elle avance vite et cabre au frein.
- Même dessin dans les trois exercices : l'aile du Tempo est dessinée caisson par caisson, avec les mêmes couleurs, les mêmes bouches et les mêmes suspentes en cascade que dans Réflexe et Équilibre ; la main gantée est la même partout et ne passe plus devant le visage.
- Nouveau réglage « Site » : Colline (herbe sèche et lac), Plage (sable, mer, voilier), Alpage (herbe verte, sommets enneigés), Atlas (terre ocre, montagnes rousses). Le site change le décor, pas le vent.

## 30/12/2026, soir (8)

- Tempo, aile de profil redessinée : on voit le dessus de la demi-aile proche, du sommet au bout d'aile, avec caissons, bouches et suspentes (bas gainé sombre, haut fin et clair). Au sol, elle est posée par terre derrière le pilote.
- Tempo, pilote de profil redessiné : veste, sellette avec dossier et sangles, maillon, casque, visage, bottes.
- Tempo, dos voile : bras tendus en arrière tant que l'aile est au sol, ils montent avec elle.
- Tempo, décollage animé : en face voile le pilote se retourne d'abord, puis il court penché, quitte le sol et sort de l'écran. Quand on arrête, il freine à fond et l'aile s'affale derrière lui.
- Tempo, tenue : l'aile oscille moins autour de son équilibre.

## 30/12/2026, soir (7)

- Pilote redessiné : bras et jambes galbés, épaules plus larges, casque plus petit, bottes plus grosses, sangles de cuisse, poings gantés fermés sur une poignée de frein de la couleur du bouton.
- Suspentes plus réalistes : bas gainé et sombre (A rouge, B bleu nuit, C vert), haut fin et clair.
- Option « Vibration » toujours visible : sur un navigateur qui ne sait pas faire vibrer le téléphone (Firefox, iPhone), elle se décoche et dit d'ouvrir le jeu dans Chrome. Avant, elle était simplement cachée.

## 30/12/2026, soir (6)

- Suspentes plus fines et plus discrètes en montant vers l'aile.
- Mains gantées qui tiennent une poignée de frein de la couleur du bouton, à la place des ronds.
- Décor : relief lointain dans la brume, deux ailes au loin, sol moins uniforme, quelques rochers.
- Pause : bouton « Recommencer la partie ». Fin de partie : bouton « Effacer l'historique », avec confirmation.
- Vibration : en cochant l'option, le téléphone vibre et un message dit quoi vérifier si on ne sent rien.

## 30/12/2026, soir (5)

- Réglages plus compacts : environ 80 pixels de moins en hauteur sur téléphone.
- Pilote mieux proportionné dans les trois exercices : jambes plus longues et plus fines, sellette moins massive.
- Aile : plus de volume (lumière en haut à droite, ombre en bas à gauche) et bord d'attaque plus net.

## 30/12/2026, soir (4)

- Tempo : la montée dure environ deux fois plus longtemps et la charge comme le frein agissent progressivement. La fenêtre pour freiner est à peu près deux fois plus large. Sans frein, l'aile lancée dépasse toujours.
- Tempo, tenue de 10 secondes : le vent respire lentement, avec de petites variations et des rafales ou des trous qui arrivent vite et repartent doucement, au lieu de paliers brusques.
- Réflexe et Équilibre : vent de côté moins régulier (dérive lente, remous, rafales séparées par des accalmies). En Réflexe, l'aile bouge un peu en attendant et ne part pas toujours à la même vitesse.
- Vibration : impulsions plus longues (les très courtes ne se sentaient pas), une vibration d'essai quand on coche l'option et au début de la partie, et les vibrations fortes ne sont plus coupées par les petites.
- Tempo : un appui parti juste avant la question « Tu décolles ou tu arrêtes ? » ne compte plus comme réponse.
- Solidité : des réglages ou un historique abîmés ne bloquent plus le jeu ; la copie hors connexion se met à jour même sur réseau lent ; un doigt posé entre deux boutons ne fait plus lâcher le bouton.

## 30/12/2026, soir (3)

- Nouvel exercice « Tempo », vu de profil : charger pour monter l'aile, freiner quand elle arrive au-dessus, la tenir 10 secondes malgré rafales et trous de vent.
- Après chaque gonflage réussi, une décision : « Je décolle » ou « J'arrête », avec quatre défauts à repérer (suspente emmêlée, bord d'attaque fermé, vent qui a tourné, aile encore devant).
- Réglage « Essais » pour le nombre de gonflages. Résultats et conseil propres à Tempo en fin de partie.
- Historique : la dernière colonne s'appelle « Résultat ». Sur petit écran, le pourcentage du haut ne passe plus sur deux lignes.

## 30/12/2026, soir (2)

- Hors connexion : après une première visite, le jeu s'ouvre sans réseau et s'installe comme une appli (fichiers `sw.js`, `manifest.json` et trois icônes).
- Option « Aides » : sans elle, plus de messages de conseil ni de boutons surlignés après une erreur. L'historique note les parties jouées sans aide.
- Option « Vibration » (Android) : le téléphone vibre un peu quand l'aile tire, de plus en plus quand elle penche, et fort quand elle tombe.

## 30/12/2026, soir (1)

- Équilibre : on choisit un nombre de fois 10 s (1 à 60, 3 par défaut) au lieu d'une durée. Le chrono compte vers le haut et le temps s'affiche à la fin.
- Équilibre : une chute ne fait perdre que les 10 secondes en cours. Avant, le compteur repartait à zéro.
- La durée en minutes ne concerne plus que Réflexe.

## 30/12/2026, après-midi (2)

- Dos voile et face voile bien distincts : dessus de l'aile et vue vers l'étang d'un côté, dessous de l'aile avec ses bouches et ses suspentes, élévateurs croisés et colline de l'autre.
- Pilote redessiné, avec une posture différente selon la position.
- Fenêtre de réglages plus compacte, sur deux colonnes quand le téléphone est couché. Bouton « 1 minute » retiré.
- Vent plus grave et plus doux ; rafales, chute, tissu et freins adoucis aussi.
- Icône de parapente pour l'onglet et l'écran d'accueil.

## 30/12/2026, après-midi (1)

- Première mise en ligne sur [gonflage.podpacer.cc](https://gonflage.podpacer.cc).
- Réflexe et Équilibre, dos voile et face voile, durée au choix.
- Français et anglais.
- Réflexe : le pied seul, le frein seul ou les deux comptent comme justes.
- Face voile, freins croisés : pied et frein du même côté avec un seul pouce.
- Équilibre : la partie s'arrête quand l'objectif est atteint.
- Aile dessinée d'après la Bolero 8, animations et sons.
- Le jeu s'affiche même sans réseau.
