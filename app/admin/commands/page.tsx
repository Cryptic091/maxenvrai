'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AdminRoute from '@/components/AdminRoute'
import Link from 'next/link'
import { ArrowLeft, Plus, Edit, Trash2, X, Save, ShoppingCart, Search, Sparkles } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, doc, addDoc, updateDoc, deleteDoc, query, orderBy, serverTimestamp } from 'firebase/firestore'

interface Command {
  id: string
  name: string
  description: string
  price: number
  duration?: string
  features: string[]
  popular?: boolean
}

export default function AdminCommandsPage() {
  const [commands, setCommands] = useState<Command[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingCommand, setEditingCommand] = useState<Command | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    duration: '',
    features: '',
    popular: false,
  })

  useEffect(() => {
    fetchCommands()
  }, [])

  const fetchCommands = async () => {
    if (!db) return
    try {
      const commandsRef = collection(db, 'commands')
      const q = query(commandsRef, orderBy('price', 'asc'))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Command[]
      setCommands(data)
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
      const featuresArray = formData.features.split('\n').filter(f => f.trim())
      if (editingCommand) {
        await updateDoc(doc(db, 'commands', editingCommand.id), {
          ...formData,
          price: Number(formData.price),
          features: featuresArray,
          updatedAt: serverTimestamp(),
        })
      } else {
        await addDoc(collection(db, 'commands'), {
          ...formData,
          price: Number(formData.price),
          features: featuresArray,
          createdAt: serverTimestamp(),
        })
      }
      setShowModal(false)
      setEditingCommand(null)
      setFormData({ name: '', description: '', price: 0, duration: '', features: '', popular: false })
      fetchCommands()
    } catch (error) {
      console.error('Erreur:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Supprimer cette commande ?')) return
    try {
      await deleteDoc(doc(db, 'commands', id))
      fetchCommands()
    } catch (error) {
      console.error('Erreur:', error)
    }
  }

  const filteredCommands = commands.filter(cmd => cmd.name.toLowerCase().includes(searchTerm.toLowerCase()))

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
                <ShoppingCart className="w-8 h-8 text-primary-orange" />
                Gestion des Commandes
              </h1>
              <p className="text-gray-400">Gérez toutes les commandes de stream</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { setShowModal(true); setEditingCommand(null) }}
              className="px-6 py-3 bg-gradient-to-r from-primary-orange to-primary-red hover:from-primary-orange/80 hover:to-primary-red/80 text-white font-bold rounded-xl transition-all shadow-lg flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Nouvelle Commande
            </motion.button>
          </div>

          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher une commande..."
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
          ) : filteredCommands.length === 0 ? (
            <div className="text-center py-20 text-gray-400">Aucune commande trouvée</div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCommands.map((cmd, index) => (
                <motion.div
                  key={cmd.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`bg-primary-dark-gray/50 border-2 rounded-xl p-6 ${cmd.popular ? 'border-primary-orange/50 ring-2 ring-primary-orange/20' : 'border-primary-orange/30'} hover:border-primary-orange/50 transition-all`}
                >
                  {cmd.popular && (
                    <div className="mb-3 flex items-center gap-2 text-primary-orange text-sm font-medium">
                      <Sparkles className="w-4 h-4" />
                      Populaire
                    </div>
                  )}
                  <h3 className="text-white font-bold text-xl mb-2">{cmd.name}</h3>
                  <p className="text-gray-400 text-sm mb-4">{cmd.description}</p>
                  <div className="mb-4">
                    <span className="text-2xl font-bold text-primary-orange">{cmd.price}€</span>
                    {cmd.duration && <span className="text-gray-400 text-sm ml-2">/ {cmd.duration}</span>}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setEditingCommand(cmd); setFormData({ name: cmd.name, description: cmd.description, price: cmd.price, duration: cmd.duration || '', features: cmd.features.join('\n'), popular: cmd.popular || false }); setShowModal(true) }}
                      className="flex-1 px-4 py-2 bg-primary-blue/10 hover:bg-primary-blue/20 text-primary-blue rounded-lg transition-colors flex items-center justify-center gap-2 text-sm border border-primary-blue/30"
                    >
                      <Edit className="w-4 h-4" />
                      Modifier
                    </button>
                    <button
                      onClick={() => handleDelete(cmd.id)}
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
                    <h2 className="text-2xl font-bold text-white">{editingCommand ? 'Modifier la commande' : 'Nouvelle commande'}</h2>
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
                      <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        required
                        rows={3}
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-orange resize-none"
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Prix (€)</label>
                        <input
                          type="number"
                          value={formData.price}
                          onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                          required
                          className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-orange"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Durée</label>
                        <input
                          type="text"
                          value={formData.duration}
                          onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                          placeholder="ex: 1h, 30min"
                          className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-orange"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Fonctionnalités (une par ligne)</label>
                      <textarea
                        value={formData.features}
                        onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                        rows={5}
                        placeholder="Fonctionnalité 1&#10;Fonctionnalité 2&#10;..."
                        className="w-full px-4 py-3 bg-primary-dark-gray border-2 border-primary-dark-gray rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-orange resize-none"
                      />
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="popular"
                        checked={formData.popular}
                        onChange={(e) => setFormData({ ...formData, popular: e.target.checked })}
                        className="w-5 h-5 rounded"
                      />
                      <label htmlFor="popular" className="text-gray-300 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-primary-orange" />
                        Marquer comme populaire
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
                        {editingCommand ? 'Modifier' : 'Créer'}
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
