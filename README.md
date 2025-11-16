# Graphique Paramétrable

Application Next.js permettant de générer dynamiquement des graphiques via une fonction Python (matplotlib) déployée sur Vercel. L'utilisateur saisit une expression mathématique en fonction de `x`, choisit le style du tracé et obtient une image PNG générée à la volée.

## 🚀 Prise en main

### Prérequis

- [Node.js](https://nodejs.org/) 18.17 ou plus récent
- [npm](https://www.npmjs.com/)

### Installation

```bash
npm install
```

### Développement local

Dans deux terminaux :

1. Lancer le serveur Next.js :

   ```bash
   npm run dev
   ```

2. (Optionnel) Démarrer `vercel dev` si vous souhaitez exécuter la fonction Python localement.

Visitez [http://localhost:3000](http://localhost:3000) pour accéder à l'interface.

### Build de production

```bash
npm run build
npm start
```

## 📁 Structure

```
├── app/
│   ├── globals.css        # Styles globaux
│   ├── layout.js          # Layout racine
│   └── page.js            # Interface principale
├── api/
│   ├── generate-graph.py  # Fonction serverless Python (matplotlib)
│   └── requirements.txt   # Dépendances Python
├── next.config.js
├── package.json
└── README.md
```

## ✨ Fonctionnalités

- Saisie d'une expression mathématique personnalisée (avec `numpy`).
- Choix du type de graphique : courbe lisse, nuage de points ou histogramme.
- Paramétrage du domaine, du nombre de points et des limites de l'axe Y.
- Personnalisation des couleurs et de la grille.
- Génération d'un PNG encodé en base64 renvoyé par la fonction Python.

## 🧰 Technologies

- [Next.js](https://nextjs.org/)
- [React](https://react.dev/)
- [matplotlib](https://matplotlib.org/) & [NumPy](https://numpy.org/) côté serveur (Python)

## 📦 Déploiement sur Vercel

```bash
npm run build
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-026a48c9
```

Après le déploiement, vérifiez la disponibilité :

```bash
curl https://agentic-026a48c9.vercel.app
```

## 📝 Licence

Projet distribuée sous licence MIT.
