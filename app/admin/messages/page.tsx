'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import AdminRoute from '@/components/AdminRoute'
import Link from 'next/link'
import { MessageSquare, ArrowLeft, Mail, User, Calendar, Trash2, CheckCircle, Search, Download, Reply } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, doc, deleteDoc, query, orderBy } from 'firebase/firestore'

interface ContactMessage {
  id: string
  name: string
  email: string
  subject: string
  message: string
  createdAt: any
  read?: boolean
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchMessages()
  }, [])

  const fetchMessages = async () => {
    if (!db) return

    try {
      const messagesRef = collection(db, 'contacts')
      const q = query(messagesRef, orderBy('createdAt', 'desc'))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as ContactMessage[]
      setMessages(data)
    } catch (error) {
      console.error('Erreur lors de la récupération:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Êtes-vous sûr de vouloir supprimer ce message ?')) return

    try {
      await deleteDoc(doc(db, 'contacts', id))
      await fetchMessages()
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
    }
  }

  const handleMarkAsRead = async (id: string) => {
    if (!db) return

    try {
      // Vous pouvez ajouter un champ "read" dans Firestore ici
      await fetchMessages()
    } catch (error) {
      console.error('Erreur:', error)
    }
  }

  const filteredMessages = messages.filter((msg) => {
    const matchesFilter = filter === 'all' || !msg.read
    const matchesSearch = searchTerm === '' || 
      msg.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.message?.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const handleExport = () => {
    const csv = [
      ['Nom', 'Email', 'Sujet', 'Message', 'Date'].join(','),
      ...filteredMessages.map(m => [
        m.name || '',
        m.email || '',
        m.subject || '',
        (m.message || '').replace(/"/g, '""'),
        m.createdAt?.toDate ? new Date(m.createdAt.toDate()).toLocaleString('fr-FR') : 'N/A'
      ].map(field => `"${field}"`).join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `messages-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const handleReply = (email: string, subject: string) => {
    window.location.href = `mailto:${email}?subject=Re: ${subject}`
  }

  const unreadCount = messages.filter((msg) => !msg.read).length

  return (
    <AdminRoute>
      <main className="min-h-screen pb-20 px-4">
        <div className="max-w-6xl mx-auto pt-8">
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
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                  <MessageSquare className="w-8 h-8 text-primary-blue" />
                  Messages de Contact
                </h1>
                <p className="text-gray-400">Gérez les messages reçus via le formulaire de contact</p>
              </div>
              {unreadCount > 0 && (
                <div className="px-4 py-2 bg-primary-red/20 border border-primary-red/30 rounded-lg">
                  <span className="text-primary-red font-medium">{unreadCount} non lus</span>
                </div>
              )}
            </div>
          </motion.div>

          {/* Recherche et filtres */}
          <div className="mb-6 space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher dans les messages..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-primary-dark border border-primary-dark-gray rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-blue"
                />
              </div>
              <button
                onClick={handleExport}
                className="px-4 py-2 bg-primary-blue/10 hover:bg-primary-blue/20 text-primary-blue rounded-lg transition-colors border border-primary-blue/30 flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Exporter CSV
              </button>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filter === 'all'
                    ? 'bg-primary-blue text-white'
                    : 'bg-primary-dark-gray text-gray-400 hover:text-white'
                }`}
              >
                Tous ({messages.length})
              </button>
              <button
                onClick={() => setFilter('unread')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filter === 'unread'
                    ? 'bg-primary-blue text-white'
                    : 'bg-primary-dark-gray text-gray-400 hover:text-white'
                }`}
              >
                Non lus ({unreadCount})
              </button>
            </div>
          </div>

          {/* Liste des messages */}
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            ) : filteredMessages.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                Aucun message trouvé
              </div>
            ) : (
              filteredMessages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`bg-primary-dark-gray/50 border-2 rounded-xl p-6 ${
                    !message.read ? 'border-primary-orange/50' : 'border-primary-blue/30'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 bg-primary-blue/20 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-primary-blue" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-white">{message.name}</h3>
                          <p className="text-gray-400 text-sm flex items-center gap-2">
                            <Mail className="w-4 h-4" />
                            {message.email}
                          </p>
                        </div>
                        {!message.read && (
                          <span className="px-2 py-1 bg-primary-orange/20 text-primary-orange rounded text-xs font-medium">
                            Nouveau
                          </span>
                        )}
                      </div>
                      <p className="text-primary-blue font-semibold mb-2">{message.subject}</p>
                      <p className="text-gray-300">{message.message}</p>
                    </div>
                    <div className="flex flex-col gap-2 ml-4">
                      <p className="text-xs text-gray-500 text-right">
                        {message.createdAt?.toDate
                          ? new Date(message.createdAt.toDate()).toLocaleString('fr-FR')
                          : 'N/A'}
                      </p>
                      <div className="flex gap-2">
                        <Link
                          href={`/admin/messages/${message.id}`}
                          className="p-2 bg-primary-blue/10 hover:bg-primary-blue/20 text-primary-blue rounded-lg transition-colors"
                          title="Répondre dans le profil"
                        >
                          <Reply className="w-4 h-4" />
                        </Link>
                        {!message.read && (
                          <button
                            onClick={() => handleMarkAsRead(message.id)}
                            className="p-2 bg-green-500/10 hover:bg-green-500/20 text-green-400 rounded-lg transition-colors"
                            title="Marquer comme lu"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(message.id)}
                          className="p-2 bg-primary-red/10 hover:bg-primary-red/20 text-primary-red rounded-lg transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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
