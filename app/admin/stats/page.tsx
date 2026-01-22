'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import AdminRoute from '@/components/AdminRoute'
import Link from 'next/link'
import { BarChart3, ArrowLeft, Save, TrendingUp, Users, Eye, Clock } from 'lucide-react'
import { db } from '@/lib/firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'

interface Stats {
  followers: number
  views: number
  hoursStreamed: number
  growth: number
}

export default function AdminStatsPage() {
  const [stats, setStats] = useState<Stats>({
    followers: 0,
    views: 0,
    hoursStreamed: 0,
    growth: 0,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    if (!db) return

    try {
      const statsRef = doc(db, 'stats', 'main')
      const statsDoc = await getDoc(statsRef)
      
      if (statsDoc.exists()) {
        setStats(statsDoc.data() as Stats)
      } else {
        // Valeurs par défaut si le document n'existe pas
        setStats({
          followers: 0,
          views: 0,
          hoursStreamed: 0,
          growth: 0,
        })
      }
    } catch (error: any) {
      console.error('Erreur lors de la récupération:', error)
      if (error.code === 'permission-denied') {
        console.warn('Permissions insuffisantes. Vérifiez les règles Firestore.')
      }
      // Valeurs par défaut en cas d'erreur
      setStats({
        followers: 0,
        views: 0,
        hoursStreamed: 0,
        growth: 0,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!db) return

    setSaving(true)
    try {
      const statsRef = doc(db, 'stats', 'main')
      await setDoc(statsRef, {
        ...stats,
        updatedAt: new Date(),
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (error: any) {
      console.error('Erreur lors de la sauvegarde:', error)
      if (error.code === 'permission-denied') {
        alert('Permissions insuffisantes. Vérifiez que vous avez le rôle admin dans Firestore.')
      }
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (field: keyof Stats, value: number) => {
    setStats({ ...stats, [field]: value })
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
              <BarChart3 className="w-8 h-8 text-primary-blue" />
              Gestion des Statistiques
            </h1>
            <p className="text-gray-400">Mettez à jour les statistiques affichées sur le site</p>
          </motion.div>

          {saved && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400"
            >
              Statistiques sauvegardées avec succès !
            </motion.div>
          )}

          <div className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-xl p-6 space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary-red" />
                  Followers
                </label>
                <input
                  type="number"
                  value={stats.followers}
                  onChange={(e) => handleChange('followers', parseInt(e.target.value) || 0)}
                  className="w-full px-4 py-3 bg-primary-dark border border-primary-dark-gray rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-blue"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-primary-blue" />
                  Vues Total
                </label>
                <input
                  type="number"
                  value={stats.views}
                  onChange={(e) => handleChange('views', parseInt(e.target.value) || 0)}
                  className="w-full px-4 py-3 bg-primary-dark border border-primary-dark-gray rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-blue"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary-orange" />
                  Heures Streamées
                </label>
                <input
                  type="number"
                  value={stats.hoursStreamed}
                  onChange={(e) => handleChange('hoursStreamed', parseInt(e.target.value) || 0)}
                  className="w-full px-4 py-3 bg-primary-dark border border-primary-dark-gray rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-blue"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary-purple" />
                  Croissance (%)
                </label>
                <input
                  type="number"
                  value={stats.growth}
                  onChange={(e) => handleChange('growth', parseInt(e.target.value) || 0)}
                  className="w-full px-4 py-3 bg-primary-dark border border-primary-dark-gray rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-blue"
                />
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
                  Enregistrer les statistiques
                </>
              )}
            </button>
          </div>

          {/* Aperçu */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-8 bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-xl p-6"
          >
            <h2 className="text-xl font-bold text-white mb-4">Aperçu</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-primary-dark border border-primary-dark-gray rounded-lg">
                <p className="text-2xl font-bold text-primary-red">{stats.followers}</p>
                <p className="text-sm text-gray-400">Followers</p>
              </div>
              <div className="text-center p-4 bg-primary-dark border border-primary-dark-gray rounded-lg">
                <p className="text-2xl font-bold text-primary-blue">{stats.views.toLocaleString()}</p>
                <p className="text-sm text-gray-400">Vues</p>
              </div>
              <div className="text-center p-4 bg-primary-dark border border-primary-dark-gray rounded-lg">
                <p className="text-2xl font-bold text-primary-orange">{stats.hoursStreamed}</p>
                <p className="text-sm text-gray-400">Heures</p>
              </div>
              <div className="text-center p-4 bg-primary-dark border border-primary-dark-gray rounded-lg">
                <p className="text-2xl font-bold text-primary-purple">+{stats.growth}%</p>
                <p className="text-sm text-gray-400">Croissance</p>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </AdminRoute>
  )
}
