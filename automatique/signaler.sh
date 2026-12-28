#!/bin/bash
# Un seul signalement, ouvert quand la nuit s'est mal passée, tenu à jour, puis fermé tout seul.
#   bash automatique/signaler.sh <navigateur> <offres> <outil> <publication>     chaque mot : success, failure ou skipped
# Lit les journaux offres.txt et outil.txt dans $RUNNER_TEMP. LIEN : adresse du passage.
set -euo pipefail
titre='Mise à jour de nuit : à regarder'; corps="$RUNNER_TEMP/signalement.md"; : > "$corps"
dit() { { grep -E 'REFUSÉ|Error|ne répond pas|n’a pas pu' "$RUNNER_TEMP/$1.txt" 2>/dev/null || tail -2 "$RUNNER_TEMP/$1.txt" 2>/dev/null || true; } | tail -2 | cut -c1-600; }
[ "$1" = failure ] && printf -- "- **Le robot n'a pas pu se préparer.** Rien n'a été repris cette nuit.\n" >> "$corps"
[ "$2" = failure ] && printf -- "- **Les offres d'emploi n'ont pas été reprises.** La carte garde le relevé d'avant.\n  > %s\n" "$(dit offres | tr '\n' ' ')" >> "$corps"
[ "$3" = failure ] && printf -- "- **L'outil des communes n'a pas été refait.** La version d'avant reste en ligne.\n  > %s\n" "$(dit outil | tr '\n' ' ')" >> "$corps"
[ "$4" = failure ] && printf -- "- **La nouvelle version n'a pas pu être mise en ligne.** Vérifier Settings, Pages : Branch main, / (root).\n" >> "$corps"
numero=$(gh issue list --state open --limit 100 --json number,title --jq "[.[] | select(.title == \"$titre\")][0].number // empty")
if [ -s "$corps" ]; then
  { printf "**Rien n'est cassé : l'outil en ligne marche toujours, avec les données d'avant.**\n\n"; cat "$corps"; printf "\nLe robot réessaie plus tard dans la nuit, puis les nuits suivantes, et ferme ce signalement dès qu'il réussit. [Le détail de ce passage](%s)\n" "$LIEN"; } > "$corps.tout"
  if [ -n "$numero" ]; then gh issue edit "$numero" --body-file "$corps.tout" > /dev/null; else gh issue create --title "$titre" --body-file "$corps.tout"; fi
elif [ -n "$numero" ]; then gh issue close "$numero" --comment 'Tout est repassé : fermé par le robot.'
fi
