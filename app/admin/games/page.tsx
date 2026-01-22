'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AdminRoute from '@/components/AdminRoute'
import Link from 'next/link'
import { ArrowLeft, Plus, Edit, Trash2, X, Save, Gamepad2, Search, Trophy } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, doc, addDoc, updateDoc, deleteDoc, query, orderBy, serverTimestamp } from 'firebase/firestore'

interface Game {
  id: string
  name: string
  image?: string
  hoursPlayed?: number
  streamsCount?: number
  favorite?: boolean
  lastPlayed?: any
  description?: string
}

export default function AdminGamesPage() {
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingGame, setEditingGame] = useState<Game | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    image: '',
    hoursPlayed: 0,
    streamsCount: 0,
    favorite: false,
    description: '',
  })

  useEffect(() => {
    fetchGames()
  }, [])

  const fetchGames = async () => {
    if (!db) return
    try {
      const gamesRef = collection(db, 'games')
      const snapshot = await getDocs(gamesRef)
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Game[]
      setGames(data)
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
      if (editingGame) {
        await updateDoc(doc(db, 'games', editingGame.id), {
          ...formData,
          hoursPlayed: Number(formData.hoursPlayed),
          streamsCount: Number(formData.streamsCount),
          updatedAt: serverTimestamp(),
        })
      } else {
        await addDoc(collection(db, 'games'), {
          ...formData,
          hoursPlayed: Number(formData.hoursPlayed),
          streamsCount: Number(formData.streamsCount),
          createdAt: serverTimestamp(),
        })
      }
      setShowModal(false)
      setEditingGame(null)
      setFormData({ name: '', image: '', hoursPlayed: 0, streamsCount: 0, favorite: false, description: '' })
      fetchGames()
    } catch (error) {
      console.error('Erreur:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Supprimer ce jeu ?')) return
    try {
      await deleteDoc(doc(db, 'games', id))
      fetchGames()
    } catch (error) {
      console.error('Erreur:', error)
    }
  }

  const filteredGames = games.filter(game => game.name.toLowerCase().includes(searchTerm.toLowerCase()))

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
                <Gamepad2 className="w-8 h-8 text-primary-purple" />
                Gestion des Jeux
              </h1>
              <p className="text-gray-400">Gérez tous les jeux joués</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { setShowModal(true); setEditingGame(null) }}
              className="px-6 py-3 bg-gradient-to-r from-primary-purple to-primary-blue hover:from-primary-purple/80 hover:to-primary-blue/80 text-white font-bold rounded-xl transition-all shadow-lg flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Nouveau Jeu
            </motion.button>
          </div>

          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un jeu..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-primary-dark border-2 border-primary-dark-gray rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-purple"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="w-12 h-12 border-4 border-primary-purple border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : filteredGames.length === 0 ? (
            <div className="text-center py-20 text-gray-400">Aucun jeu trouvé</div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGames.map((game, index) => (
                <motion.div
                  key={game.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-primary-dark-gray/50 border-2 border-primary-purple/30 rounded-xl overflow-hidden hover:border-primary-purple/50 transition-all"
                >
                  {game.image && (
                    <div className="aspect-video bg-primary-dark overflow-hidden">
                      <img src={game.image} alt={game.name} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-white font-bold text-lg flex-1">{game.name}</h3>
                      {game.favorite && <Trophy className="w-5 h-5 text-primary-orange flex-shrink-0 ml-2" />}
                    </div>
                    {game.description && <p className="text-gray-400 text-sm mb-4 line-clamp-2">{game.description}</p>}
                    <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
                      {game.hoursPlayed !== undefined && <span>{game.hoursPlayed}h</span>}
                      {game.streamsCount !== undefined && <span>{game.streamsCount} streams</span>}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => { setEditingGame(game); setFormData({ name: game.name, image: game.image || '', hoursPlayed: game.hoursPlayed || 0, streamsCount: game.streamsCount || 0, favorite: game.favorite || false, description: game.description || '' }); setShowModal(true) }}
                        className="flex-1 px-4 py-2 bg-primary-blue/10 hover:bg-primary-blue/20 text-primary-blue rounded-lg transition-colors flex items-center justify-center gap-2 text-sm border border-primary-blue/30"
                      >
                        <Edit className="w-4 h-4" />
                        Modifier
                      </button>
                      <button
                        onClick={() => handleDelete(game.id)}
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
                  className="bg-primary-dark border-2 border-primary-purple/30 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">{editingGame ? 'Modifier le jeu' : 'Nouveau jeu'}</h2>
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
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-purple"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Image (URL)</label>
                      <input
                        type="url"
                        value={formData.image}
                        onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-purple"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-purple resize-none"
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Heures jouées</label>
                        <input
                          type="number"
                          value={formData.hoursPlayed}
                          onChange={(e) => setFormData({ ...formData, hoursPlayed: parseInt(e.target.value) || 0 })}
                          className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-purple"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Nombre de streams</label>
                        <input
                          type="number"
                          value={formData.streamsCount}
                          onChange={(e) => setFormData({ ...formData, streamsCount: parseInt(e.target.value) || 0 })}
                          className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-purple"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="favorite"
                        checked={formData.favorite}
                        onChange={(e) => setFormData({ ...formData, favorite: e.target.checked })}
                        className="w-5 h-5 rounded"
                      />
                      <label htmlFor="favorite" className="text-gray-300 flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-primary-orange" />
                        Jeu favori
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
                        className="flex-1 px-6 py-3 bg-gradient-to-r from-primary-purple to-primary-blue hover:from-primary-purple/80 hover:to-primary-blue/80 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <Save className="w-5 h-5" />
                        {editingGame ? 'Modifier' : 'Créer'}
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
