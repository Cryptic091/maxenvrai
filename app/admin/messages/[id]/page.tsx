'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import AdminRoute from '@/components/AdminRoute'
import Link from 'next/link'
import { ArrowLeft, Send, User, Mail, Calendar, MessageSquare } from 'lucide-react'
import { db } from '@/lib/firebase'
import { doc, getDoc, collection, addDoc, serverTimestamp, updateDoc, getDocs, query, where } from 'firebase/firestore'

interface ContactMessage {
  id: string
  name: string
  email: string
  subject: string
  message: string
  createdAt: any
  read?: boolean
}

export default function ReplyMessagePage() {
  const params = useParams()
  const router = useRouter()
  const messageId = params.id as string
  const [message, setMessage] = useState<ContactMessage | null>(null)
  const [reply, setReply] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [success, setSuccess] = useState(false)
  const [userDocId, setUserDocId] = useState<string | null>(null)

  useEffect(() => {
    fetchMessage()
  }, [messageId])

  const fetchMessage = async () => {
    if (!db) return

    try {
      const messageRef = doc(db, 'contacts', messageId)
      const messageDoc = await getDoc(messageRef)
      
      if (messageDoc.exists()) {
        const data = { id: messageDoc.id, ...messageDoc.data() } as ContactMessage
        setMessage(data)
        
        // Trouver l'utilisateur par email
        if (data.email) {
          const usersRef = collection(db, 'users')
          const usersSnapshot = await getDocs(usersRef)
          const userDoc = usersSnapshot.docs.find(doc => doc.data().email === data.email)
          if (userDoc) {
            setUserDocId(userDoc.id)
          }
        }
      }
    } catch (error) {
      console.error('Erreur lors de la récupération:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSendReply = async () => {
    if (!db || !message || !reply.trim()) return

    setSending(true)
    try {
      if (userDocId) {
        // Envoyer le message dans le profil utilisateur
        const userMessagesRef = collection(db, 'users', userDocId, 'messages')
        await addDoc(userMessagesRef, {
          from: 'Admin',
          subject: `Re: ${message.subject}`,
          message: reply,
          originalMessageId: messageId,
          read: false,
          createdAt: serverTimestamp(),
        })
      } else {
        // Si l'utilisateur n'existe pas, créer un message dans une collection générale
        const generalMessagesRef = collection(db, 'userMessages')
        await addDoc(generalMessagesRef, {
          email: message.email,
          from: 'Admin',
          subject: `Re: ${message.subject}`,
          message: reply,
          originalMessageId: messageId,
          read: false,
          createdAt: serverTimestamp(),
        })
      }

      // Marquer le message original comme lu
      const messageRef = doc(db, 'contacts', messageId)
      await updateDoc(messageRef, {
        read: true,
        replied: true,
        repliedAt: serverTimestamp(),
      })

      setSuccess(true)
      setTimeout(() => {
        router.push('/admin/messages')
      }, 2000)
    } catch (error) {
      console.error('Erreur lors de l\'envoi:', error)
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <AdminRoute>
        <main className="min-h-screen pb-20 px-4 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-primary-blue border-t-transparent rounded-full animate-spin" />
        </main>
      </AdminRoute>
    )
  }

  if (!message) {
    return (
      <AdminRoute>
        <main className="min-h-screen pb-20 px-4">
          <div className="max-w-4xl mx-auto pt-8">
            <p className="text-gray-400">Message non trouvé</p>
          </div>
        </main>
      </AdminRoute>
    )
  }

  return (
    <AdminRoute>
      <main className="min-h-screen pb-20 px-4">
        <div className="max-w-4xl mx-auto pt-8">
          <Link
            href="/admin/messages"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour aux messages
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Message original */}
            <div className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-xl p-6">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary-blue" />
                Message original
              </h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-400 mb-1">De</p>
                  <p className="text-white font-medium flex items-center gap-2">
                    <User className="w-4 h-4" />
                    {message.name}
                  </p>
                  <p className="text-gray-400 text-sm flex items-center gap-2 mt-1">
                    <Mail className="w-4 h-4" />
                    {message.email}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-400 mb-1">Sujet</p>
                  <p className="text-white font-medium">{message.subject}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400 mb-1">Message</p>
                  <p className="text-gray-300 whitespace-pre-wrap">{message.message}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400 mb-1">Date</p>
                  <p className="text-gray-400 text-sm">
                    {message.createdAt?.toDate
                      ? new Date(message.createdAt.toDate()).toLocaleString('fr-FR')
                      : 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            {/* Formulaire de réponse */}
            <div className="bg-primary-dark-gray/50 border-2 border-primary-orange/30 rounded-xl p-6">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Send className="w-5 h-5 text-primary-orange" />
                Répondre
              </h2>

              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400"
                >
                  Réponse envoyée avec succès ! Redirection...
                </motion.div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Votre réponse
                  </label>
                  <textarea
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    rows={8}
                    className="w-full px-4 py-3 bg-primary-dark border border-primary-dark-gray rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-orange resize-none"
                    placeholder="Tapez votre réponse ici..."
                  />
                </div>

                <div className="bg-primary-dark border border-primary-dark-gray rounded-lg p-4">
                  <p className="text-sm text-gray-400 mb-2">Destinataire</p>
                  <p className="text-white font-medium">{message.name} ({message.email})</p>
                  {userDocId ? (
                    <p className="text-xs text-green-400 mt-1">✓ Utilisateur trouvé - Message sera envoyé dans son profil</p>
                  ) : (
                    <p className="text-xs text-yellow-400 mt-1">⚠ Utilisateur non trouvé - Message sera sauvegardé pour récupération ultérieure</p>
                  )}
                </div>

                <button
                  onClick={handleSendReply}
                  disabled={sending || !reply.trim() || success}
                  className="w-full py-3 bg-gradient-to-r from-primary-red to-primary-blue hover:from-primary-red/80 hover:to-primary-blue/80 text-white font-bold rounded-lg transition-all duration-300 glow-red flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {sending ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Envoi en cours...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Envoyer la réponse
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </AdminRoute>
  )
}
