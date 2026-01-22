// Script d'initialisation Firebase
// Utilisez ce fichier pour initialiser les données par défaut dans Firestore

import { db } from './firebase'
import { collection, doc, setDoc } from 'firebase/firestore'

export async function initializeFirebaseData() {
  if (!db) {
    console.error('❌ Firebase n\'est pas initialisé. Vérifiez votre configuration.')
    return
  }

  try {
    // Initialiser les statistiques
    const statsRef = doc(db, 'stats', 'main')
    await setDoc(statsRef, {
      followers: 1250,
      views: 15000,
      hoursStreamed: 500,
      growth: 15,
    })

    // Initialiser le planning
    const scheduleData = [
      {
        day: 'Lundi',
        time: '20:00 - 23:00',
        game: 'Gaming Varié',
        description: 'Session gaming avec la communauté',
        order: 1,
      },
      {
        day: 'Mercredi',
        time: '20:00 - 23:00',
        game: 'Gaming Varié',
        description: 'Stream interactif et fun',
        order: 2,
      },
      {
        day: 'Vendredi',
        time: '20:00 - 00:00',
        game: 'Gaming Varié',
        description: 'Weekend gaming spécial',
        order: 3,
      },
      {
        day: 'Dimanche',
        time: '18:00 - 22:00',
        game: 'Gaming Varié',
        description: 'Relax et gaming du dimanche',
        order: 4,
      },
    ]

    for (const item of scheduleData) {
      const scheduleRef = doc(collection(db, 'schedule'))
      await setDoc(scheduleRef, item)
    }

    console.log('✅ Données Firebase initialisées avec succès!')
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation:', error)
  }
}

// Pour utiliser ce script, créez une page temporaire ou exécutez-le depuis la console du navigateur
// Exemple: import { initializeFirebaseData } from '@/lib/firebase-init' puis appelez initializeFirebaseData()
