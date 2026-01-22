'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AdminRoute from '@/components/AdminRoute'
import Link from 'next/link'
import { ArrowLeft, Plus, Edit, Trash2, X, Save, Link2, Search, Star } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, doc, addDoc, updateDoc, deleteDoc, query, orderBy, serverTimestamp } from 'firebase/firestore'

interface Partner {
  id: string
  name: string
  logo?: string
  description?: string
  website?: string
  type: 'sponsor' | 'partner' | 'affiliate'
  featured?: boolean
}

export default function AdminPartnersPage() {
  const [partners, setPartners] = useState<Partner[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    logo: '',
    description: '',
    website: '',
    type: 'partner' as 'sponsor' | 'partner' | 'affiliate',
    featured: false,
  })

  useEffect(() => {
    fetchPartners()
  }, [])

  const fetchPartners = async () => {
    if (!db) return
    try {
      const partnersRef = collection(db, 'partners')
      const q = query(partnersRef, orderBy('featured', 'desc'))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Partner[]
      setPartners(data)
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
      if (editingPartner) {
        await updateDoc(doc(db, 'partners', editingPartner.id), {
          ...formData,
          updatedAt: serverTimestamp(),
        })
      } else {
        await addDoc(collection(db, 'partners'), {
          ...formData,
          createdAt: serverTimestamp(),
        })
      }
      setShowModal(false)
      setEditingPartner(null)
      setFormData({ name: '', logo: '', description: '', website: '', type: 'partner', featured: false })
      fetchPartners()
    } catch (error) {
      console.error('Erreur:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Supprimer ce partenaire ?')) return
    try {
      await deleteDoc(doc(db, 'partners', id))
      fetchPartners()
    } catch (error) {
      console.error('Erreur:', error)
    }
  }

  const filteredPartners = partners.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))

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
                <Link2 className="w-8 h-8 text-primary-orange" />
                Gestion des Partenaires
              </h1>
              <p className="text-gray-400">Gérez tous les partenaires et sponsors</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { setShowModal(true); setEditingPartner(null) }}
              className="px-6 py-3 bg-gradient-to-r from-primary-orange to-primary-red hover:from-primary-orange/80 hover:to-primary-red/80 text-white font-bold rounded-xl transition-all shadow-lg flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Nouveau Partenaire
            </motion.button>
          </div>

          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un partenaire..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-primary-dark border-2 border-primary-dark-gray rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-orange"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="w-12 h-12 border-4 border-primary-orange border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : filteredPartners.length === 0 ? (
            <div className="text-center py-20 text-gray-400">Aucun partenaire trouvé</div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPartners.map((partner, index) => (
                <motion.div
                  key={partner.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`bg-primary-dark-gray/50 border-2 rounded-xl p-6 text-center ${partner.featured ? 'border-primary-orange/50 ring-2 ring-primary-orange/20' : 'border-primary-orange/30'} hover:border-primary-orange/50 transition-all`}
                >
                  {partner.featured && (
                    <div className="mb-3 flex justify-center">
                      <span className="px-3 py-1 bg-primary-orange/20 text-primary-orange rounded-full text-xs font-medium flex items-center gap-1">
                        <Star className="w-3 h-3" />
                        Featured
                      </span>
                    </div>
                  )}
                  {partner.logo && (
                    <div className="mb-4 h-24 flex items-center justify-center">
                      <img src={partner.logo} alt={partner.name} className="max-h-full max-w-full object-contain" />
                    </div>
                  )}
                  <h3 className="text-white font-bold text-lg mb-2">{partner.name}</h3>
                  <span className="inline-block px-3 py-1 bg-primary-blue/20 text-primary-blue rounded-lg text-xs font-medium mb-3">
                    {partner.type}
                  </span>
                  {partner.description && <p className="text-gray-400 text-sm mb-4 line-clamp-2">{partner.description}</p>}
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setEditingPartner(partner); setFormData({ name: partner.name, logo: partner.logo || '', description: partner.description || '', website: partner.website || '', type: partner.type, featured: partner.featured || false }); setShowModal(true) }}
                      className="flex-1 px-4 py-2 bg-primary-blue/10 hover:bg-primary-blue/20 text-primary-blue rounded-lg transition-colors flex items-center justify-center gap-2 text-sm border border-primary-blue/30"
                    >
                      <Edit className="w-4 h-4" />
                      Modifier
                    </button>
                    <button
                      onClick={() => handleDelete(partner.id)}
                      className="px-4 py-2 bg-primary-red/10 hover:bg-primary-red/20 text-primary-red rounded-lg transition-colors border border-primary-red/30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
                  className="bg-primary-dark border-2 border-primary-orange/30 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">{editingPartner ? 'Modifier le partenaire' : 'Nouveau partenaire'}</h2>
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
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-orange"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Logo (URL)</label>
                      <input
                        type="url"
                        value={formData.logo}
                        onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-orange"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-orange resize-none"
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Site web</label>
                        <input
                          type="url"
                          value={formData.website}
                          onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                          className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-orange"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Type</label>
                        <select
                          value={formData.type}
                          onChange={(e) => setFormData({ ...formData, type: e.target.value as 'sponsor' | 'partner' | 'affiliate' })}
                          className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-orange"
                        >
                          <option value="sponsor">Sponsor</option>
                          <option value="partner">Partenaire</option>
                          <option value="affiliate">Affilié</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="featured"
                        checked={formData.featured}
                        onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                        className="w-5 h-5 rounded"
                      />
                      <label htmlFor="featured" className="text-gray-300 flex items-center gap-2">
                        <Star className="w-4 h-4 text-primary-orange" />
                        Mettre en avant
                      </label>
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
                        className="flex-1 px-6 py-3 bg-gradient-to-r from-primary-orange to-primary-red hover:from-primary-orange/80 hover:to-primary-red/80 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <Save className="w-5 h-5" />
                        {editingPartner ? 'Modifier' : 'Créer'}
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
