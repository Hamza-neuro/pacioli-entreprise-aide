# Suivre votre stock
> Ce qu'il vous reste, ce que cela vaut, et quand recommander.
mots: inventaire ajustement mouvement alerte seuil réapprovisionner valorisation historique

!image stock | L'état du stock

1. [[Commander]] apparaît quand un article passe sous son seuil : la commande est préparée avec la bonne quantité.
2. **Alertes uniquement** ne garde que ces articles.

## Lire les colonnes
- **Stock** : la quantité présente, entrepôt par entrepôt.
- **Réservé** : promis à des clients, mais pas encore sorti.
- **En commande** : commandé aux fournisseurs, pas encore reçu.
- **Valeur** : ce que vaut ce stock, à son coût de revient.

## Le stock se met à jour tout seul
| Ce que vous faites | Effet |
| Valider une [livraison client](commandes-livraisons) | Sort du stock |
| Valider une facture sans bon de livraison | Sort du stock |
| Valider une [réception fournisseur](commandes-receptions) | Entre en stock |
| Valider un avoir « marchandise retournée » | Revient, ou repart chez le fournisseur |

## Corriger à la main
Pour une casse, un vol ou un écart d'inventaire :

!petit stock-mouvement | Un mouvement saisi à la main

1. Cliquez sur [[Mouvement]], choisissez l'article et l'entrepôt.
2. Choisissez le type : entrée, sortie manuelle ou **ajustement d'inventaire**.
3. Saisissez la quantité et expliquez pourquoi dans la note.

> Exemple : l'écran indique 22, vous comptez 20. Faites un ajustement de **−2** avec la note « inventaire de juin ».

## Comprendre un écart
L'onglet **Historique** montre chaque entrée et chaque sortie, avec sa date, sa pièce et le solde après coup. Filtrez par article pour trouver l'erreur.

!image stock-historique | Chaque mouvement, et la pièce qui l'explique

## Questions fréquentes
? Un article n'apparaît pas
Son stock n'est pas suivi. Cochez **Suivre le stock de cet article** dans [sa fiche](produits).
? Puis-je charger tout mon inventaire ?
Oui : [[Modèle]], remplissez les quantités, puis [[Importer]].

