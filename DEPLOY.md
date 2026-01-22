# Guide de Déploiement

## 📦 Préparation pour GitHub

1. **Initialiser Git** (si pas déjà fait) :
```bash
git init
```

2. **Ajouter tous les fichiers** :
```bash
git add .
```

3. **Créer le premier commit** :
```bash
git commit -m "Initial commit - Site MaxenVrai"
```

4. **Créer un repository sur GitHub** :
   - Aller sur [GitHub](https://github.com)
   - Créer un nouveau repository (ex: `maxenvrai-website`)
   - Ne pas initialiser avec README, .gitignore ou license

5. **Lier le repository local à GitHub** :
```bash
git remote add origin https://github.com/votre-username/maxenvrai-website.git
git branch -M main
git push -u origin main
```

## 🔥 Configuration Firebase

### Étape 1 : Créer un projet Firebase

1. Aller sur [Firebase Console](https://console.firebase.google.com/)
2. Cliquer sur "Ajouter un projet"
3. Entrer le nom du projet (ex: `maxenvrai-website`)
4. Suivre les étapes de configuration

### Étape 2 : Activer Firestore

1. Dans le menu de gauche, aller sur "Firestore Database"
2. Cliquer sur "Créer une base de données"
3. Choisir "Mode test" pour commencer
4. Sélectionner une région (ex: `europe-west`)

### Étape 3 : Récupérer les credentials

1. Aller dans "Paramètres du projet" (icône ⚙️)
2. Scroller jusqu'à "Vos applications"
3. Cliquer sur l'icône Web `</>`
4. Enregistrer l'app avec un nom (ex: `maxenvrai-website`)
5. Copier les valeurs de configuration

### Étape 4 : Configurer les variables d'environnement

Créer un fichier `.env.local` à la racine du projet :

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=maxenvrai-website.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=maxenvrai-website
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=maxenvrai-website.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
```

⚠️ **Important** : Ne jamais commiter le fichier `.env.local` sur GitHub !

### Étape 5 : Initialiser les données

1. Lancer le site en développement : `npm run dev`
2. Ouvrir la console du navigateur
3. Exécuter :
```javascript
import { initializeFirebaseData } from '@/lib/firebase-init'
initializeFirebaseData()
```

Ou créer une page temporaire `/app/init/page.tsx` qui appelle cette fonction.

## 🚀 Déploiement sur Vercel (Recommandé)

1. **Connecter GitHub à Vercel** :
   - Aller sur [Vercel](https://vercel.com)
   - Se connecter avec GitHub
   - Cliquer sur "New Project"
   - Importer le repository `maxenvrai-website`

2. **Configurer les variables d'environnement** :
   - Dans les paramètres du projet Vercel
   - Aller dans "Environment Variables"
   - Ajouter toutes les variables `NEXT_PUBLIC_FIREBASE_*`

3. **Déployer** :
   - Vercel détecte automatiquement Next.js
   - Cliquer sur "Deploy"
   - Le site sera disponible sur `https://maxenvrai-website.vercel.app`

## 🔒 Règles de sécurité Firestore

Dans Firebase Console > Firestore Database > Règles :

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Permettre la lecture publique
    match /{document=**} {
      allow read: if true;
      allow write: if false; // Modifier selon vos besoins
    }
  }
}
```

Pour permettre l'écriture depuis le site, vous devrez configurer l'authentification Firebase.

## 📝 Mise à jour des données

Les données peuvent être mises à jour directement depuis Firebase Console ou via l'interface d'administration que vous pouvez créer.

---

Pour toute question, consultez la [documentation Next.js](https://nextjs.org/docs) et [Firebase](https://firebase.google.com/docs).
