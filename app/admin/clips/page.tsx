'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AdminRoute from '@/components/AdminRoute'
import Link from 'next/link'
import { ArrowLeft, Plus, Edit, Trash2, X, Save, Video, Search, Sparkles, Eye, Heart, Calendar } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, doc, addDoc, updateDoc, deleteDoc, query, orderBy, serverTimestamp } from 'firebase/firestore'

interface Clip {
  id: string
  title: string
  thumbnail?: string
  url: string
  game?: string
  views?: number
  likes?: number
  createdAt: any
  featured?: boolean
}

export default function AdminClipsPage() {
  const [clips, setClips] = useState<Clip[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingClip, setEditingClip] = useState<Clip | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    thumbnail: '',
    url: '',
    game: '',
    views: 0,
    likes: 0,
    featured: false,
  })

  useEffect(() => {
    fetchClips()
  }, [])

  const fetchClips = async () => {
    if (!db) return

    try {
      const clipsRef = collection(db, 'clips')
      const q = query(clipsRef, orderBy('createdAt', 'desc'))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Clip[]

      setClips(data)
    } catch (error) {
      console.error('Erreur lors de la récupération:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!db) return

    try {
      if (editingClip) {
        const clipRef = doc(db, 'clips', editingClip.id)
        await updateDoc(clipRef, {
          ...formData,
          views: Number(formData.views),
          likes: Number(formData.likes),
          updatedAt: serverTimestamp(),
        })
      } else {
        await addDoc(collection(db, 'clips'), {
          ...formData,
          views: Number(formData.views),
          likes: Number(formData.likes),
          createdAt: serverTimestamp(),
        })
      }
      setShowModal(false)
      setEditingClip(null)
      setFormData({ title: '', thumbnail: '', url: '', game: '', views: 0, likes: 0, featured: false })
      fetchClips()
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Êtes-vous sûr de vouloir supprimer ce clip ?')) return

    try {
      await deleteDoc(doc(db, 'clips', id))
      fetchClips()
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
    }
  }

  const openEditModal = (clip: Clip) => {
    setEditingClip(clip)
    setFormData({
      title: clip.title,
      thumbnail: clip.thumbnail || '',
      url: clip.url,
      game: clip.game || '',
      views: clip.views || 0,
      likes: clip.likes || 0,
      featured: clip.featured || false,
    })
    setShowModal(true)
  }

  const openCreateModal = () => {
    setEditingClip(null)
    setFormData({ title: '', thumbnail: '', url: '', game: '', views: 0, likes: 0, featured: false })
    setShowModal(true)
  }

  const filteredClips = clips.filter(clip =>
    clip.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    clip.game?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <AdminRoute>
      <main className="min-h-screen pb-20 px-4">
        <div className="max-w-7xl mx-auto pt-8">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour au panel admin
          </Link>

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                <Video className="w-8 h-8 text-primary-red" />
                Gestion des Clips
              </h1>
              <p className="text-gray-400">Gérez tous les clips et highlights</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={openCreateModal}
              className="px-6 py-3 bg-gradient-to-r from-primary-red to-primary-orange hover:from-primary-red/80 hover:to-primary-orange/80 text-white font-bold rounded-xl transition-all shadow-lg flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Nouveau Clip
            </motion.button>
          </div>

          {/* Recherche */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un clip..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-primary-dark border-2 border-primary-dark-gray rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-red"
              />
            </div>
          </div>

          {/* Liste des clips */}
          {loading ? (
            <div className="text-center py-20">
              <div className="w-12 h-12 border-4 border-primary-red border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : filteredClips.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              Aucun clip trouvé
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredClips.map((clip, index) => (
                <motion.div
                  key={clip.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-primary-dark-gray/50 border-2 border-primary-red/30 rounded-xl overflow-hidden hover:border-primary-red/50 transition-all"
                >
                  {clip.thumbnail && (
                    <div className="aspect-video bg-primary-dark overflow-hidden">
                      <img src={clip.thumbnail} alt={clip.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-white font-bold text-lg flex-1">{clip.title}</h3>
                      {clip.featured && (
                        <Sparkles className="w-5 h-5 text-primary-orange flex-shrink-0 ml-2" />
                      )}
                    </div>
                    <div className="space-y-2 mb-4 text-sm text-gray-400">
                      {clip.game && <div>Jeu: {clip.game}</div>}
                      <div className="flex items-center gap-4">
                        {clip.views !== undefined && (
                          <span className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            {clip.views}
                          </span>
                        )}
                        {clip.likes !== undefined && (
                          <span className="flex items-center gap-1">
                            <Heart className="w-4 h-4" />
                            {clip.likes}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(clip)}
                        className="flex-1 px-4 py-2 bg-primary-blue/10 hover:bg-primary-blue/20 text-primary-blue rounded-lg transition-colors flex items-center justify-center gap-2 text-sm border border-primary-blue/30"
                      >
                        <Edit className="w-4 h-4" />
                        Modifier
                      </button>
                      <button
                        onClick={() => handleDelete(clip.id)}
                        className="px-4 py-2 bg-primary-red/10 hover:bg-primary-red/20 text-primary-red rounded-lg transition-colors border border-primary-red/30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Modal */}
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
                  className="bg-primary-dark border-2 border-primary-red/30 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">
                      {editingClip ? 'Modifier le clip' : 'Nouveau clip'}
                    </h2>
                    <button
                      onClick={() => setShowModal(false)}
                      className="text-gray-400 hover:text-white"
                    >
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
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-red"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">URL</label>
                      <input
                        type="url"
                        value={formData.url}
                        onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                        required
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-red"
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Miniature (URL)</label>
                        <input
                          type="url"
                          value={formData.thumbnail}
                          onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                          className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-red"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Jeu</label>
                        <input
                          type="text"
                          value={formData.game}
                          onChange={(e) => setFormData({ ...formData, game: e.target.value })}
                          className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-red"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Vues</label>
                        <input
                          type="number"
                          value={formData.views}
                          onChange={(e) => setFormData({ ...formData, views: parseInt(e.target.value) || 0 })}
                          className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-red"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Likes</label>
                        <input
                          type="number"
                          value={formData.likes}
                          onChange={(e) => setFormData({ ...formData, likes: parseInt(e.target.value) || 0 })}
                          className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-red"
                        />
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
                        <Sparkles className="w-4 h-4 text-primary-orange" />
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
                        className="flex-1 px-6 py-3 bg-gradient-to-r from-primary-red to-primary-orange hover:from-primary-red/80 hover:to-primary-orange/80 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <Save className="w-5 h-5" />
                        {editingClip ? 'Modifier' : 'Créer'}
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
