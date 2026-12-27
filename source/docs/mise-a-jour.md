# Un outil toujours à jour : la chaîne complète

**But : aucune mairie ne décide avec une règle périmée sans le savoir.**

## En huit gestes, une fois par mois

**Dans la base Grist, page « Mettre à jour les règles RH »**
1. Copier « Ce qui change dans les règles » dans une IA reliée à Légifrance.
2. Faire contrôler : « Contre-vérifier avant de signer », dans une conversation neuve.
3. Coller le tableau corrigé, « Comparer avec la base », « Enregistrer ».
4. Lire le texte officiel, puis signer.

**Pour l'outil des communes, page « Envoyer aux mairies »**

5. Fabriquer le classeur.
6. Le charger dans la page du centre, puis accepter les différences.
7. « L'outil à jour, pour les mairies ».
8. Le mettre en ligne, à la même adresse et sous le même nom.

`python3 grist/tests/test_chaine.py` déroule ces huit gestes d'un bout à l'autre.

## Qui fait quoi

| Quand | Qui | Geste | Temps fort |
|---|---|---|---|
| Chaque mois | Service juridique | Consigne « Ce qui change dans les règles », puis contre-vérification | L'IA cherche, une personne ouvre chaque lien et signe |
| Chaque mois | Une seconde personne | Relire et signer | Celle qui écrit n'est pas celle qui relit |
| Chaque mois | La personne qui tient l'outil | Charger le classeur, accepter, lire le contrôle, publier | Dix minutes si tout est vert |
| Tous les trois mois | Service juridique | Consigne « Les décisions de justice nouvelles » | |
| Dès qu'ils sont votés | Direction, secrétariat des instances | Tarifs, séances, dates limites | |
| Une fois par an | La personne qui tient l'outil | Données des communes, annonces, comptes | |

Prévoir toujours **un suppléant** : la page du centre se partage en un fichier, « Cette page à jour, pour les collègues du centre ».

## Ce qui protège, à chaque étape

| Ce qui peut arriver | Ce qui l'empêche |
|---|---|
| Une IA invente une règle | Une ligne sans source officielle est refusée. Rien n'entre sans la signature d'une fonction |
| La règle neuve arrive, l'ancienne reste | La ligne dit ce qu'elle remplace. Sinon elle attend |
| Une colonne du classeur est décalée | Le contrôle signale un changement en masse avant publication |
| Une correction casse une réponse | Les 35 situations sont recalculées pour dix communes types. Une seule abîmée, et rien n'est publié |
| Un texte de loi ne correspond plus au passage cité | Chaque passage est recherché mot pour mot. Sinon, rien n'est publié |
| Le fichier fabriqué est incomplet | Il est relu avant d'être donné |
| Des pages du centre partent en mairie | Le fichier est refusé |
| Une erreur a été publiée | « Revenir à une mise à jour précédente » : quatre sont gardées sur le poste |
| Une mairie garde un vieux fichier | Passé 45 jours, il le dit, et propose de vérifier s'il existe plus récent |
| Une mairie charge une mise à jour plus ancienne | Elle est refusée, avec les deux dates |
| Le centre et la mairie ne parlent pas de la même version | Un code de quatre signes, en bas de page, se lit au téléphone |
| Le centre arrête de mettre à jour | Chaque page concernée prévient : tarifs, calendrier, décisions, règles. Au bout de neuf mois, toutes les pages |

## Une seule adresse

Le plus sûr est de **déposer l'outil sur le site du centre, toujours à la même adresse et sous le même nom**. Les mairies la gardent en favori et ont toujours la dernière version. Le fichier sur un poste reste possible, pour travailler sans internet.

L'adresse s'écrit une fois, dans « Contrôler, puis publier ». Chaque fichier la porte.

« Vérifier s'il en existe une plus récente » ouvre cette adresse avec la version de la mairie écrite après le signe #. Cette partie d'une adresse reste dans le navigateur : le site ne la reçoit pas.

## Ce que la chaîne ne peut pas faire

- **Corriger une règle écrite dans l'outil lui-même.** Le centre passe la situation « En révision » : les mairies voient aussitôt qu'il faut appeler. La correction demande une nouvelle version de l'outil, avec la consigne « Corriger une règle dans l'outil lui-même ».
- **Remplacer la relecture d'un juriste.** Le contrôle voit une réponse cassée ou un passage absent. Il ne voit pas une règle mal comprise.
- **Mettre à jour un fichier à distance.** Un fichier sur un poste ne change pas tout seul. C'est pour cela que l'adresse unique est préférable.
