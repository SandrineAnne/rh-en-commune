# SPEC, RH en commune (0.10.0)

**En cinq lignes.** Une secrétaire de mairie seule face à une question de personnel perd du temps à chercher la règle, la date et le bon interlocuteur. Un conseiller de centre de gestion répond aux mêmes questions en ouvrant plusieurs outils. RH en commune donne une page à chacun, faites du même code et des mêmes données. C'est un prototype pour le Loiret, en un fichier HTML, sans serveur et sans donnée de personne. Il montre une idée ; il n'est pas en service.

**Utilisateurs.** Secrétaires généraux de mairie, maires, conseillers statutaires et chargés de relation d'un centre de gestion. **Navigateurs.** Chrome, Edge, Firefox, Safari de moins de deux ans.

## Règles de gestion

| N° | Règle | Contrôle |
|---|---|---|
| RG-01 | Une étape présentée comme obligatoire cite un texte et le passage recopié mot à mot, avec sa date de vigueur et son lien. | `build/textes.py`, `test_situations.js` |
| RG-02 | Une lecture incertaine porte « À confirmer avec le centre de gestion ». Un usage porte « Conseil pratique ». | `test_situations.js` |
| RG-03 | Les étapes sont rangées par date. Une étape sans date reste après celle qui la précède. | `test_situations.js` |
| RG-04 | Une date limite dépassée s'affiche comme telle ; la séance suivante est proposée. | `test_situations.js` |
| RG-05 | Une valeur absente s'affiche « non publié » ou par un tiret. Elle n'est jamais estimée. | `parcours_ecran.py` |
| RG-06 | L'annuaire du centre dit ce qui est « indiqué », jamais ce que la commune a ou n'a pas. | relecture |
| RG-07 | Un point à aborder est un constat suivi d'une question. Pas de note, pas de classement de communes. | relecture |
| RG-08 | Aucun nom d'agent, aucune information médicale n'est demandé. Les courriers laissent des zones à compléter. | relecture |
| RG-09 | Aucun appel réseau : la page l'interdit elle-même (`connect-src 'none'`). | `parcours_ecran.py` |
| RG-10 | Un export pour tableur ne peut pas contenir de formule. | `test_recherche.js` |
| RG-11 | Neuf mois après le relevé des données, un avertissement s'affiche sur toutes les pages. | `parcours_ecran.py` |
| RG-12 | Le coût d'un service est calculé avec les tarifs 2027 et les rémunérations de 2025, et dit sur quoi il repose. | `test_situations.js` |
| RG-13 | Une décision de justice n'entre que si son passage se lit mot à mot dans deux bases, avec le même numéro et la même date. Aucune pour un agent qui va mal. | `build/jurisprudence.py`, `test_jurisprudence.js` |
| RG-14 | Une ligne préparée par une IA n'est appliquée que si une personne l'a signée et datée. Une ligne sans source officielle est refusée. | `test_donnees.js`, `test_jurisprudence.js`, `grist/tests/test_veille.py` |
| RG-15 | Une règle ne disparaît que si son retrait est signé. | `test_donnees.js` |
| RG-16 | Les situations délicates ne s'affichent pas d'elles-mêmes à l'accueil. Deux ne se suivent ni ne se notent : un agent qui va mal, un agent menacé. | `parcours_ecran.py` |
| RG-17 | Ce que l'utilisateur arrange reste dans son navigateur, s'efface d'un clic, et n'est jamais interprété comme du code. | `parcours_ecran.py` |
| RG-18 | Le texte garde un contraste de 4,5 au moins dans les quatre ambiances, en clair et en sombre. | `build/ambiances.py`, à chaque assemblage |
| RG-19 | Une ligne nouvelle sur un sujet déjà traité attend tant que « Remplace » ne dit pas quelle ligne sort, ou « Aucune ». | `test_jurisprudence.js`, `grist/tests/test_veille.py` |
| RG-20 | La carte des postes montre des annonces, jamais des personnes. Les voisines sont rangées par date et par distance, jamais notées. Une promotion interne n'est pas un besoin. | `test_postes.js`, `build/postes_donnees.py` |
| RG-21 | Des heures que l'annonce ne dit pas sont annoncées comme un exemple. | `parcours_postes.py` |
| RG-22 | Au-dessus de 40 h 15 par semaine, ni semaine ni contrat ne sont proposés. | `test_postes.js`, `parcours_postes.py` |
| RG-23 | Chaque passage de loi du partage est contrôlé mot à mot à l'assemblage. | `build/postes.py`, `test_postes.js` |
| RG-24 | L'outil des mairies ne contient ni le code du centre, ni ce qu'il prépare sur les communes. | `build/assembler.py`, `parcours_ecran.py` |
| RG-25 | Rien n'est publié si une réponse est cassée, si un passage de loi ne se retrouve plus, ou si le fichier fabriqué est incomplet. | `test_garde.js`, `parcours_ecran.py` |
| RG-26 | Une mise à jour plus ancienne que celle en place est refusée. | `parcours_ecran.py` |
| RG-27 | Une source qui a vieilli est signalée sur la page qui s'en sert. | `parcours_ecran.py` |
| RG-28 | Le même contenu donne le même code de version, partout. | `test_garde.js`, `parcours_ecran.py` |
| RG-29 | Une question qui attend la commune a toujours une date de relance. | `grist/tests/test_atelier.py` |
| RG-30 | Un délai se montre pour l'équipe, jamais pour une personne. | relecture |
| RG-31 | Un geste fait depuis le suivi relit la question d'abord : si elle a changé ailleurs, rien n'est écrit. Il s'annule d'un clic. | grist/tests/test_suivi.py |
| RG-32 | Dans l'atelier, la fiche s'affiche pendant la frappe. Rien trouvé : c'est écrit, et l'ancienne réponse ne reste jamais. | grist/tests/test_atelier.py |
| RG-33 | Une fiche de la base vient des situations de l'outil, sans date ni commune calculée. Un seul texte à tenir. | grist/tests/test_fiches.js |
| RG-34 | Un prompt d'expert ne porte ni nom d'agent, ni nom de commune. La page le copie, elle n'appelle aucune IA. | grist/tests/test_complexe.py |
| RG-35 | Deux communes sont reliées si elles ont publié le même type de poste à temps non complet, à moins de la distance choisie. « Autres métiers » n'est jamais rapproché. Aucune commune n'est classée. | grist/tests/test_offres.py |
| RG-36 | Une question en cours est à répondre ou en attente de la commune, jamais autre chose. L'atelier, son onglet et le suivi donnent les mêmes nombres. | grist/tests/test_atelier.py, grist/tests/test_suivi.py |
| RG-37 | Deux tables se relient par un vrai lien, jamais par un texte recopié. Chaque lien a son contrôle automatique. | build/verifier_liens.py, grist/tests/essai_vrai_grist.py |
| RG-38 | Le fichier à installer ne part ni avec un historique, ni avec une adresse, ni avec un lien cassé. | build/preparer_modele.py |
| RG-39 | Aucune page du menu ne montre un tableau brut. Chaque table a un écran où l'on ajoute, corrige, retire et annule. | build/verifier_base.py, grist/tests/test_ecrans.py |
| RG-40 | Un écran ne perd jamais un texte commencé, ne supprime rien en un seul clic, et explique chaque refus de Grist. | grist/tests/test_ecrans.py, grist/tests/essai_ecrans_reel.py |
| RG-41 | Les écrans ne se mettent jamais à jour tout seuls. Un écran modifié par le centre n'est jamais remplacé sans être coché. Aucune donnée n'est touchée. | grist/tests/test_entretenir.py |
| RG-42 | Les pages de la base ont la même charte, en clair et en sombre, et chaque texte est lisible (contraste de 4,5 au moins). | grist/tests/test_charte.py |

## Hors périmètre

Paie, carrière, calcul de retraite, dossiers d'agents, comptes d'accès, dépôt de dossiers. Données d'un autre département, sauf les annonces d'emploi.
