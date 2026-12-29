# Neurocompta Entreprise : centre d'aide

Site statique publié par GitHub Pages : https://hamza-neuro.github.io/pacioli-entreprise-aide/

Deux sortes de pages :

- **les leçons** (`lecons/`) : dix parcours pas à pas, à suivre dans l'ordre. Une étape = un seul geste, une capture, ce qu'on doit voir ;
- **les fiches** (`contenu/`) : le détail de chaque écran, à consulter.

## Modifier une page

1. Modifiez `lecons/<leçon>.md` ou `contenu/<fiche>.md`.
2. Lancez `node build.mjs` (aucune dépendance). La commande s'arrête si un lien, une image ou une partie de leçon manque.
3. Publiez les fichiers modifiés, pages HTML comprises.

Pour ajouter une page, créez son fichier puis ajoutez son nom dans `LESSONS` ou `SECTIONS`, en haut de `build.mjs`.

## Écrire une leçon

| Écriture | Résultat |
|---|---|
| `carte: …` | phrase affichée sur l'accueil |
| `situation: …` | le cas réel dont part la leçon |
| `essai: …` | comment s'entraîner sans risque |
| `## Titre` puis une phrase | une étape, un geste |
| `!image \| description` | la capture de l'étape |
| `voir: …` | ce que la personne doit voir après son geste |
| `bloque: …` | réponse à « Ça ne marche pas ? » (facultatif) |
| `cle: phrase \| A = … \| B = …` | notion à retenir, en deux ou trois colonnes (facultatif) |
| `quiz: …`, puis `- faux = pourquoi` et `+ juste = pourquoi` | question finale, une seule bonne réponse |
| `acquis: a \| b \| c` | ce que la personne sait faire |
| `fiches: factures envoyer` | fiches à lire ensuite |

## Syntaxe commune

| Écriture | Résultat |
|---|---|
| première ligne `> …` | résumé de la page |
| `mots: …` | mots reconnus par la recherche |
| `1. …` | étape numérotée, comme les repères orange des captures |
| `[[Enregistrer]]` | bouton de l'application |
| `((Ctrl))` | touche du clavier |
| `[texte](factures)` | lien vers une autre page |
| `!image nom \| légende` | capture pleine largeur (`!petit` : fenêtre, `!tel` : téléphone) |
| `> Astuce : …`, `> Exemple : …`, `> Bon à savoir : …` | encadré |
| `flux: A > B > C` | enchaînement d'étapes |
| `? question` puis la réponse | sous « Questions fréquentes » |

## Captures

Les captures se refont depuis le code de l'application, avec une entreprise fictive :

```bash
APP=/chemin/vers/neurocompta-entreprise node outils/captures.mjs
```

Ajoutez des noms à la fin pour n'en refaire que certaines (`facture`, `caisse`…). Il faut Playwright et Python avec Pillow.

- `outils/lecons.mjs` : les gestes de chaque leçon ;
- `outils/fiches.mjs` : les écrans des fiches ;
- `outils/donnees.jsx` : l'entreprise fictive.

Quelques fenêtres (`!petit`) et le journal datent d'une prise manuelle. Ne publiez jamais de capture d'un compte réel.
