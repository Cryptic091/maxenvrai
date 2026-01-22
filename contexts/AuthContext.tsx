'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import {
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from 'firebase/auth'
import { auth, db } from '@/lib/firebase'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'

interface AuthContextType {
  user: FirebaseUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, displayName: string) => Promise<void>
  logout: () => Promise<void>
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>
  sendPasswordReset: (email: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!auth) {
      setLoading(false)
      return
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const login = async (email: string, password: string) => {
    if (!auth) throw new Error('Firebase Auth non initialisé')
    await signInWithEmailAndPassword(auth, email, password)
  }

  const register = async (email: string, password: string, displayName: string) => {
    if (!auth) throw new Error('Firebase Auth non initialisé')
    const userCredential = await createUserWithEmailAndPassword(auth, email, password)
    if (userCredential.user) {
      // Mettre à jour le profil Firebase Auth
      await updateProfile(userCredential.user, { displayName })
      
      // Sauvegarder les données dans Firestore
      if (db) {
        const userDocRef = doc(db, 'users', userCredential.user.uid)
        await setDoc(userDocRef, {
          uid: userCredential.user.uid,
          email: email,
          displayName: displayName,
          role: 'user', // Rôle par défaut
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          bio: '',
          twitchUsername: '',
          discordUsername: '',
          favoriteGames: [],
        })
      }
    }
  }

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!auth || !user) throw new Error('Utilisateur non connecté')
    
    // Réauthentifier l'utilisateur
    const credential = EmailAuthProvider.credential(user.email!, currentPassword)
    await reauthenticateWithCredential(user, credential)
    
    // Changer le mot de passe
    await updatePassword(user, newPassword)
  }

  const sendPasswordReset = async (email: string) => {
    if (!auth) throw new Error('Firebase Auth non initialisé')
    await sendPasswordResetEmail(auth, email)
  }

  const logout = async () => {
    if (!auth) return
    await signOut(auth)
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    changePassword,
    sendPasswordReset,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider')
  }
  return context
}
