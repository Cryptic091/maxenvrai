'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AdminRoute from '@/components/AdminRoute'
import Link from 'next/link'
import { ArrowLeft, Plus, Edit, Trash2, X, Save, Image as ImageIcon, Search } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, doc, addDoc, updateDoc, deleteDoc, query, orderBy, serverTimestamp } from 'firebase/firestore'

interface GalleryItem {
  id: string
  title: string
  imageUrl: string
  category?: string
  createdAt: any
  description?: string
}

export default function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    imageUrl: '',
    category: '',
    description: '',
  })

  useEffect(() => {
    fetchGallery()
  }, [])

  const fetchGallery = async () => {
    if (!db) return
    try {
      const galleryRef = collection(db, 'gallery')
      const q = query(galleryRef, orderBy('createdAt', 'desc'))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as GalleryItem[]
      setItems(data)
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
      if (editingItem) {
        await updateDoc(doc(db, 'gallery', editingItem.id), {
          ...formData,
          updatedAt: serverTimestamp(),
        })
      } else {
        await addDoc(collection(db, 'gallery'), {
          ...formData,
          createdAt: serverTimestamp(),
        })
      }
      setShowModal(false)
      setEditingItem(null)
      setFormData({ title: '', imageUrl: '', category: '', description: '' })
      fetchGallery()
    } catch (error) {
      console.error('Erreur:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Supprimer cette image ?')) return
    try {
      await deleteDoc(doc(db, 'gallery', id))
      fetchGallery()
    } catch (error) {
      console.error('Erreur:', error)
    }
  }

  const filteredItems = items.filter(item => item.title.toLowerCase().includes(searchTerm.toLowerCase()))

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
                <ImageIcon className="w-8 h-8 text-primary-orange" />
                Gestion de la Galerie
              </h1>
              <p className="text-gray-400">Gérez toutes les images de la galerie</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { setShowModal(true); setEditingItem(null) }}
              className="px-6 py-3 bg-gradient-to-r from-primary-orange to-primary-red hover:from-primary-orange/80 hover:to-primary-red/80 text-white font-bold rounded-xl transition-all shadow-lg flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Nouvelle Image
            </motion.button>
          </div>

          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher une image..."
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
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-20 text-gray-400">Aucune image trouvée</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredItems.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="group relative aspect-square bg-primary-dark rounded-xl overflow-hidden border-2 border-primary-orange/30 hover:border-primary-orange/50 transition-all"
                >
                  <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <h3 className="text-white font-bold text-sm mb-1">{item.title}</h3>
                      {item.category && <span className="text-xs text-gray-300">{item.category}</span>}
                    </div>
                    <div className="absolute top-2 right-2 flex gap-2">
                      <button
                        onClick={() => { setEditingItem(item); setFormData({ title: item.title, imageUrl: item.imageUrl, category: item.category || '', description: item.description || '' }); setShowModal(true) }}
                        className="p-2 bg-primary-blue/80 hover:bg-primary-blue rounded-lg"
                      >
                        <Edit className="w-4 h-4 text-white" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-2 bg-primary-red/80 hover:bg-primary-red rounded-lg"
                      >
                        <Trash2 className="w-4 h-4 text-white" />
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
                  className="bg-primary-dark border-2 border-primary-orange/30 rounded-2xl p-6 max-w-2xl w-full"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">{editingItem ? 'Modifier l\'image' : 'Nouvelle image'}</h2>
                    <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Titre</label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        required
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-orange"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">URL de l&apos;image</label>
                      <input
                        type="url"
                        value={formData.imageUrl}
                        onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                        required
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-orange"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Catégorie</label>
                      <input
                        type="text"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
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
                        {editingItem ? 'Modifier' : 'Créer'}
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
