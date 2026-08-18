# Budget personnel

Une application web légère pour enregistrer ses revenus et dépenses, puis suivre son solde.

## Aperçu

L'application fonctionne entièrement dans le navigateur. Les opérations ajoutées sont sauvegardées localement : aucune donnée n'est envoyée sur un serveur.

## Capture d'écran

<img src="Photo/Capture d'écran 2026-08-18 183837.png" alt="Capture d'écran" whidt="1400px" />

<img src="Photo/Capture d'écran 2026-08-18 184005.png" alt="Capture d'écran" whidt="375px" />

## Fonctionnalités

- Ajout d'une opération avec un libellé, un montant et un type.
- Gestion des revenus et des dépenses.
- Calcul automatique du total des revenus, des dépenses et du solde.
- Affichage des montants en franc CFA d'Afrique centrale (`XAF`).
- Liste des opérations triée de la plus récente à la plus ancienne.
- Suppression d'une opération.
- Sauvegarde automatique des données avec `localStorage`.

## Utilisation

1. Ouvrez le fichier `budge.html` dans votre navigateur.
2. Saisissez le nom de l'opération et son montant.
3. Sélectionnez **Revenu** ou **Dépense**.
4. Cliquez sur **Ajouter la tâche**.
5. Utilisez le bouton `×` pour supprimer une ligne.

## Structure du projet

```text
Projet3/
├── budge.html   # Structure de l'interface
├── budge.css    # Styles, mise en page responsive et identité visuelle
├── budge.js     # Logique métier, affichage et stockage local
├── favicon.svg  # Icône de l'application
└── README.md    # Documentation du projet
```

## Technologies utilisées

- HTML5
- CSS3 (Grid, variables CSS, media queries)
- JavaScript natif
- Web Storage API (`localStorage`)
- Google Fonts : Fraunces, Inter et IBM Plex Mono

## Validation des saisies

Une opération ne peut être ajoutée que si :

- le libellé est renseigné ;
- le montant est un nombre ;
- le montant est strictement supérieur à zéro
