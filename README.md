# La gestion des stocks : Les ratios de gestion (Bac Pro MCV)

Application pédagogique interactive destinée aux élèves de la filière Commerce & Vente pour maîtriser le **Stock Moyen (SM)**, le **Coefficient de Rotation (CR)** et la **Vitesse de Rotation (VR)** :

- **Présentation et cours** : formules visuelles, fiche de stock interactive et exemples guidés.
- **Simulateur interactif** : variation en direct du stock initial, du stock final, des ventes, du prix HT et de la fréquence de commande.
- **Exercices d'entraînement** : séries aléatoires sur plus de 100 références commerciales.
- **Étude de cas guidée** : analyse d'entreprise aléatoire avec rédaction de note de service et export HTML.
- **Évaluation par compétences** : parcours en 5 exercices noté sur 20 avec grille de maîtrise et export PDF du corrigé.

## Publication sur GitHub Pages (lien élève HTTPS)

1. Dans votre dépôt GitHub, ouvrez **Settings → Pages**.
2. Dans **Build and deployment → Source**, sélectionnez **GitHub Actions**.
3. Créez le fichier `.github/workflows/deploy.yml` sur GitHub (**Add file → Create new file**) avec le contenu ci-dessous, puis cliquez sur **Commit changes** :

```yaml
name: Déployer sur GitHub Pages

on:
  push:
    branches: ['main', 'master']
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: 'pages'
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
      - run: npm install --legacy-peer-deps
      - run: npm run build
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: './dist'

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

4. Une fois l'action terminée dans l'onglet **Actions**, le lien prêt à partager aux élèves s'affiche dans **Settings → Pages**.

## Développement en local

```bash
npm install
npm run dev
npm run build
```
