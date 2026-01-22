'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Send, MessageSquare, Twitch, Youtube, Twitter, Instagram, CheckCircle, Loader2 } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, addDoc } from 'firebase/firestore'
import Link from 'next/link'

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (db) {
        await addDoc(collection(db, 'contacts'), {
          ...formData,
          createdAt: new Date(),
          read: false,
        })
      }
      setSuccess(true)
      setFormData({ name: '', email: '', subject: '', message: '' })
      setTimeout(() => setSuccess(false), 5000)
    } catch (err) {
      setError('Erreur lors de l\'envoi du message. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  const socialLinks = [
    {
      name: 'Twitch',
      url: 'https://www.twitch.tv/maxenvrai_',
      icon: Twitch,
      color: 'from-primary-red to-primary-red/80',
      hoverColor: 'hover:from-primary-red/80 hover:to-primary-red/60',
    },
    {
      name: 'YouTube',
      url: '#',
      icon: Youtube,
      color: 'from-red-500 to-red-600',
      hoverColor: 'hover:from-red-600 hover:to-red-500',
    },
    {
      name: 'Twitter',
      url: '#',
      icon: Twitter,
      color: 'from-primary-blue to-blue-500',
      hoverColor: 'hover:from-blue-500 hover:to-primary-blue',
    },
    {
      name: 'Instagram',
      url: '#',
      icon: Instagram,
      color: 'from-primary-orange to-pink-500',
      hoverColor: 'hover:from-pink-500 hover:to-primary-orange',
    },
  ]

  return (
    <main className="min-h-screen pt-20 pb-20 px-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-blue/10 via-primary-dark to-primary-orange/10" />
        <div className="absolute top-1/4 left-10 w-1 h-64 bg-primary-blue glow-blue animate-pulse-slow opacity-30" />
        <div className="absolute bottom-1/4 right-20 w-1 h-48 bg-primary-orange glow-orange animate-pulse-slow opacity-30" style={{ animationDelay: '1s' }} />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <div className="inline-block mb-4">
            <motion.div
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-20 h-20 bg-gradient-to-r from-primary-blue to-primary-orange rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-blue/50"
            >
              <Mail className="w-10 h-10 text-white" />
            </motion.div>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-6xl font-bold text-white mb-4"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-blue via-primary-orange to-primary-red">
              Contactez-moi
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-gray-400"
          >
            Une question ? Une suggestion ? N'hésitez pas à me contacter !
          </motion.p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          {/* Formulaire */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="lg:col-span-2 bg-gradient-to-br from-primary-dark-gray/80 to-primary-dark/80 backdrop-blur-sm border-2 border-primary-blue/30 rounded-2xl p-8 shadow-xl"
          >
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Send className="w-6 h-6 text-primary-blue" />
              Envoyer un message
            </h2>

            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 bg-green-500/20 border-2 border-green-500/30 rounded-xl text-green-400 flex items-center gap-3"
              >
                <CheckCircle className="w-5 h-5" />
                <span>Message envoyé avec succès ! Je vous répondrai bientôt.</span>
              </motion.div>
            )}

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 bg-primary-red/20 border-2 border-primary-red/30 rounded-xl text-primary-red"
              >
                {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
                    Nom
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-primary-dark border-2 border-primary-dark-gray rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-blue focus:border-primary-blue transition-all"
                    placeholder="Votre nom"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-primary-dark border-2 border-primary-dark-gray rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-blue focus:border-primary-blue transition-all"
                    placeholder="votre@email.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-300 mb-2">
                  Sujet
                </label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-primary-dark border-2 border-primary-dark-gray rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-blue focus:border-primary-blue transition-all"
                  placeholder="Sujet de votre message"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-300 mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={6}
                  className="w-full px-4 py-3 bg-primary-dark border-2 border-primary-dark-gray rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-blue focus:border-primary-blue transition-all resize-none"
                  placeholder="Votre message..."
                />
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: loading ? 1 : 1.02 }}
                whileTap={{ scale: loading ? 1 : 0.98 }}
                className="w-full py-4 bg-gradient-to-r from-primary-blue to-primary-orange hover:from-primary-blue/80 hover:to-primary-orange/80 text-white font-bold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Envoi en cours...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Envoyer le message
                  </>
                )}
              </motion.button>
            </form>
          </motion.div>

          {/* Informations de contact */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-gradient-to-br from-primary-blue/20 to-primary-blue/5 border-2 border-primary-blue/30 rounded-2xl p-6 backdrop-blur-sm shadow-xl"
            >
              <div className="w-14 h-14 bg-gradient-to-r from-primary-blue to-primary-purple rounded-xl flex items-center justify-center mb-4">
                <MessageSquare className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Formulaire</h3>
              <p className="text-gray-400 text-sm">
                Utilisez le formulaire pour me contacter directement. Je réponds généralement sous 24-48h.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-gradient-to-br from-primary-orange/20 to-primary-orange/5 border-2 border-primary-orange/30 rounded-2xl p-6 backdrop-blur-sm shadow-xl"
            >
              <div className="w-14 h-14 bg-gradient-to-r from-primary-orange to-primary-red rounded-xl flex items-center justify-center mb-4">
                <Mail className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Réseaux sociaux</h3>
              <p className="text-gray-400 text-sm mb-4">
                Retrouvez-moi sur toutes mes plateformes
              </p>
              <div className="grid grid-cols-2 gap-3">
                {socialLinks.map((social) => (
                  <motion.a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`px-4 py-3 bg-gradient-to-r ${social.color} ${social.hoverColor} text-white rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 text-sm font-medium`}
                  >
                    <social.icon className="w-4 h-4" />
                    {social.name}
                  </motion.a>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 }}
              className="bg-gradient-to-br from-primary-purple/20 to-primary-purple/5 border-2 border-primary-purple/30 rounded-2xl p-6 backdrop-blur-sm shadow-xl"
            >
              <div className="w-14 h-14 bg-gradient-to-r from-primary-purple to-primary-blue rounded-xl flex items-center justify-center mb-4">
                <Twitch className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Twitch</h3>
              <p className="text-gray-400 text-sm mb-4">
                Rejoignez-moi en direct sur Twitch pour discuter en temps réel !
              </p>
              <Link href="https://www.twitch.tv/maxenvrai_" target="_blank" rel="noopener noreferrer">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full px-4 py-3 bg-gradient-to-r from-primary-red to-primary-red/80 hover:from-primary-red/80 hover:to-primary-red/60 text-white rounded-xl transition-all shadow-lg font-medium"
                >
                  Voir le stream
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </main>
  )
}
