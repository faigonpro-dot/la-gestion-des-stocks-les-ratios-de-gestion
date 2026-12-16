# La gestion des stocks : Les ratios de gestion (Bac Pro MCV)

Application pédagogique interactive destinée aux élèves de la filière Commerce & Vente pour maîtriser le **Stock Moyen (SM)**, le **Coefficient de Rotation (CR)** et la **Vitesse de Rotation (VR)** :

- **Présentation et cours** : formules visuelles, fiche de stock interactive et exemples guidés.
- **Simulateur interactif** : variation en direct du stock initial, du stock final, des ventes, du prix HT et de la fréquence de commande.
- **Exercices d'entraînement** : séries aléatoires sur plus de 100 références commerciales.
- **Étude de cas guidée** : analyse d'entreprise aléatoire avec rédaction de note de service et export HTML.
- **Évaluation par compétences** : parcours en 5 exercices noté sur 20 avec grille de maîtrise et export PDF du corrigé.

## Publication directe sur GitHub Pages (sans configuration complexe)

Les fichiers prêts à être diffusés sont déjà compilés dans le dossier **`/docs`** (avec les chemins relatifs `./` et `.nojekyll`), ce qui permet un déploiement direct sans aucune permission GitHub Actions supplémentaire.

### Étapes pour obtenir le lien élève (HTTPS) :

1. Cliquez sur **Push to GitHub** dans AI Studio.
2. Dans votre dépôt GitHub, ouvrez **Settings** → **Pages**.
3. Dans **Build and deployment → Source**, choisissez **Deploy from a branch**.
4. Sélectionnez la branche **`main`** (ou `master`) et le dossier **`/docs`**, puis cliquez sur **Save**.
5. Après quelques secondes, rafraîchissez la page : votre lien public prêt à partager avec les élèves s'affiche en haut de la page sous la forme :
   `https://<votre-identifiant>.github.io/<nom-du-depot>/`

## Développement en local

```bash
npm install
npm run dev
```

Pour recompiler l'application (`dist/` et `docs/`) :

```bash
npm run build
```
