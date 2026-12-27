# Sources

Relevées le 25 décembre 2026.

| Quoi | Producteur | Où |
|---|---|---|
| Articles de codes, de lois et de décrets cités, version en vigueur | Légifrance (DILA) | lien dans chaque règle ; texte entier dans `src/donnees/textes.json` |
| Décisions de justice, lues dans les deux bases | Conseil d'État, cours administratives d'appel, tribunaux | https://www.legifrance.gouv.fr et https://justicelibre.org ; passages dans `src/donnees/jurisprudence.json` |
| Services, tarifs 2027 (délibérations du 26 novembre 2026), calendriers 2027, intitulés et adresses des modèles, annuaire des collectivités | Centre de gestion du Loiret | https://www.cdg45.fr |
| Communes, population, contours | Insee, IGN | https://geo.api.gouv.fr |
| Tranche d'effectif des employeurs (année 2024) | Insee, répertoire Sirene | https://recherche-entreprises.api.gouv.fr |
| Téléphone, courriel, horaires des mairies ; France services | DILA, annuaire de l'administration | https://api-lannuaire.service-public.fr et https://www.data.gouv.fr |
| Frais de personnel, dépenses et recettes de fonctionnement, 2018 à 2025 | OFGL | https://data.ofgl.fr |
| Détail des comptes de personnel, 2021 et 2025 | DGFiP, balances comptables des communes | https://data.economie.gouv.fr |
| Écoles publiques | Éducation nationale | https://data.education.gouv.fr |
| Offres d'emploi publiées en 2026, jusqu'au 20 novembre | DGAFP, Choisir le service public | https://www.data.gouv.fr |
| Relief et rivières du Loiret et de la Drôme | IGN, altimétrie et BD TOPO | https://geoservices.ign.fr |
| Secrétariat partagé du Diois (14 h et 18 h) et du Val de Drôme (11 personnes, 19 communes) | Annonces des deux communautés de communes, juillet 2026, retirées depuis | https://choisirleservicepublic.gouv.fr, références O026260727000490 et O026260728001967 |
| Seuil de 28 heures pour la retraite des fonctionnaires | Direction générale des collectivités locales | https://www.collectivites-locales.gouv.fr |

## Écarts relevés entre deux sources publiques

- **Séance du comité social du 11 février 2027** : dans le calendrier en PDF du centre, absente de la page « Agenda » de son site. L'outil suit le PDF.
- **Séance du 23 septembre 2027** : le PDF écrit « 11/08/2026 » pour la date limite ; l'agenda du site dit 2027. L'outil retient le 11 août 2027.
- **Orléans Métropole** : non affiliée d'après une page du centre, affiliée d'après son annuaire. L'outil retient « non affiliée ».
- **Intville-la-Guétard et Morville-en-Beauce** : « non affiliées » dans l'annuaire alors que leur taille rend l'affiliation obligatoire. L'outil pose la question.
- **Boigny-sur-Bionne** : numéro Siret erroné dans l'annuaire, rattachement fait par le nom.
- **20 communes** ont 50 agents ou plus d'après Sirene et dépendent du comité social du centre d'après l'annuaire. Sirene compte plus large que le calcul légal : l'outil pose la question.

## Comment les annonces sont comptées

- Une annonce compte si elle vient d'une commune ou de son centre d'action sociale, et si son lieu se retrouve.
- Les promotions internes, l'apprentissage et les stages sont écartés : 6 promotions internes dans la Drôme.
- On compte des communes, pas des annonces : une commune qui republie compte une fois.
- Des annonces proches ne prouvent pas qu'un partage marcherait. Elles disent à qui téléphoner.

## Mettre à jour

Les fichiers publics se téléchargent à la main, puis `build/donnees.py`, `build/documents.py` et `build/textes.py` refont les données. Aucun script de téléchargement n'est fourni. Les règles, elles, se mettent à jour sans informatique, avec les consignes de la page « Mises à jour ».
