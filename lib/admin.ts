import { db } from './firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'

export async function isAdmin(userId: string): Promise<boolean> {
  if (!db) return false
  
  try {
    const userDocRef = doc(db, 'users', userId)
    const userDoc = await getDoc(userDocRef)
    
    if (userDoc.exists()) {
      const userData = userDoc.data()
      return userData.role === 'admin' || userData.role === 'superadmin'
    }
    
    return false
  } catch (error) {
    console.error('Erreur lors de la vérification du rôle admin:', error)
    return false
  }
}

export async function setUserRole(userId: string, role: string): Promise<void> {
  if (!db) throw new Error('Firebase non initialisé')
  
  const userDocRef = doc(db, 'users', userId)
  await setDoc(userDocRef, {
    role,
    updatedAt: new Date(),
  }, { merge: true })
}

export async function getUserRole(userId: string): Promise<'user' | 'admin' | 'superadmin' | null> {
  if (!db) return null
  
  try {
    const userDocRef = doc(db, 'users', userId)
    const userDoc = await getDoc(userDocRef)
    
    if (userDoc.exists()) {
      return userDoc.data().role || 'user'
    }
    
    return null
  } catch (error) {
    console.error('Erreur lors de la récupération du rôle:', error)
    return null
  }
}
