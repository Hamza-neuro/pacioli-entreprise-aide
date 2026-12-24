# Neurocompta Entreprise : centre d'aide

Site statique publié par GitHub Pages : https://hamza-neuro.github.io/pacioli-entreprise-aide/

## Modifier un article

1. Modifiez `contenu/<article>.md`.
2. Lancez `node build.mjs` (aucune dépendance). La commande s'arrête si un lien ou une image manque.
3. Publiez les fichiers modifiés, pages HTML comprises.

Pour ajouter un article, créez son fichier puis ajoutez son nom dans `SECTIONS`, en haut de `build.mjs`.

## Syntaxe

| Écriture | Résultat |
|---|---|
| première ligne `> …` | résumé de l'article |
| `mots: …` | mots reconnus par la recherche |
| `1. …` | étape numérotée, comme les repères orange des captures |
| `[[Enregistrer]]` | bouton de l'application |
| `((Ctrl))` | touche du clavier |
| `[texte](factures)` | lien vers un autre article |
| `!image nom \| légende` | capture pleine largeur (`!petit` : fenêtre, `!tel` : téléphone) |
| `> Astuce : …`, `> Exemple : …`, `> Bon à savoir : …` | encadré |
| `flux: A > B > C` | enchaînement d'étapes |
| `? question` puis la réponse | sous « Questions fréquentes » |

## Captures

`img/*.webp`, prises sur la version de démonstration : entreprise, clients et montants fictifs.
Ne publiez jamais de capture d'un compte réel.
