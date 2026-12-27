# Le code des trois outils

Rien à installer pour s'en servir : tout est en ligne, par les liens de [la page d'accueil](../README.md). Ce dossier sert à **reprendre** les outils, à les corriger, ou à les refaire pour un autre département.

| Dossier | Contenu |
|---|---|
| `src/` | l'outil des mairies et la page du centre : règles, situations, écrans, données publiques |
| `grist/` | les dix-huit écrans de la base, leur charte et leurs essais ([mode d'emploi](grist/README.md)) |
| `build/` | l'assemblage et les contrôles |
| `tests/` | les essais des règles, de la recherche et des écrans |
| `SPEC.md` | les règles suivies, et le contrôle de chacune |

```bash
python3 build/assembler.py      # refait l'outil des mairies et la page du centre, dans dist/
python3 grist/assembler.py      # refait les dix-huit écrans de la base
for t in tests/test_*.js; do node $t; done
```

Il faut Python 3.11 ou plus, et Node pour les essais. Les écrans s'essaient avec Playwright.

**Ne sont pas publiés** : les textes entiers des jugements lus (seuls les passages cités le sont) et les notes de travail. `build/jurisprudence.py` et `build/textes.py` ne tournent donc pas ici ; leur résultat est dans `src/donnees/`.
