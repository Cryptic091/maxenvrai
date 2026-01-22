'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { 
  User, Mail, Calendar, TrendingUp, LogOut, Settings, 
  Edit, Save, X, Shield, Clock, Activity, MessageSquare,
  Bell, Key, Globe, Heart, Twitch, MessageCircle
} from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, query, orderBy, limit, doc, updateDoc, setDoc, collectionGroup, getDoc } from 'firebase/firestore'
import { updateProfile } from 'firebase/auth'

interface ContactMessage {
  id: string
  name: string
  email: string
  subject: string
  message: string
  createdAt: any
}

interface UserMessage {
  id: string
  from: string
  subject: string
  message: string
  read: boolean
  createdAt: any
}

interface UserProfile {
  displayName: string
  bio: string
  twitchUsername: string
  discordUsername: string
  favoriteGames: string[]
  joinDate: string
}

export default function DashboardPage() {
  const { user, loading: authLoading, logout } = useAuth()
  const router = useRouter()
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [userMessages, setUserMessages] = useState<UserMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [profile, setProfile] = useState<UserProfile>({
    displayName: '',
    bio: '',
    twitchUsername: '',
    discordUsername: '',
    favoriteGames: [],
    joinDate: '',
  })
  const [editForm, setEditForm] = useState<UserProfile>({
    displayName: '',
    bio: '',
    twitchUsername: '',
    discordUsername: '',
    favoriteGames: [],
    joinDate: '',
  })

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user) {
      // Charger le profil depuis Firestore ou utiliser les données Firebase Auth
      const loadProfile = async () => {
        if (!db || !user) return

        try {
          const userDocRef = doc(db, 'users', user.uid)
          const userDoc = await getDoc(userDocRef)
          
          if (userDoc.exists()) {
            const userData = userDoc.data()
            setProfile({
              displayName: userData.displayName || user.displayName || '',
              bio: userData.bio || '',
              twitchUsername: userData.twitchUsername || '',
              discordUsername: userData.discordUsername || '',
              favoriteGames: userData.favoriteGames || [],
              joinDate: userData.createdAt?.toDate ? userData.createdAt.toDate().toISOString() : user.metadata.creationTime || new Date().toISOString(),
            })
            setEditForm({
              displayName: userData.displayName || user.displayName || '',
              bio: userData.bio || '',
              twitchUsername: userData.twitchUsername || '',
              discordUsername: userData.discordUsername || '',
              favoriteGames: userData.favoriteGames || [],
              joinDate: userData.createdAt?.toDate ? userData.createdAt.toDate().toISOString() : user.metadata.creationTime || new Date().toISOString(),
            })
          } else {
            setProfile({
              displayName: user.displayName || '',
              bio: '',
              twitchUsername: '',
              discordUsername: '',
              favoriteGames: [],
              joinDate: user.metadata.creationTime || new Date().toISOString(),
            })
            setEditForm({
              displayName: user.displayName || '',
              bio: '',
              twitchUsername: '',
              discordUsername: '',
              favoriteGames: [],
              joinDate: user.metadata.creationTime || new Date().toISOString(),
            })
          }
        } catch (error) {
          console.error('Erreur lors du chargement du profil:', error)
        }
      }

      loadProfile()
    }
  }, [user])

  useEffect(() => {
    const fetchMessages = async () => {
      if (!db || !user) return

      try {
        // Messages de contact (pour admin uniquement)
        try {
          const messagesRef = collection(db, 'contacts')
          const q = query(messagesRef, orderBy('createdAt', 'desc'), limit(10))
          const snapshot = await getDocs(q)
          const data = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })) as ContactMessage[]
          setMessages(data)
        } catch (error) {
          // Ignorer si pas admin
        }

        // Messages reçus de l'admin (dans le profil utilisateur)
        try {
          const userMessagesRef = collection(db, 'users', user.uid, 'messages')
          const userMessagesQuery = query(userMessagesRef, orderBy('createdAt', 'desc'))
          const userMessagesSnapshot = await getDocs(userMessagesQuery)
          const userMessagesData = userMessagesSnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })) as UserMessage[]
          setUserMessages(userMessagesData)
        } catch (error) {
          console.error('Erreur lors de la récupération des messages utilisateur:', error)
        }
      } catch (error) {
        console.error('Erreur lors de la récupération:', error)
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      fetchMessages()
    }
  }, [user])

  const handleMarkMessageAsRead = async (messageId: string) => {
    if (!db || !user) return

    try {
      const messageRef = doc(db, 'users', user.uid, 'messages', messageId)
      await updateDoc(messageRef, {
        read: true,
        readAt: new Date(),
      })
      // Mettre à jour l'état local
      setUserMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, read: true } : msg
      ))
    } catch (error) {
      console.error('Erreur lors du marquage comme lu:', error)
    }
  }

  const handleSaveProfile = async () => {
    if (!user || !db) return

    try {
      // Mettre à jour le profil dans Firebase Auth
      if (editForm.displayName !== user.displayName) {
        await updateProfile(user, { displayName: editForm.displayName })
      }

      // Sauvegarder dans Firestore
      const userDocRef = doc(db, 'users', user.uid)
      await setDoc(userDocRef, {
        displayName: editForm.displayName,
        bio: editForm.bio,
        twitchUsername: editForm.twitchUsername,
        discordUsername: editForm.discordUsername,
        favoriteGames: editForm.favoriteGames,
        updatedAt: new Date(),
      }, { merge: true })

      setProfile(editForm)
      setIsEditing(false)
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error)
    }
  }

  const handleCancelEdit = () => {
    setEditForm(profile)
    setIsEditing(false)
  }

  if (authLoading || loading) {
    return (
      <main className="min-h-screen pt-20 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary-blue border-t-transparent rounded-full animate-spin" />
      </main>
    )
  }

  if (!user) {
    return null
  }

  const daysSinceJoin = user.metadata.creationTime
    ? Math.floor((new Date().getTime() - new Date(user.metadata.creationTime).getTime()) / (1000 * 60 * 60 * 24))
    : 0

  return (
    <main className="min-h-screen pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary-red via-primary-blue to-primary-orange">
            Mon Profil
          </h1>
          <p className="text-gray-400">Gérez votre compte et vos préférences</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Colonne gauche - Profil */}
          <div className="lg:col-span-2 space-y-6">
            {/* Carte Profil Principal */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-xl p-6"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 bg-gradient-to-r from-primary-red to-primary-blue rounded-full flex items-center justify-center shadow-lg">
                    <User className="w-10 h-10 text-white" />
                  </div>
                  <div>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editForm.displayName}
                        onChange={(e) => setEditForm({ ...editForm, displayName: e.target.value })}
                        className="text-2xl font-bold text-white bg-primary-dark border border-primary-blue/50 rounded-lg px-3 py-1 mb-2 focus:outline-none focus:ring-2 focus:ring-primary-blue"
                        placeholder="Nom d&apos;utilisateur"
                      />
                    ) : (
                      <h2 className="text-2xl font-bold text-white">{profile.displayName || user.displayName || 'Utilisateur'}</h2>
                    )}
                    <p className="text-gray-400 flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      {user.email}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {isEditing ? (
                    <>
                      <button
                        onClick={handleSaveProfile}
                        className="p-2 bg-primary-blue hover:bg-primary-blue/80 text-white rounded-lg transition-colors"
                        title="Enregistrer"
                      >
                        <Save className="w-5 h-5" />
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="p-2 bg-primary-red/10 hover:bg-primary-red/20 text-primary-red rounded-lg transition-colors"
                        title="Annuler"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="p-2 bg-primary-blue/10 hover:bg-primary-blue/20 text-primary-blue rounded-lg transition-colors"
                      title="Modifier le profil"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Bio */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-300 mb-2">Bio</label>
                {isEditing ? (
                  <textarea
                    value={editForm.bio}
                    onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                    className="w-full px-4 py-3 bg-primary-dark border border-primary-blue/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-blue resize-none"
                    rows={3}
                    placeholder="Parlez-nous de vous..."
                  />
                ) : (
                  <p className="text-gray-300">{profile.bio || 'Aucune bio pour le moment'}</p>
                )}
              </div>

              {/* Informations supplémentaires */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                    <Twitch className="w-4 h-4 text-primary-red" />
                    Pseudo Twitch
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.twitchUsername}
                      onChange={(e) => setEditForm({ ...editForm, twitchUsername: e.target.value })}
                      className="w-full px-4 py-2 bg-primary-dark border border-primary-blue/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-red"
                      placeholder="maxenvrai_"
                    />
                  ) : (
                    <div>
                      {profile.twitchUsername ? (
                        <a 
                          href={`https://www.twitch.tv/${profile.twitchUsername}`} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-primary-red hover:underline flex items-center gap-2"
                        >
                          <Twitch className="w-4 h-4" />
                          {profile.twitchUsername}
                        </a>
                      ) : (
                        <p className="text-gray-300">Non renseigné</p>
                      )}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-primary-blue" />
                    Discord
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.discordUsername}
                      onChange={(e) => setEditForm({ ...editForm, discordUsername: e.target.value })}
                      className="w-full px-4 py-2 bg-primary-dark border border-primary-blue/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-blue"
                      placeholder="Pseudo#1234"
                    />
                  ) : (
                    <div>
                      {profile.discordUsername ? (
                        <p className="text-gray-300 flex items-center gap-2">
                          <MessageCircle className="w-4 h-4 text-primary-blue" />
                          {profile.discordUsername}
                        </p>
                      ) : (
                        <p className="text-gray-300">Non renseigné</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Statistiques */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid md:grid-cols-3 gap-4"
            >
              <div className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-400 text-sm font-medium">Membre depuis</h3>
                  <Calendar className="w-5 h-5 text-primary-blue" />
                </div>
                <p className="text-2xl font-bold text-white">
                  {daysSinceJoin} {daysSinceJoin === 1 ? 'jour' : 'jours'}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {user.metadata.creationTime
                    ? new Date(user.metadata.creationTime).toLocaleDateString('fr-FR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })
                    : 'N/A'}
                </p>
              </div>

              <div className="bg-primary-dark-gray/50 border-2 border-primary-orange/30 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-400 text-sm font-medium">Messages</h3>
                  <MessageSquare className="w-5 h-5 text-primary-orange" />
                </div>
                <p className="text-2xl font-bold text-white">{messages.length}</p>
                <p className="text-xs text-gray-500 mt-1">Messages reçus</p>
              </div>

              <div className="bg-primary-dark-gray/50 border-2 border-primary-purple/30 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-400 text-sm font-medium">Statut</h3>
                  <Activity className="w-5 h-5 text-primary-purple" />
                </div>
                <p className="text-2xl font-bold text-white">Actif</p>
                <p className="text-xs text-gray-500 mt-1">Compte vérifié</p>
              </div>
            </motion.div>

            {/* Messages reçus de l&apos;admin */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-xl p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-6 h-6 text-primary-blue" />
                  Mes messages
                </h2>
                {userMessages.filter(m => !m.read).length > 0 && (
                  <span className="px-3 py-1 bg-primary-red/20 text-primary-red rounded-full text-sm font-medium">
                    {userMessages.filter(m => !m.read).length} nouveau{userMessages.filter(m => !m.read).length > 1 ? 'x' : ''}
                  </span>
                )}
              </div>

              {userMessages.length === 0 ? (
                <p className="text-gray-400 text-center py-8">Aucun message reçu</p>
              ) : (
                <div className="space-y-4">
                  {userMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`bg-primary-dark border rounded-lg p-4 hover:border-primary-blue/50 transition-colors ${
                        !msg.read ? 'border-primary-orange/50 bg-primary-orange/5' : 'border-primary-dark-gray'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-white">{msg.from}</h4>
                            {!msg.read && (
                              <span className="px-2 py-0.5 bg-primary-orange/20 text-primary-orange rounded text-xs font-medium">
                                Nouveau
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-400">{msg.subject}</p>
                        </div>
                        <span className="text-xs text-gray-500">
                          {msg.createdAt?.toDate
                            ? new Date(msg.createdAt.toDate()).toLocaleDateString('fr-FR')
                            : 'N/A'}
                        </span>
                      </div>
                      <p className="text-gray-300 text-sm whitespace-pre-wrap">{msg.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* Colonne droite - Actions rapides */}
          <div className="space-y-6">
            {/* Actions rapides */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-xl p-6"
            >
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5 text-primary-blue" />
                Actions rapides
              </h3>
              <div className="space-y-3">
                <Link
                  href="/dashboard/settings/password"
                  className="w-full flex items-center gap-3 px-4 py-3 bg-primary-blue/10 hover:bg-primary-blue/20 text-primary-blue rounded-lg transition-colors border border-primary-blue/30"
                >
                  <Key className="w-5 h-5" />
                  <span className="font-medium">Changer le mot de passe</span>
                </Link>
                <Link
                  href="/dashboard/settings/notifications"
                  className="w-full flex items-center gap-3 px-4 py-3 bg-primary-orange/10 hover:bg-primary-orange/20 text-primary-orange rounded-lg transition-colors border border-primary-orange/30"
                >
                  <Bell className="w-5 h-5" />
                  <span className="font-medium">Notifications</span>
                </Link>
                <Link
                  href="/dashboard/settings/security"
                  className="w-full flex items-center gap-3 px-4 py-3 bg-primary-purple/10 hover:bg-primary-purple/20 text-primary-purple rounded-lg transition-colors border border-primary-purple/30"
                >
                  <Shield className="w-5 h-5" />
                  <span className="font-medium">Sécurité</span>
                </Link>
              </div>
            </motion.div>

            {/* Informations du compte */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-primary-dark-gray/50 border-2 border-primary-orange/30 rounded-xl p-6"
            >
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-primary-orange" />
                Informations
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Email vérifié</span>
                  <span className="text-green-400 font-medium">
                    {user.emailVerified ? 'Oui' : 'Non'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Dernière connexion</span>
                  <span className="text-gray-300">
                    {user.metadata.lastSignInTime
                      ? new Date(user.metadata.lastSignInTime).toLocaleDateString('fr-FR')
                      : 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">UID</span>
                  <span className="text-gray-300 font-mono text-xs">{user.uid.substring(0, 8)}...</span>
                </div>
              </div>
            </motion.div>

            {/* Déconnexion */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary-red/10 hover:bg-primary-red/20 text-primary-red rounded-lg transition-colors border-2 border-primary-red/30 font-medium"
              >
                <LogOut className="w-5 h-5" />
                Se déconnecter
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </main>
  )
}
