# Configuration Firebase - MaxenVrai

## 🔥 Credentials Firebase

Les credentials Firebase sont déjà configurés dans `lib/firebase.ts`. 

Pour utiliser les variables d'environnement (recommandé), créez un fichier `.env.local` :

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyB8uSOK5dIEJ9dA-IUbM-uHWRtnAkoUlog
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=maxenvrai-e95b3.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=maxenvrai-e95b3
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=maxenvrai-e95b3.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=567928977474
NEXT_PUBLIC_FIREBASE_APP_ID=1:567928977474:web:8180a9a58b187e045715db
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-2TW1JRGPPJ
```

## 📋 Règles Firestore

### Installation des règles

1. Allez dans [Firebase Console](https://console.firebase.google.com/)
2. Sélectionnez votre projet `maxenvrai-e95b3`
3. Allez dans **Firestore Database** → **Règles**
4. Copiez-collez le contenu du fichier `firestore.rules`

### Explication des règles

#### ✅ **Stats** (Statistiques)
- **Lecture** : Publique (tout le monde peut lire)
- **Écriture** : Admin uniquement

#### ✅ **Schedule** (Planning)
- **Lecture** : Publique (tout le monde peut lire)
- **Écriture** : Admin uniquement

#### ✅ **Contacts** (Messages de contact)
- **Lecture** : Utilisateurs authentifiés uniquement
- **Création** : Publique (formulaire de contact accessible à tous)
- **Modification/Suppression** : Admin uniquement

#### ✅ **Users** (Utilisateurs)
- **Lecture** : L'utilisateur peut lire son propre profil ou admin
- **Écriture** : L'utilisateur peut modifier son propre profil

## 🔐 Configuration de l'authentification

1. Allez dans **Authentication** → **Sign-in method**
2. Activez **Email/Password**
3. Optionnel : Activez d'autres méthodes (Google, etc.)

## 📊 Initialisation des données

Pour initialiser les données par défaut, utilisez le script dans `lib/firebase-init.ts` :

```typescript
import { initializeFirebaseData } from '@/lib/firebase-init'
initializeFirebaseData()
```

Ou créez une page temporaire `/app/init/page.tsx` qui appelle cette fonction.

## 🛡️ Sécurité

⚠️ **Important** : Les règles Firestore sont essentielles pour la sécurité. Assurez-vous de :
- Ne jamais exposer les clés API dans le code source public
- Utiliser les variables d'environnement
- Tester les règles après chaque modification
- Activer l'authentification avant de déployer

## 📝 Collections Firestore

### Collection `stats`
```json
{
  "followers": 1250,
  "views": 15000,
  "hoursStreamed": 500,
  "growth": 15
}
```

### Collection `schedule`
```json
{
  "day": "Lundi",
  "time": "20:00 - 23:00",
  "game": "Gaming Varié",
  "description": "Session gaming avec la communauté",
  "order": 1
}
```

### Collection `contacts`
```json
{
  "name": "Nom",
  "email": "email@example.com",
  "subject": "Sujet",
  "message": "Message",
  "createdAt": "Timestamp"
}
```

## 🚀 Déploiement

N'oubliez pas d'ajouter les variables d'environnement dans votre plateforme de déploiement (Vercel, Netlify, etc.).
