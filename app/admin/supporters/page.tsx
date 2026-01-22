'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AdminRoute from '@/components/AdminRoute'
import Link from 'next/link'
import { ArrowLeft, Plus, Edit, Trash2, X, Save, Heart, Search } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, doc, addDoc, updateDoc, deleteDoc, query, orderBy, serverTimestamp } from 'firebase/firestore'

interface Supporter {
  id: string
  name: string
  tier: 'bronze' | 'silver' | 'gold' | 'platinum'
  amount?: number
  message?: string
  createdAt: any
}

export default function AdminSupportersPage() {
  const [supporters, setSupporters] = useState<Supporter[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingSupporter, setEditingSupporter] = useState<Supporter | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    tier: 'bronze' as 'bronze' | 'silver' | 'gold' | 'platinum',
    amount: 0,
    message: '',
  })

  useEffect(() => {
    fetchSupporters()
  }, [])

  const fetchSupporters = async () => {
    if (!db) return
    try {
      const supportersRef = collection(db, 'supporters')
      const q = query(supportersRef, orderBy('createdAt', 'desc'))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Supporter[]
      setSupporters(data)
    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!db) return
    try {
      if (editingSupporter) {
        await updateDoc(doc(db, 'supporters', editingSupporter.id), {
          ...formData,
          amount: Number(formData.amount),
          updatedAt: serverTimestamp(),
        })
      } else {
        await addDoc(collection(db, 'supporters'), {
          ...formData,
          amount: Number(formData.amount),
          createdAt: serverTimestamp(),
        })
      }
      setShowModal(false)
      setEditingSupporter(null)
      setFormData({ name: '', tier: 'bronze', amount: 0, message: '' })
      fetchSupporters()
    } catch (error) {
      console.error('Erreur:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Supprimer ce supporter ?')) return
    try {
      await deleteDoc(doc(db, 'supporters', id))
      fetchSupporters()
    } catch (error) {
      console.error('Erreur:', error)
    }
  }

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'platinum': return 'from-gray-300 to-gray-500'
      case 'gold': return 'from-yellow-400 to-yellow-600'
      case 'silver': return 'from-gray-300 to-gray-500'
      case 'bronze': return 'from-orange-600 to-orange-800'
      default: return 'from-gray-500 to-gray-700'
    }
  }

  const filteredSupporters = supporters.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()))

  return (
    <AdminRoute>
      <main className="min-h-screen pb-20 px-4">
        <div className="max-w-7xl mx-auto pt-8">
          <Link href="/admin" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Retour au panel admin
          </Link>

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                <Heart className="w-8 h-8 text-primary-red" />
                Gestion des Supporters
              </h1>
              <p className="text-gray-400">Gérez tous les supporters</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { setShowModal(true); setEditingSupporter(null) }}
              className="px-6 py-3 bg-gradient-to-r from-primary-red to-primary-orange hover:from-primary-red/80 hover:to-primary-orange/80 text-white font-bold rounded-xl transition-all shadow-lg flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Nouveau Supporter
            </motion.button>
          </div>

          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un supporter..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-primary-dark border-2 border-primary-dark-gray rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-red"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="w-12 h-12 border-4 border-primary-red border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : filteredSupporters.length === 0 ? (
            <div className="text-center py-20 text-gray-400">Aucun supporter trouvé</div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredSupporters.map((supporter, index) => (
                <motion.div
                  key={supporter.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`bg-gradient-to-br ${getTierColor(supporter.tier)} border-2 border-white/30 rounded-xl p-6 text-center relative overflow-hidden`}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
                  <div className="relative z-10">
                    <h3 className="text-white font-bold text-lg mb-1">{supporter.name}</h3>
                    <div className="text-white/90 text-sm capitalize mb-3 font-medium">{supporter.tier}</div>
                    {supporter.amount && <div className="text-white text-xs mb-2">{supporter.amount}€</div>}
                    {supporter.message && <p className="text-white/80 text-xs italic mb-4">&quot;{supporter.message}&quot;</p>}
                    <div className="flex gap-2">
                      <button
                        onClick={() => { setEditingSupporter(supporter); setFormData({ name: supporter.name, tier: supporter.tier, amount: supporter.amount || 0, message: supporter.message || '' }); setShowModal(true) }}
                        className="flex-1 px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors text-xs"
                      >
                        <Edit className="w-3 h-3 inline mr-1" />
                        Modifier
                      </button>
                      <button
                        onClick={() => handleDelete(supporter.id)}
                        className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-white rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          <AnimatePresence>
            {showModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={() => setShowModal(false)}
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-primary-dark border-2 border-primary-red/30 rounded-2xl p-6 max-w-md w-full"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">{editingSupporter ? 'Modifier le supporter' : 'Nouveau supporter'}</h2>
                    <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Nom</label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-red"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Tier</label>
                      <select
                        value={formData.tier}
                        onChange={(e) => setFormData({ ...formData, tier: e.target.value as 'bronze' | 'silver' | 'gold' | 'platinum' })}
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-red"
                      >
                        <option value="bronze">Bronze</option>
                        <option value="silver">Silver</option>
                        <option value="gold">Gold</option>
                        <option value="platinum">Platinum</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Montant (€)</label>
                      <input
                        type="number"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-red"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Message</label>
                      <textarea
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-red resize-none"
                      />
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => setShowModal(false)}
                        className="flex-1 px-6 py-3 bg-primary-dark-gray hover:bg-primary-dark-gray/80 text-gray-300 rounded-xl transition-colors"
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        className="flex-1 px-6 py-3 bg-gradient-to-r from-primary-red to-primary-orange hover:from-primary-red/80 hover:to-primary-orange/80 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <Save className="w-5 h-5" />
                        {editingSupporter ? 'Modifier' : 'Créer'}
                      </button>
                    </div>
                  </form>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </AdminRoute>
  )
}
