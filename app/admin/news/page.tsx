'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AdminRoute from '@/components/AdminRoute'
import Link from 'next/link'
import { ArrowLeft, Plus, Edit, Trash2, X, Save, Newspaper, Search, Sparkles } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, doc, addDoc, updateDoc, deleteDoc, query, orderBy, serverTimestamp } from 'firebase/firestore'

interface NewsPost {
  id: string
  title: string
  content: string
  excerpt?: string
  author: string
  createdAt: any
  image?: string
  featured?: boolean
  category?: string
}

export default function AdminNewsPage() {
  const [posts, setPosts] = useState<NewsPost[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingPost, setEditingPost] = useState<NewsPost | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    author: 'MaxenVrai',
    image: '',
    featured: false,
    category: '',
  })

  useEffect(() => {
    fetchNews()
  }, [])

  const fetchNews = async () => {
    if (!db) return

    try {
      const newsRef = collection(db, 'news')
      const q = query(newsRef, orderBy('createdAt', 'desc'))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as NewsPost[]

      setPosts(data)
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
      if (editingPost) {
        const postRef = doc(db, 'news', editingPost.id)
        await updateDoc(postRef, {
          ...formData,
          updatedAt: serverTimestamp(),
        })
      } else {
        await addDoc(collection(db, 'news'), {
          ...formData,
          createdAt: serverTimestamp(),
        })
      }
      setShowModal(false)
      setEditingPost(null)
      setFormData({ title: '', content: '', excerpt: '', author: 'MaxenVrai', image: '', featured: false, category: '' })
      fetchNews()
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Êtes-vous sûr de vouloir supprimer cette actualité ?')) return

    try {
      await deleteDoc(doc(db, 'news', id))
      fetchNews()
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
    }
  }

  const openEditModal = (post: NewsPost) => {
    setEditingPost(post)
    setFormData({
      title: post.title,
      content: post.content,
      excerpt: post.excerpt || '',
      author: post.author,
      image: post.image || '',
      featured: post.featured || false,
      category: post.category || '',
    })
    setShowModal(true)
  }

  const openCreateModal = () => {
    setEditingPost(null)
    setFormData({ title: '', content: '', excerpt: '', author: 'MaxenVrai', image: '', featured: false, category: '' })
    setShowModal(true)
  }

  const filteredPosts = posts.filter(post =>
    post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.content.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
                <Newspaper className="w-8 h-8 text-primary-orange" />
                Gestion des Actualités
              </h1>
              <p className="text-gray-400">Gérez toutes les actualités et annonces</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={openCreateModal}
              className="px-6 py-3 bg-gradient-to-r from-primary-orange to-primary-red hover:from-primary-orange/80 hover:to-primary-red/80 text-white font-bold rounded-xl transition-all shadow-lg flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Nouvelle Actualité
            </motion.button>
          </div>

          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher une actualité..."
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
          ) : filteredPosts.length === 0 ? (
            <div className="text-center py-20 text-gray-400">Aucune actualité trouvée</div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {filteredPosts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-primary-dark-gray/50 border-2 border-primary-orange/30 rounded-xl overflow-hidden hover:border-primary-orange/50 transition-all"
                >
                  {post.image && (
                    <div className="aspect-video bg-primary-dark overflow-hidden">
                      <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-white font-bold text-lg flex-1">{post.title}</h3>
                      {post.featured && <Sparkles className="w-5 h-5 text-primary-orange flex-shrink-0 ml-2" />}
                    </div>
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">{post.excerpt || post.content}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                      <span>{post.author}</span>
                      {post.category && <span className="px-2 py-1 bg-primary-orange/20 text-primary-orange rounded">{post.category}</span>}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(post)}
                        className="flex-1 px-4 py-2 bg-primary-blue/10 hover:bg-primary-blue/20 text-primary-blue rounded-lg transition-colors flex items-center justify-center gap-2 text-sm border border-primary-blue/30"
                      >
                        <Edit className="w-4 h-4" />
                        Modifier
                      </button>
                      <button
                        onClick={() => handleDelete(post.id)}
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
                  className="bg-primary-dark border-2 border-primary-orange/30 rounded-2xl p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">{editingPost ? 'Modifier l\'actualité' : 'Nouvelle actualité'}</h2>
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

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Auteur</label>
                        <input
                          type="text"
                          value={formData.author}
                          onChange={(e) => setFormData({ ...formData, author: e.target.value })}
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
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Image (URL)</label>
                      <input
                        type="url"
                        value={formData.image}
                        onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-orange"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Extrait</label>
                      <textarea
                        value={formData.excerpt}
                        onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                        rows={2}
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-orange resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Contenu</label>
                      <textarea
                        value={formData.content}
                        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                        required
                        rows={6}
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-orange resize-none"
                      />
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
                        className="flex-1 px-6 py-3 bg-gradient-to-r from-primary-orange to-primary-red hover:from-primary-orange/80 hover:to-primary-red/80 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <Save className="w-5 h-5" />
                        {editingPost ? 'Modifier' : 'Créer'}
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
