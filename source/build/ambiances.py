"""Les ambiances : quatre jeux de couleurs, en clair et en sombre. Écrit les règles CSS et vérifie les contrastes (4,5 au moins pour le texte)."""
CLAIR = {'fond': '#ffffff', 'feuille': '#ffffff'}; SOMBRE = {'fond': '#161a27', 'feuille': '#1d2231'}
A = {
 'foret': ({'fonce': '#1d5b43', 'fonce-2': '#123b2b', 'pale': '#e2f1e8', 'voile': '#f4f9f6', 'trait': '#d6e3db', 'bord': '#6d8478', 'turq-t': '#4b5f12', 't0': '#c4e0d1', 't1': '#92c3aa', 't2': '#559b79', 't3': '#317857', 't4': '#144a33', 'terre': '#d2e7da'},
           {'fonce': '#9edcbd', 'fonce-2': '#c8f0dc', 'sur': '#0d2a1d', 'pale': '#234838', 'voile': '#1f2a2c', 'trait': '#3a4b4b', 'turq-t': '#d3e38f', 't0': '#28503f', 't1': '#3d7a5f', 't2': '#5fa786', 't3': '#8dcfb0', 't4': '#ccf0df', 'terre': '#29503f'}),
 'bruyere': ({'fonce': '#74306e', 'fonce-2': '#4c1c48', 'pale': '#f6e7f4', 'voile': '#fbf6fa', 'trait': '#ead9e7', 'bord': '#8e7089', 'turq-t': '#8a2f55', 't0': '#ecd0e8', 't1': '#d3a0cd', 't2': '#ad6aa6', 't3': '#8a4583', 't4': '#56204f', 'terre': '#ecd8e9'},
             {'fonce': '#efb6e8', 'fonce-2': '#f9daf5', 'sur': '#3a1436', 'pale': '#4d2c49', 'voile': '#2a2233', 'trait': '#4d3f57', 'turq-t': '#ffb3cc', 't0': '#57304f', 't1': '#824a7a', 't2': '#b173a8', 't3': '#dba2d3', 't4': '#f9dcf5', 'terre': '#57334f'}),
 'safran': ({'fonce': '#8a3d10', 'fonce-2': '#5c2708', 'pale': '#fdeadb', 'voile': '#fdf7f1', 'trait': '#eddccd', 'bord': '#94755d', 'turq-t': '#6d4e00', 't0': '#f7d9bf', 't1': '#e8b083', 't2': '#c97d44', 't3': '#a25820', 't4': '#643008', 'terre': '#f3dccb'},
            {'fonce': '#ffc28d', 'fonce-2': '#ffdfc2', 'sur': '#3d1a05', 'pale': '#513319', 'voile': '#2b2527', 'trait': '#51443f', 'turq-t': '#ffd98a', 't0': '#5e3a1e', 't1': '#8d5a30', 't2': '#c08450', 't3': '#e9b182', 't4': '#ffe1c7', 'terre': '#5e3d24'}),
}
def lum(h): return sum(k * ((v / 12.92) if v <= .03928 else ((v + .055) / 1.055) ** 2.4) for k, v in zip((.2126, .7152, .0722), (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))))
def contraste(a, b): x, y = sorted((lum(a), lum(b)), reverse=True); return (x + .05) / (y + .05)
def controler():
    pb = []
    for nom, (c, s) in A.items():
        for mode, j, base, sur, encre, second in (('clair', c, CLAIR, '#ffffff', '#1f2540', '#515a76'), ('sombre', s, SOMBRE, s['sur'], '#eef1f8', '#b4bdd3')):
            for quoi, a, b, m in (('lien sur fond', j['fonce'], base['fond'], 4.5), ('lien sur feuille', j['fonce'], base['feuille'], 4.5), ('lien sur pâle', j['fonce'], j['pale'], 4.5), ('bouton', sur, j['fonce'], 4.5), ('bouton survolé', sur, j['fonce-2'], 4.5), ('sous-titre', j['turq-t'], base['fond'], 4.5), ('texte sur pâle', encre, j['pale'], 7), ('second sur voile', second, j['voile'], 4.5), ('second sur fond', second, base['fond'], 4.5)):
                if contraste(a, b) < m: pb.append(f'{nom}, {mode}, {quoi} : {contraste(a, b):.2f}')
            if mode == 'clair' and contraste(j['bord'], '#ffffff') < 3: pb.append(f'{nom}, bord des champs')
    return pb
def css():
    barre = {'foret': '#123b2b', 'bruyere': '#4c1c48', 'safran': '#5c2708'}; r = lambda j: ' '.join(f'--{k}: {v};' for k, v in j.items()); L = []
    for nom, (c, s) in A.items():
        L += [f':root[data-ambiance={nom}] {{ --barre: {barre[nom]}; {r(c)} }}', f'@media (prefers-color-scheme: dark) {{ :root[data-ambiance={nom}]:not([data-theme=light]) {{ {r(s)} }} }}', f':root[data-ambiance={nom}][data-theme=dark] {{ {r(s)} }}']
    return '\n'.join(L)
if __name__ == '__main__': print('\n'.join(controler()) or 'Contrastes : tout est bon.')
