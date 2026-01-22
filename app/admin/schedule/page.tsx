'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import AdminRoute from '@/components/AdminRoute'
import Link from 'next/link'
import { Calendar, Plus, Edit, Trash2, ArrowLeft, Save, X } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, orderBy } from 'firebase/firestore'

interface ScheduleItem {
  id?: string
  day: string
  time: string
  game: string
  description: string
  order: number
}

export default function AdminSchedulePage() {
  const [schedule, setSchedule] = useState<ScheduleItem[]>([])
  const [loading, setLoading] = useState(true)
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState<ScheduleItem>({
    day: '',
    time: '',
    game: '',
    description: '',
    order: 0,
  })

  useEffect(() => {
    fetchSchedule()
  }, [])

  const fetchSchedule = async () => {
    if (!db) return

    try {
      const scheduleRef = collection(db, 'schedule')
      const q = query(scheduleRef, orderBy('order', 'asc'))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as ScheduleItem[]
      setSchedule(data)
    } catch (error) {
      console.error('Erreur lors de la récupération:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setIsAdding(true)
    setFormData({
      day: '',
      time: '',
      game: '',
      description: '',
      order: schedule.length + 1,
    })
  }

  const handleEdit = (item: ScheduleItem) => {
    setEditingId(item.id || null)
    setFormData(item)
    setIsAdding(false)
  }

  const handleCancel = () => {
    setIsAdding(false)
    setEditingId(null)
    setFormData({
      day: '',
      time: '',
      game: '',
      description: '',
      order: 0,
    })
  }

  const handleSave = async () => {
    if (!db) return

    try {
      if (editingId) {
        // Mettre à jour
        const docRef = doc(db, 'schedule', editingId)
        await updateDoc(docRef, {
          ...formData,
          updatedAt: new Date(),
        })
      } else {
        // Ajouter
        await addDoc(collection(db, 'schedule'), {
          ...formData,
          createdAt: new Date(),
        })
      }
      await fetchSchedule()
      handleCancel()
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Êtes-vous sûr de vouloir supprimer cet élément ?')) return

    try {
      await deleteDoc(doc(db, 'schedule', id))
      await fetchSchedule()
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
    }
  }

  const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']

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
            className="mb-6 flex items-center justify-between"
          >
            <div>
              <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                <Calendar className="w-8 h-8 text-primary-blue" />
                Gestion du Planning
              </h1>
              <p className="text-gray-400">Gérez les horaires de stream</p>
            </div>
            <button
              onClick={handleAdd}
              className="px-4 py-2 bg-primary-blue hover:bg-primary-blue/80 text-white rounded-lg transition-colors flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Ajouter
            </button>
          </motion.div>

          {/* Formulaire d'ajout/modification */}
          {(isAdding || editingId) && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-xl p-6 mb-6"
            >
              <h2 className="text-xl font-bold text-white mb-4">
                {editingId ? 'Modifier' : 'Ajouter'} un événement
              </h2>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Jour</label>
                    <select
                      value={formData.day}
                      onChange={(e) => setFormData({ ...formData, day: e.target.value })}
                      className="w-full px-4 py-2 bg-primary-dark border border-primary-dark-gray rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-blue"
                    >
                      <option value="">Sélectionner un jour</option>
                      {days.map((day) => (
                        <option key={day} value={day}>{day}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Heure</label>
                    <input
                      type="text"
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      placeholder="20:00 - 23:00"
                      className="w-full px-4 py-2 bg-primary-dark border border-primary-dark-gray rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-blue"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Jeu</label>
                  <input
                    type="text"
                    value={formData.game}
                    onChange={(e) => setFormData({ ...formData, game: e.target.value })}
                    placeholder="Gaming Varié"
                    className="w-full px-4 py-2 bg-primary-dark border border-primary-dark-gray rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-blue"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Description de la session"
                    rows={3}
                    className="w-full px-4 py-2 bg-primary-dark border border-primary-dark-gray rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-blue resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Ordre</label>
                  <input
                    type="number"
                    value={formData.order}
                    onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2 bg-primary-dark border border-primary-dark-gray rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-blue"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleSave}
                    className="px-6 py-2 bg-primary-blue hover:bg-primary-blue/80 text-white rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    Enregistrer
                  </button>
                  <button
                    onClick={handleCancel}
                    className="px-6 py-2 bg-primary-red/10 hover:bg-primary-red/20 text-primary-red rounded-lg transition-colors flex items-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Annuler
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Liste du planning */}
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            ) : schedule.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                Aucun événement programmé
              </div>
            ) : (
              schedule.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-xl p-6"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <div className="w-16 h-16 bg-primary-blue/20 rounded-lg flex items-center justify-center border-2 border-primary-blue">
                          <span className="text-primary-blue font-bold">
                            {item.day.substring(0, 3)}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-white">{item.day}</h3>
                          <p className="text-primary-orange font-semibold">{item.time}</p>
                        </div>
                      </div>
                      <p className="text-gray-300 font-medium mb-1">{item.game}</p>
                      <p className="text-gray-400 text-sm">{item.description}</p>
                      <p className="text-xs text-gray-500 mt-2">Ordre: {item.order}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="p-2 bg-primary-blue/10 hover:bg-primary-blue/20 text-primary-blue rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => item.id && handleDelete(item.id)}
                        className="p-2 bg-primary-red/10 hover:bg-primary-red/20 text-primary-red rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </main>
    </AdminRoute>
  )
}
