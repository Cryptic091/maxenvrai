'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import AdminRoute from '@/components/AdminRoute'
import Link from 'next/link'
import { Settings, ArrowLeft, Save, Globe, Mail, Bell, Shield, Database } from 'lucide-react'
import { db } from '@/lib/firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'

interface SiteSettings {
  siteName: string
  siteDescription: string
  twitchChannel: string
  emailContact: string
  maintenanceMode: boolean
  allowRegistrations: boolean
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>({
    siteName: 'MaxenVrai',
    siteDescription: 'Site officiel de MaxenVrai, streamer sur Twitch',
    twitchChannel: 'maxenvrai_',
    emailContact: 'contact@maxenvrai.com',
    maintenanceMode: false,
    allowRegistrations: true,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    if (!db) return

    try {
      const settingsRef = doc(db, 'settings', 'site')
      const settingsDoc = await getDoc(settingsRef)
      
      if (settingsDoc.exists()) {
        setSettings(settingsDoc.data() as SiteSettings)
      }
    } catch (error) {
      console.error('Erreur lors de la récupération:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!db) return

    setSaving(true)
    try {
      const settingsRef = doc(db, 'settings', 'site')
      await setDoc(settingsRef, {
        ...settings,
        updatedAt: new Date(),
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (field: keyof SiteSettings, value: string | boolean) => {
    setSettings({ ...settings, [field]: value })
    setSaved(false)
  }

  return (
    <AdminRoute>
      <main className="min-h-screen pb-20 px-4">
        <div className="max-w-4xl mx-auto pt-8">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour au panel admin
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
              <Settings className="w-8 h-8 text-primary-blue" />
              Paramètres du Site
            </h1>
            <p className="text-gray-400">Configurez les paramètres généraux du site</p>
          </motion.div>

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
            {/* Informations générales */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-xl p-6"
            >
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Globe className="w-5 h-5 text-primary-blue" />
                Informations générales
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Nom du site</label>
                  <input
                    type="text"
                    value={settings.siteName}
                    onChange={(e) => handleChange('siteName', e.target.value)}
                    className="w-full px-4 py-3 bg-primary-dark border border-primary-dark-gray rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-blue"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Description du site</label>
                  <textarea
                    value={settings.siteDescription}
                    onChange={(e) => handleChange('siteDescription', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 bg-primary-dark border border-primary-dark-gray rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-blue resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Chaîne Twitch</label>
                  <input
                    type="text"
                    value={settings.twitchChannel}
                    onChange={(e) => handleChange('twitchChannel', e.target.value)}
                    placeholder="maxenvrai_"
                    className="w-full px-4 py-3 bg-primary-dark border border-primary-dark-gray rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-blue"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Email de contact</label>
                  <input
                    type="email"
                    value={settings.emailContact}
                    onChange={(e) => handleChange('emailContact', e.target.value)}
                    className="w-full px-4 py-3 bg-primary-dark border border-primary-dark-gray rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-blue"
                  />
                </div>
              </div>
            </motion.div>

            {/* Options système */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-primary-dark-gray/50 border-2 border-primary-orange/30 rounded-xl p-6"
            >
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Database className="w-5 h-5 text-primary-orange" />
                Options système
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-primary-dark border border-primary-dark-gray rounded-lg">
                  <div>
                    <h3 className="font-medium text-white">Mode maintenance</h3>
                    <p className="text-sm text-gray-400">Désactive l&apos;accès public au site</p>
                  </div>
                  <button
                    onClick={() => handleChange('maintenanceMode', !settings.maintenanceMode)}
                    className={`relative w-14 h-7 rounded-full transition-colors ${
                      settings.maintenanceMode ? 'bg-primary-red' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${
                        settings.maintenanceMode ? 'translate-x-7' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-primary-dark border border-primary-dark-gray rounded-lg">
                  <div>
                    <h3 className="font-medium text-white">Autoriser les inscriptions</h3>
                    <p className="text-sm text-gray-400">Permet aux nouveaux utilisateurs de s&apos;inscrire</p>
                  </div>
                  <button
                    onClick={() => handleChange('allowRegistrations', !settings.allowRegistrations)}
                    className={`relative w-14 h-7 rounded-full transition-colors ${
                      settings.allowRegistrations ? 'bg-primary-blue' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${
                        settings.allowRegistrations ? 'translate-x-7' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </motion.div>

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
        </div>
      </main>
    </AdminRoute>
  )
}
