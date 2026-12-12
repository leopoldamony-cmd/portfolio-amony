# AMONY Léopold Junior

Portfolio d'une page, bilingue français / anglais. Site statique construit avec Vite : aucune variable d'environnement, aucun secret.

## En local

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:4173

Pour vérifier le résultat tel que Vercel le servira :

```bash
npm run build
npm run preview
```

Le dossier généré est `dist/`.

## Déployer sur Vercel (offre Hobby)

Le site n'est pas déployé depuis ce dépôt. Quand vous choisirez l'hébergement :

1. Poussez ce dépôt sur GitHub.
2. Sur [vercel.com](https://vercel.com) : **Add New… → Project**, puis importez le dépôt GitHub.
3. Vercel lit déjà `vercel.json`. Si l'écran de réglages s'affiche, confirmez :
   - **Framework Preset** : Vite
   - **Install Command** : `npm install`
   - **Build Command** : `npm run build`
   - **Output Directory** : `dist`
   - **Environment Variables** : aucune
4. Deploy.

Rien d'autre n'est nécessaire : pas de clé, pas de serveur.

Après le premier déploiement, dans `index.html`, remplacez `og:image`, `twitter:image` et, si vous l'ajoutez, `og:url` par les URL absolues du site, par exemple `https://votre-projet.vercel.app/video/poster-16x9.jpg`.

## Formulaire

Les messages partent vers `leopoldamony@gmail.com` via [FormSubmit](https://formsubmit.co), sans compte à créer. Au premier envoi, FormSubmit envoie un e-mail de confirmation à cette adresse : un clic suffit pour activer la réception. Tant que ce clic n'est pas fait, le formulaire affiche une erreur et l'adresse e-mail reste un recours direct.
