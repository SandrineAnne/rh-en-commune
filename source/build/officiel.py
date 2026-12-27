#!/usr/bin/env python3
"""Fiches officielles sur les agents publics et partenaires des ressources humaines : écrit src/donnees/officiel.json.
Usage : python3 -I build/officiel.py <dossier des fiches décompressées> <annuaire45.json> <date du relevé>
Sources : fiches « vos droits » de service-public.gouv.fr et annuaire de l'administration (DILA, Licence ouverte 2.0)."""
import glob, json, pathlib, re, sys
from xml.etree import ElementTree as ET
R = pathlib.Path(__file__).resolve().parent.parent
fiches_dir, annuaire, jour = sys.argv[1:4]
DC = '{http://purl.org/dc/elements/1.1/}'
# Fiches propres à l'État, à l'hôpital, à l'enseignement ou sans rapport avec une commune
HORS = re.compile(r"\(FPE\)|\(FPH\)|d.État|hospitali|enseignant|de l.État|militaire|Garanties|Prime d.activité|amiante|bonifié|du Pacte|magistrat|policier|Préretraite|Emplois supérieurs", re.I)
fiches = []
for f in glob.glob(fiches_dir + '/F*.xml'):
    r = ET.parse(f).getroot(); t = r.findtext(DC + 'title') or ''; fil = [x.text or '' for x in r.findall('.//FilDAriane/Niveau')]; tout = ' '.join(fil)
    if not re.search(r'onction publique|gent public|agent contractuel|onctionnaire', tout) or HORS.search(t): continue
    d = re.sub(r'\s+', ' ', r.findtext(DC + 'description') or '').strip()
    fiches.append([r.get('ID'), t.replace("'", '’'), (r.findtext(DC + 'date') or '')[-10:], (r.get('dateDerniereModificationImportante') or '')[:10], (fil[-2] if len(fil) > 1 else '').replace("'", '’'), d.replace("'", '’')])
fiches.sort(key=lambda x: x[1])

# Partenaires : type de l'annuaire -> [clé, nom court ou None, à quoi il sert pour le personnel, mots pour la recherche]
T = {
 'cnfpt': ['cnfpt', 'CNFPT, délégation Centre-Val de Loire', 'Formation des agents, formation d’intégration, préparation aux concours.', 'formation stage concours catalogue inscription apprentissage'],
 'prefecture': ['pref', 'Préfecture du Loiret', 'Contrôle des délibérations et des arrêtés sur le personnel.', 'controle legalite deliberation arrete transmission actes'],
 'sous_pref': ['pref', None, 'Contrôle des délibérations et des arrêtés sur le personnel.', 'controle legalite deliberation arrete transmission actes'],
 'tresorerie': ['sgc', None, 'Paiement des salaires, pièces demandées, retenues sur salaire.', 'tresorerie comptable paie salaire mandat saisie perception percepteur trop percu'],
 'ta': ['ta', 'Tribunal administratif d’Orléans', 'Recours d’un agent contre une décision, dans les deux mois.', 'recours proces juge contentieux requete'],
 'urssaf': ['urssaf', 'Urssaf Centre-Val de Loire', 'Cotisations des employeurs, déclaration sociale.', 'cotisations charges dsn declaration'],
 'carsat': ['carsat', 'Carsat Centre-Val de Loire', 'Retraite de base des contractuels et des agents à moins de 28 heures.', 'retraite regime general contractuel pension'],
 'cap_emploi': ['cap', 'Cap emploi du Loiret', 'Garder ou recruter une personne handicapée, adapter un poste.', 'handicap maintien amenagement rqth inaptitude'],
 'mda': ['mda', None, 'Reconnaissance de la qualité de travailleur handicapé.', 'handicap mdph rqth reconnaissance'],
 'mission_locale': ['ml', None, 'Jeunes de 16 à 25 ans : contrats, apprentissage, stages.', 'jeune apprenti apprentissage contrat aide recrutement'],
 'aract': ['aract', 'Aract Centre-Val de Loire', 'Améliorer les conditions de travail, prévenir l’usure.', 'conditions travail organisation usure risques'],
 'bav': ['vict', None, 'Aide gratuite aux victimes : écoute, plainte, procédure.', 'victime agression plainte violence menace'],
 'cidf': ['vict', 'Droits des femmes (CIDFF) du Loiret', 'Violences, harcèlement sexuel, droits des femmes : écoute et conseil.', 'femme violence harcelement sexiste victime'],
 'gendarmerie': ['fdo', None, 'Porter plainte, faire constater une agression.', 'plainte agression menace violence vol police'],
 'commissariat_police': ['fdo', None, 'Porter plainte, faire constater une agression.', 'plainte agression menace violence vol gendarmerie'],
 'france_services': ['fs', None, 'Aider un agent dans ses démarches en ligne : retraite, santé, impôts.', 'demarches internet numerique aide'],
 'epci': ['epci', None, 'Services communs, mise à disposition d’agents, voisins du territoire.', 'intercommunalite agglomeration metropole mutualisation service commun'],
 'ad': ['arch', 'Archives départementales du Loiret', 'Durée de conservation des dossiers du personnel, autorisation de détruire.', 'archives dossier conservation elimination tri'],
 'caf': ['caf', 'Caf du Loiret', 'Prestations familiales des agents.', 'enfant allocation famille supplement familial'],
 'cpam': ['cpam', 'Assurance maladie (CPAM) du Loiret', 'Arrêts et accidents des contractuels et des agents à moins de 28 heures.', 'indemnites journalieres arret maladie accident subrogation attestation salaire'],
 'france_travail': ['ft', 'France Travail', 'Offres d’emploi, contrats aidés, chômage d’un ancien agent.', 'chomage offre emploi recrutement attestation contrat aide'],
}
UN_SEUL = {'caf', 'cpam', 'france_travail'}  # même numéro partout : une seule ligne
FIN = re.compile(r'amendes|hospitalière', re.I); PERSO = re.compile(r'@(gmail|orange|wanadoo|free|yahoo|hotmail|outlook|laposte|sfr)\.', re.I)
J = lambda v: json.loads(v) if isinstance(v, str) and v else (v or [])
heure = lambda h: re.sub(r'^0', '', h[:5]).replace(':00', ' h').replace(':', ' h ') if h else ''
def horaires(l):
    s = []
    for x in l:
        a, b = x.get('nom_jour_debut', ''), x.get('nom_jour_fin', ''); p = [heure(x[f'valeur_heure_debut_{i}']) + '–' + heure(x[f'valeur_heure_fin_{i}']) for i in (1, 2) if x.get(f'valeur_heure_debut_{i}')]
        if p: s.append([a if a == b else f'{a} au {b.lower()}', ' et '.join(p)])
    return s
part, vus = [], set()
for r in json.load(open(annuaire, encoding='utf-8')):
    for x in J(r['pivot']):
        k = x.get('type_service_local')
        if k not in T or FIN.search(r['nom']) or (k in UN_SEUL and k in vus): continue
        cle, court, quoi, mots = T[k]; vus.add(k)
        nom = court or re.sub(r'^Service de gestion comptable \(SGC\) - (Antenne )?', r'Trésorerie (SGC), \1', re.sub(r'^Brigade de gendarmerie - ', 'Gendarmerie, brigade de ', re.sub(r'^Mission locale .*? - ', 'Mission locale, ', re.sub(r'^Communauté de communes - ', 'Communauté de communes ', re.sub(r"^Communauté d'agglomération - ", 'Agglomération ', re.sub(r'^France services - ', 'France services, ', re.sub(r'^Sous-préfecture - ', 'Sous-préfecture de ', r['nom'].replace(' (45)', ''))))))))
        nom = re.sub(r'^Communauté de communes (.*)$', r'\1, communauté de communes', nom); nom = re.sub(r'brigade de (?=[AÂEÉIOUY])', "brigade d’", nom)
        nom = nom.replace('Antenne ', 'antenne de ').replace("'", '’').replace('brigade de Le ', 'brigade du ').replace('brigade de La ', 'brigade de La ').replace('Métropole - Orléans', 'Orléans Métropole').replace('Bureau d’aide aux victimes du tribunal judiciaire ', 'Aide aux victimes, tribunal ')
        tel = [[re.sub(r'^\+33(\d)', r'0\1', t['valeur'].strip()), re.sub(r'\s*(Service gratuit|serveur vocal|Permanence).*', '', t.get('description') or '').strip(' .')] for t in J(r['telephone'])]
        tel = [[re.sub(r'(\d\d)(?=\d)', r'\1 ', a) if re.fullmatch(r'0\d{9}', a) else a, b] for a, b in tel if not a.startswith('+33')][:1 if k in UN_SEUL | {'urssaf', 'ddets'} else 2]
        mail = next((m for m in (r['adresse_courriel'] or '').split(';') if m and not PERSO.search(m)), '')
        ad = J(r['adresse']); a = next((y for y in ad if y.get('type_adresse') == 'Adresse'), ad[0] if ad else {}); adr = ' '.join(v for v in (a.get('numero_voie'), a.get('code_postal'), a.get('nom_commune')) if v)
        site = J(r['site_internet']); z = x.get('code_insee_commune') or []
        part.append({'k': cle, 't': k, 'n': nom, 'q': quoi, 'm': mots, 'tel': tel, 'mail': mail, 'ad': '' if k in UN_SEUL else adr, 'h': horaires(J(r['plage_ouverture'])) if k not in UN_SEUL else [], 'u': r['url_service_public'], 'maj': '-'.join(reversed(r['date_modification'][:10].split('/'))), 'z': z if len(z) > 1 or k == 'commissariat_police' else [], 'c': r['code_insee_commune']})
# Caisse des Dépôts : absente de l'annuaire, relevée sur ses propres sites (docs/sources.md)
part += [{'k': 'cdc', 't': 'cdc', 'n': 'Caisse des Dépôts, aide aux employeurs publics', 'q': 'Espace PEP’s : CNRACL, Ircantec, retraite additionnelle, handicap (FIPHFP). Accès perdu, dossier bloqué.', 'm': 'cnracl ircantec rafp fiphfp pep peps retraite handicap pension mot de passe', 'tel': [['09 70 80 93 29', '']], 'mail': '', 'ad': '', 'h': [], 'u': 'https://www.rafp.fr/actualites/reouverture-peps-quil-faut-savoir', 'maj': jour, 'z': [], 'c': ''},
         {'k': 'fnp', 't': 'cdc', 'n': 'Fonds national de prévention de la CNRACL', 'q': 'Conseil et aide financière pour une démarche de prévention.', 'm': 'prevention cnracl document unique risques subvention accident', 'tel': [['05 56 11 37 65', '']], 'mail': 'demarche-prevention@caissedesdepots.fr', 'ad': '', 'h': [], 'u': 'https://www.cnracl.retraites.fr/employeur/prevention-risques-professionnels/vous-accompagner', 'maj': jour, 'z': [], 'c': ''}]
part.sort(key=lambda p: (p['k'], p['n'], p['mail'] == '', p['h'] == []))
part = [p for i, p in enumerate(part) if not any(q['n'] == p['n'] and q['tel'] == p['tel'] for q in part[:i])]
(R / 'src/donnees/officiel.json').write_text(json.dumps({'releve': jour, 'fiches': fiches, 'partenaires': part}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(len(fiches), 'fiches,', len(part), 'partenaires')
