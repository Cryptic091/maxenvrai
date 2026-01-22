# Guide de Configuration Admin

## 🔐 Donner le rôle Admin à un utilisateur

### Méthode 1 : Via Firebase Console (Recommandé)

1. Allez sur [Firebase Console](https://console.firebase.google.com/)
2. Sélectionnez votre projet `maxenvrai-e95b3`
3. Allez dans **Firestore Database**
4. Trouvez la collection `users`
5. Ouvrez le document de l'utilisateur (par son UID)
6. Ajoutez/modifiez le champ `role` avec la valeur `admin` ou `superadmin`
7. Sauvegardez

### Méthode 2 : Via le code (Temporaire)

Créez une page temporaire `/app/set-admin/page.tsx` :

```typescript
'use client'

import { useState } from 'react'
import { setUserRole } from '@/lib/admin'

export default function SetAdminPage() {
  const [userId, setUserId] = useState('')
  const [role, setRole] = useState<'user' | 'admin'>('admin')

  const handleSetRole = async () => {
    try {
      await setUserRole(userId, role)
      alert('Rôle mis à jour avec succès !')
    } catch (error) {
      console.error('Erreur:', error)
    }
  }

  return (
    <div className="p-8">
      <input
        type="text"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        placeholder="UID de l'utilisateur"
        className="px-4 py-2 bg-gray-800 text-white rounded"
      />
      <select
        value={role}
        onChange={(e) => setRole(e.target.value as 'user' | 'admin')}
        className="px-4 py-2 bg-gray-800 text-white rounded ml-4"
      >
        <option value="user">User</option>
        <option value="admin">Admin</option>
      </select>
      <button
        onClick={handleSetRole}
        className="px-4 py-2 bg-blue-500 text-white rounded ml-4"
      >
        Définir le rôle
      </button>
    </div>
  )
}
```

## 📋 Rôles disponibles

- **user** : Utilisateur standard (par défaut)
- **admin** : Administrateur avec accès au panel admin
- **superadmin** : Super administrateur (pour l'instant, même permissions qu'admin)

## 🎯 Fonctionnalités du Panel Admin

### Dashboard (`/admin`)
- Vue d'ensemble avec statistiques
- Nombre d'utilisateurs, messages, événements
- Actions rapides

### Gestion du Planning (`/admin/schedule`)
- ✅ Ajouter des événements
- ✅ Modifier des événements
- ✅ Supprimer des événements
- ✅ Réorganiser l'ordre d'affichage

### Gestion des Utilisateurs (`/admin/users`)
- ✅ Voir tous les utilisateurs
- ✅ Filtrer par rôle (tous, users, admins)
- ✅ Changer le rôle d'un utilisateur
- ✅ Supprimer un utilisateur

### Messages de Contact (`/admin/messages`)
- ✅ Voir tous les messages
- ✅ Filtrer les messages non lus
- ✅ Marquer comme lu
- ✅ Supprimer des messages

### Statistiques (`/admin/stats`)
- ✅ Modifier les statistiques affichées sur le site
- ✅ Followers, vues, heures streamées, croissance
- ✅ Aperçu en temps réel

## 🔒 Sécurité

- Toutes les pages admin sont protégées par `AdminRoute`
- Seuls les utilisateurs avec `role: 'admin'` ou `role: 'superadmin'` peuvent y accéder
- Les autres utilisateurs sont redirigés vers `/dashboard`

## 📝 Notes importantes

1. **Premier Admin** : Vous devez créer le premier admin manuellement via Firebase Console
2. **Permissions** : Les admins peuvent modifier les rôles d'autres utilisateurs
3. **Suppression** : Les admins peuvent supprimer des utilisateurs (attention !)
4. **Planning** : Les modifications du planning sont immédiatement visibles sur le site

## 🚀 Accès au Panel

Une fois qu'un utilisateur a le rôle `admin`, il verra un bouton "Admin" dans la navbar qui le mène directement au panel admin.
