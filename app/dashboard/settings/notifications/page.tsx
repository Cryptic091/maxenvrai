'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Bell, ArrowLeft, Save, MessageSquare, Radio } from 'lucide-react'
import Link from 'next/link'
import { db } from '@/lib/firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { useAuth } from '@/contexts/AuthContext'

interface NotificationSettings {
  newMessages: boolean
  streamAlerts: boolean
}

export default function NotificationsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [settings, setSettings] = useState<NotificationSettings>({
    newMessages: true,
    streamAlerts: true,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const loadSettings = async () => {
      if (!db || !user) return

      try {
        const userDocRef = doc(db, 'users', user.uid)
        const userDoc = await getDoc(userDocRef)
        
        if (userDoc.exists() && userDoc.data().notificationSettings) {
          setSettings(userDoc.data().notificationSettings)
        }
      } catch (error) {
        console.error('Erreur lors du chargement des paramètres:', error)
      } finally {
        setLoading(false)
      }
    }

    loadSettings()
  }, [user])

  const handleToggle = (key: keyof NotificationSettings) => {
    setSettings({ ...settings, [key]: !settings[key] })
    setSaved(false)
  }

  const handleSave = async () => {
    if (!db || !user) return

    setSaving(true)
    try {
      const userDocRef = doc(db, 'users', user.uid)
      await setDoc(userDocRef, {
        notificationSettings: settings,
        updatedAt: new Date(),
      }, { merge: true })
      
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen pb-20 px-4 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary-blue border-t-transparent rounded-full animate-spin" />
      </main>
    )
  }

  return (
    <main className="min-h-screen pb-20 px-4">
      <div className="max-w-2xl mx-auto pt-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour au dashboard
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-xl p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-primary-orange/20 rounded-lg flex items-center justify-center">
              <Bell className="w-6 h-6 text-primary-orange" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Notifications</h1>
              <p className="text-gray-400 text-sm">Gérez vos préférences de notification</p>
            </div>
          </div>

          {saved && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400"
            >
              Paramètres sauvegardés avec succès !
            </motion.div>
          )}

          <div className="space-y-6">
            <div className="bg-primary-dark border border-primary-dark-gray rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-5 h-5 text-primary-orange" />
                  <div>
                    <h3 className="font-bold text-white">Nouveaux messages</h3>
                    <p className="text-sm text-gray-400">Être notifié des nouveaux messages de contact</p>
                  </div>
                </div>
                <button
                  onClick={() => handleToggle('newMessages')}
                  className={`relative w-14 h-7 rounded-full transition-colors ${
                    settings.newMessages ? 'bg-primary-blue' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${
                      settings.newMessages ? 'translate-x-7' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="bg-primary-dark border border-primary-dark-gray rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Radio className="w-5 h-5 text-primary-red" />
                  <div>
                    <h3 className="font-bold text-white">Alertes de stream</h3>
                    <p className="text-sm text-gray-400">Être notifié quand MaxenVrai est en live</p>
                  </div>
                </div>
                <button
                  onClick={() => handleToggle('streamAlerts')}
                  className={`relative w-14 h-7 rounded-full transition-colors ${
                    settings.streamAlerts ? 'bg-primary-blue' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${
                      settings.streamAlerts ? 'translate-x-7' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full py-3 bg-gradient-to-r from-primary-red to-primary-blue hover:from-primary-red/80 hover:to-primary-blue/80 text-white font-bold rounded-lg transition-all duration-300 glow-red flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Sauvegarde...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Enregistrer les paramètres
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </main>
  )
}
