# Versions

## Mettre à jour sans crainte, 31 décembre 2026
En bas de l'outil, un lien mène à une page qui explique, pas à pas, comment prendre la version la plus récente. Rien ne part tout seul : il faut cliquer. Aucune règle ne change.

## Relecture d'expert, 31 décembre 2026
Chaque règle a été relue comme le ferait un responsable des ressources humaines d'une collectivité, texte officiel en main.

**Corrigé**
- **Rupture conventionnelle.** Depuis 2026, l'agent rembourse l'indemnité s'il redevient agent territorial dans les six ans, **dans n'importe quelle collectivité**. L'outil disait « s'il est repris par la commune ».
- **Embauche.** Il manquait une formalité, obligatoire depuis le 8 août 2026 : l'attestation sur l'honneur, « pas d'indemnité de rupture conventionnelle depuis six ans ».
- **Changer les heures d'un contractuel.** L'outil parlait de sa « caisse de retraite de fonctionnaire » : un contractuel n'y est pas. Et toute modification des heures se propose par lettre, avec un mois pour répondre. Le silence vaut refus.
- **Refuser une titularisation.** L'avis de la commission paritaire est obligatoire. Pour prolonger le stage, il ne l'est pas. En fin de stage, le refus n'a pas à être motivé ; l'outil disait le contraire.
- **Accident.** Une enquête ne donne trois mois de plus que pour un accident de trajet.
- **Congés payés au départ.** La limite de quatre semaines vaut pour tous, sauf après un congé parental ou familial.
- **Démission d'un contractuel** : c'est l'ancienneté qui se compte jusqu'à l'envoi de la lettre, pas le préavis.
- **Pause pour suivre son conjoint** : après trois ans, le retour n'est plus garanti.

**Nouveau**
- **« Un enfant arrive »** : troisième enfant, jumeaux, trois bébés. Les dates se calculent.
- Douze règles marquées « à confirmer » ont maintenant leur texte officiel : refus de temps partiel (entretien obligatoire), contrat envoyé à la préfecture, rupture d'un CDI…

**Vérifié**
- Les articles cités par l'outil ont été comparés à la base officielle des lois (LEGI, au 30 décembre 2026) : tous sont en vigueur au 1er janvier 2027, et chaque texte recopié est identique.
- La loi de finances 2027, publiée le 31 décembre, ne change aucune règle de l'outil.

## Précautions et feuille d'accident, 31 décembre 2026
- En bas de l'outil : aucun nom d'agent, aucun motif d'arrêt de travail, l'avis du DPO et du RSSI avant de l'installer, une personne qui décide. Et les mentions légales. Demandé par un utilisateur.
- **« Un agent s'est blessé au travail », agent du régime général** : il manquait une obligation. L'employeur remet à l'agent sa feuille d'accident (code de la sécurité sociale, L. 441-5).

## Robot de nuit, 28 décembre 2026
- **Le ministère change son fichier ? Le robot le voit et nomme la colonne.** Avant, il s'arrêtait sur un message technique, et une colonne vidée passait inaperçue.
- **Un signalement s'ouvre** quand la nuit s'est mal passée, et se ferme tout seul. Avant, il fallait ouvrir l'onglet « Actions ».
- **Quatre créneaux au lieu d'un.** GitHub avait sauté la nuit du 27 au 28 décembre. Le premier passage qui réussit suffit.
- Essayé en renommant, puis en vidant les colonnes du fichier : `tests/test_releve_offres.py`.

## Un mot pour l’atelier, 27 décembre 2026
- En bas de l’outil, un timbre ouvre une carte postale : un défaut, une idée, sans compte. Rien de ce qui est saisi ne part avec.

## Robot de nuit, 27 décembre 2026
- **Les offres d'emploi changent d'année toutes seules.** En janvier, le robot prend le fichier de 2027 et garde les mois de 2026 : on voit toujours les douze derniers mois. Avant, il fallait changer l'année à la main.
- Si le ministère retire le fichier de 2026, ce qui est déjà en ligne en tient lieu.
- Essayé avec de faux fichiers, de novembre 2026 à février 2028 : `tests/test_releve_offres.py`. Le vrai fichier de 2027 n'existe pas encore.

## Base Grist 0.10.0, 26 décembre 2026, dans la nuit
**Personne n'a besoin de comprendre la base pour faire son travail.** L'outil des mairies ne change pas.
- **Plus aucun tableau dans le menu.** Dix écrans nouveaux : on lit, on cherche, on ajoute, on corrige, on retire, on annule. Les tableaux restent dans « Données source ».
- **Une image par table, qui se clique** : la vie d'un agent, la ligne du temps, l'année des séances, les questions mois par mois.
- **Un menu en trois verbes** : répondre aux mairies, les informer, entretenir la base. Tout est ouvert à l'arrivée.
- **Les écrans se mettent à jour en un clic**, page « Entretenir la base ». Jamais tout seuls. L'adresse se change, pour une copie sur GitHub ou GitLab.
- **Les exemples s'effacent d'un coup**, avant l'usage réel.
- **Une colonne ajoutée par le centre** apparaît toute seule dans la fiche de son écran.
- **Un verrou de plus** : seule la personne qui tient la base supprime une fonction.
- **Une seule charte** pour les dix-huit pages, dans `grist/charte.css`, contrôlée par `grist/tests/test_charte.py`.
- **Toute la base se vérifie en une commande** : `build/verifier_base.py`.
- **Corrigé** : une règle livrée sans lien ne pouvait plus être modifiée. La touche Échap pouvait perdre un texte commencé.

## Base Grist, 26 décembre 2026, dans la nuit
**Un seul compte partout, et des liens qui tiennent.** L'outil des mairies ne change pas.
- **« En cours » = « à répondre » + « en attente de la commune ».** L'atelier, son onglet et le suivi donnent les mêmes nombres, avec les mêmes mots.
- **« Remplace » est un vrai lien** vers l'ancienne règle ou l'ancienne décision. Avant, c'était un titre recopié. « Les deux restent valables » remplace le mot « Aucune ».
- **Trois liens nouveaux** : une fonction et son service, un service et les communes adhérentes, une offre d'emploi et sa commune.
- **Une fonction qui disparaît se coche « Ne sert plus ».** Ses signatures restent.
- **Une ligne ajoutée à la main** reçoit son état et sa date.
- **Six contrôles de plus**, trente-deux en tout. Dix-huit essais de casse dans un vrai Grist : `grist/tests/essai_vrai_grist.py`.
- **Chaque page dit son rôle**, sans défiler, même sur un écran bas.
- **La base s'installe ailleurs** : un fichier propre et quatre gestes, à l'adresse `base/`.

## Base Grist, 26 décembre 2026 au soir
**Les communes voisines qui cherchent le même poste se voient sur une carte.** L'outil des mairies ne change pas.
- **« Offres d'emploi »**, une page nouvelle : même type de poste, à temps non complet, à moins de 10, 15, 20 ou 30 km, départements limitrophes compris.
- **Une commune, ses voisines** : un clic donne la liste, la distance et la date de l'annonce.
- **Toutes les offres** sur la carte et dans un tableau : chercher, trier, télécharger.
- **La carte est claire**, plus lisible et bonne à imprimer.

## 0.9.0, 26 décembre 2026
**Dans l'atelier, la réponse sort pendant la frappe. Et une question difficile a son prompt d'expert.**
- **Une barre, deux mots, la fiche.** Avec ou sans accent, avec une faute, avec le nom de la commune. Les cas d'abord, puis les étapes et leurs textes de loi.
- **Autour de la fiche** : les modèles à remplir, les fiches officielles, les décisions de justice, les pages du centre, les réponses déjà données.
- **Corrigé** : quand rien n'était trouvé, l'ancienne réponse restait affichée.
- **« Questions complexes »**, une page nouvelle : six prompts d'expert, remplis avec la question, la fiche, ses textes et ses décisions. Ils se collent dans une IA reliée à Légifrance et à JusticeLibre. Le même prompt se copie depuis une fiche ou une question à traiter.
- **Les prompts sont dans un tableau de la base.** Le centre les réécrit sans toucher au code. Les règles communes n'y sont écrites qu'une fois.
- **« Envoyer aux mairies » et « Entretenir la base »** sortent de l'atelier et deviennent deux pages du menu.
- **Corrigé** : dans « Relire et signer », le bouton du texte officiel ne faisait rien, car Grist interdit les nouveaux onglets. Il copie maintenant l'adresse, et le dit.
- **Une obligation ajoutée, dans l'outil des mairies aussi** : l'entretien avant de ne pas renouveler un contrat, quand les contrats font trois ans ou plus ou peuvent devenir un CDI (code général de la fonction publique, art. R. 332-29). Trouvée en essayant le premier prompt.

## 0.8.0, 26 décembre 2026
**Deux pages au lieu d'une, une réponse propre à chaque commune, et une mise à jour blindée.**
- **L'outil des mairies ne contient plus rien du centre.** Le centre a sa propre page, faite du même code. Ce qui se préparait sur les autres communes n'est plus lisible en mairie.
- **La réponse se prépare dans l'atelier.** Depuis une question, la règle s'ouvre pour cette commune, avec sa taille et ses conventions. Un clic met l'essentiel et les textes dans la réponse.
- **La relance** : une question qui attend la commune remonte au bout de cinq jours ouvrés, avec le message prêt.
- **Une ancienne réponse prévient** quand une règle a changé depuis, ou va changer.
- **Le délai de réponse de l'équipe** s'affiche à l'accueil. Jamais par personne.
- **Un contrôle avant publication**, en huit points. Une réponse cassée ou un texte qui ne correspond plus, et rien n'est publié.
- **Une seule adresse pour les mairies**, écrite dans chaque fichier. Un clic dit s'il existe plus récent.
- **Un code de version** à lire au téléphone, **un retour** aux quatre mises à jour précédentes, **le refus** d'une mise à jour plus ancienne.
- **Chaque page prévient** quand sa source a vieilli : règles, calendrier, tarifs, décisions, comptes.
- **Le suivi des demandes a sa page**, en haut du menu : un fil par question, trois colonnes, une fiche où l'on répond, relance ou confie, chaque geste annulable.
- **Le menu de la base** passe de 20 à 16 lignes. Les pages visuelles viennent en premier, les tableaux sont rangés en deux tiroirs.
- Retiré : « Les dates » et cinq cartes d'adhésion, déjà dans la base. Le tableau des offres par commune, remplacé par la carte des postes.

## 0.7.0, 26 décembre 2026
**Les postes à partager, et l'histoire en une minute.**
- **La carte des besoins publiés** : dix familles de métiers, les annonces de 2026 des communes du Loiret et des sept départements limitrophes, jusqu'à 20 km. La même page existe pour la Drôme et ses cinq départements voisins.
- **Le poste à plusieurs** : réunir jusqu'à quatre communes, régler les heures, voir la semaine se remplir et ce que le total change pour l'agent. Repris de « À plusieurs, un vrai emploi ».
- **Quatre formes de contrat** comparées, avec leur texte de loi, et un projet d'accord en Word.
- **L'histoire en une minute**, dans la Drôme et dans le Loiret : une question part d'une mairie, la réponse arrive dans toutes les autres.
- **L'atelier redessiné** : les questions urgentes à l'accueil, une vraie page de travail pour répondre, un aperçu de ce que liront les mairies, l'envoi en quatre étapes. Ctrl + Entrée enregistre une réponse.
- **La carte des services**, au-dessus des communes : cocher une adhésion allume la lumière.
- **Le neuf remplace l'ancien.** Une ligne préparée par une IA dit ce qu'elle remplace. La page le vérifie, et une seule signature fait entrer la nouvelle et sortir l'ancienne. Une douzième consigne sert à corriger une règle écrite dans l'outil lui-même.
- Changé : l'onglet « Les recrutements » devient « Les postes à partager ». Le tableau des annonces reste, par un lien en bas de la page.

## 0.6.1, 26 décembre 2026
- L'outil s'ouvre en ligne. Côté centre, un lien mène à la base partagée, l'atelier.
- La page demande aux moteurs de recherche de ne pas la référencer : c'est un essai.
- Un emoji devant chaque page de l'atelier, pour s'y retrouver d'un coup d'œil.
- L'atelier a été ouvert dans le vrai Grist, sans compte : toutes ses pages s'affichent, et rien ne peut y être modifié.

## 0.6.0, 25 décembre 2026
**L'outil des mairies, plus accueillant et arrangé à sa façon.**
- **Le village de la commune**, dessiné sur la page d'accueil. Le paysage suit le territoire, la saison et l'heure. Il se retire d'une case.
- **Personnaliser** : prénom et fonction, quatre ambiances de couleurs, blocs de l'accueil à garder ou non. Remplace « Affichage » et « Dire un prénom ».
- **Sous la main** : situations épinglées, dernières ouvertes, numéros de la mairie. Les situations délicates ne s'y affichent jamais d'elles-mêmes.
- **Les messages au centre sont signés** quand la fonction est indiquée.
- **Une situation se lit en deux temps**, « Maintenant » puis « Plus tard », avec un sommaire et les gestes utiles sur le côté.
- **Un dossier suivi** montre son avancement.
- Sur téléphone, la recherche arrive plus haut. La touche « / » y mène.
- Dans la version envoyée aux mairies, le côté centre de gestion passe en bas de page.
- Corrigé : les titres du tableau « Frais de personnel » n'étaient pas au-dessus de leurs colonnes. « 2000 à 4 999 agents » s'écrit « 2 000 à 4 999 agents ».

## 0.5.0, 25 décembre 2026
**La jurisprudence, et les consignes pour tenir l'outil à jour avec une IA.**
- **52 décisions de justice**, rattachées aux situations. Chacune est lue dans deux bases, et son passage recopié mot à mot. Sept décisions ont été écartées.
- **Onze consignes** prêtes à copier, dates et listes déjà remplies. La réponse se colle dans l'outil, qui refuse une ligne sans source et attend une signature.
- **Deux nouveautés trouvées par la consigne de veille** : ce que le contrat de prévoyance doit garantir, et le cumul d'un emploi et d'une retraite au 1er janvier 2027.
- **Une règle retirée est signée**, elle aussi. Une ligne effacée par erreur du classeur est gardée et signalée. Une ancienne mise à jour ne cache plus les nouveautés d'une nouvelle version.
- **Dans l'atelier** : page « Mettre à jour avec une IA », décisions, consignes, journal des consignes, 23 contrôles, 20 verrous.

## 0.4.0, 25 décembre 2026
**La base Grist du centre de gestion, « L'atelier ».** Pour noter les questions des communes à plusieurs, voir ce qui revient, écrire une précision, la faire relire et fabriquer la mise à jour des mairies.
- Une page d'accueil qui fait tout : une commune appelle, répondre, préciser les fiches, envoyer aux mairies, entretenir.
- Vingt contrôles automatiques, quatorze gestes d'entretien datés, un journal des envois, des réglages, une visite guidée.
- Quinze verrous : seule la personne qui tient la base change sa structure et ce qui la relie à l'outil des mairies.
- L'outil des mairies lit le classeur fabriqué par la base, et aussi l'export Excel ordinaire de Grist. Les feuilles et les colonnes se reconnaissent à leurs titres, même déplacées.

## 0.3.0, 25 décembre 2026
Regroupe la 0.2.0, qui n'a pas été livrée seule.
- **Accueil refait** sur le modèle de l'Assistant d'appel : un seul champ, on écrit ou on parle, l'outil pardonne les fautes, la réponse et la bonne personne s'affichent côte à côte.
- **35 situations** au lieu de 28 : congés, absences pour la famille, heures en plus, second emploi, formation, agent qui va mal, décès d'un agent.
- **Expliquer et transmettre** : un texte pour le maire, un pour l'agent, un pour le conseil.
- **Suivi d'un dossier** sur le poste, page « Nouveau dans le poste », page « Ce qui change ».
- **175 fiches de service-public.gouv.fr et 106 partenaires** joignables.
- **Mises à jour** : état de chaque source, veille sur l'archive officielle, classeur du centre, aperçu des différences, version à diffuser.
- **Données internes** : tableau des agents, portefeuille du centre, contacts, fiches Word. Lues sur le poste, jamais gardées.
- Affichage : clair, sombre, contraste fort, trois tailles de texte, mouvements réduits.

## 0.1.0, 25 décembre 2026
Premier prototype. 28 situations, deux points de vue, 325 communes, 17 services du centre de gestion, 694 modèles indexés, neuf sujets de relance, carte à dix questions, page des recrutements.
