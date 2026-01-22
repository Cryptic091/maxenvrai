'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ShoppingCart, DollarSign, CheckCircle, Clock, Mail, Sparkles, ArrowRight, Zap } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, query, orderBy } from 'firebase/firestore'
import Link from 'next/link'

interface Command {
  id: string
  name: string
  description: string
  price: number
  duration?: string
  features: string[]
  popular?: boolean
}

export default function CommandsPage() {
  const [commands, setCommands] = useState<Command[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCommands()
  }, [])

  const fetchCommands = async () => {
    if (!db) return

    try {
      const commandsRef = collection(db, 'commands')
      const q = query(commandsRef, orderBy('price', 'asc'))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Command[]

      setCommands(data)
    } catch (error) {
      console.error('Erreur lors de la récupération:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen pt-20 pb-20 px-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-orange/10 via-primary-dark to-primary-red/10" />
        <div className="absolute top-1/4 left-10 w-1 h-64 bg-primary-orange glow-red animate-pulse-slow opacity-30" />
        <div className="absolute bottom-1/4 right-20 w-1 h-48 bg-primary-red glow-red animate-pulse-slow opacity-30" style={{ animationDelay: '1s' }} />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <div className="inline-block mb-4">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-20 h-20 bg-gradient-to-r from-primary-orange to-primary-red rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-orange/50"
            >
              <ShoppingCart className="w-10 h-10 text-white" />
            </motion.div>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-6xl font-bold text-white mb-4"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-orange via-primary-red to-primary-purple">
              Commandes de Stream
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-gray-400"
          >
            Commandez votre stream personnalisé
          </motion.p>
        </motion.div>

        {loading ? (
          <div className="text-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-16 h-16 border-4 border-primary-orange border-t-transparent rounded-full mx-auto"
            />
          </div>
        ) : commands.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <ShoppingCart className="w-24 h-24 mx-auto mb-6 text-gray-600 opacity-50" />
            <p className="text-gray-400 text-xl">Aucune commande disponible pour le moment</p>
          </motion.div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {commands.map((command, index) => (
              <motion.div
                key={command.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, type: 'spring' }}
                whileHover={{ y: -10, scale: 1.02 }}
                className={`group relative bg-gradient-to-br from-primary-dark-gray/80 to-primary-dark/80 backdrop-blur-sm border-2 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all ${
                  command.popular
                    ? 'border-primary-orange/50 scale-105 ring-4 ring-primary-orange/20'
                    : 'border-primary-blue/30'
                }`}
              >
                {command.popular && (
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute -top-4 left-1/2 transform -translate-x-1/2 px-6 py-2 bg-gradient-to-r from-primary-orange to-primary-red text-white text-xs font-bold rounded-full shadow-lg flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    POPULAIRE
                  </motion.div>
                )}
                <div className="mb-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-primary-orange to-primary-red rounded-2xl flex items-center justify-center mb-4 shadow-lg">
                    <Zap className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-primary-orange transition-colors">
                    {command.name}
                  </h3>
                  <p className="text-gray-400 text-sm">{command.description}</p>
                </div>
                <div className="mb-6">
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-4xl font-bold text-white">{command.price}€</span>
                    {command.duration && (
                      <span className="text-gray-400 text-sm">/ {command.duration}</span>
                    )}
                  </div>
                </div>
                <ul className="space-y-3 mb-8">
                  {command.features.map((feature, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 + i * 0.05 }}
                      className="flex items-center gap-3 text-sm text-gray-300"
                    >
                      <div className="w-6 h-6 bg-green-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                      </div>
                      {feature}
                    </motion.li>
                  ))}
                </ul>
                <Link href="/contact">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full px-6 py-4 bg-gradient-to-r from-primary-red via-primary-orange to-primary-red hover:from-primary-red/80 hover:via-primary-orange/80 hover:to-primary-red/80 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                  >
                    Commander
                    <ArrowRight className="w-5 h-5" />
                  </motion.button>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        {/* Info supplémentaire */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-gradient-to-r from-primary-blue/20 to-primary-purple/20 border-2 border-primary-blue/30 rounded-2xl p-8 backdrop-blur-sm shadow-xl"
        >
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-gradient-to-r from-primary-blue to-primary-purple rounded-xl flex items-center justify-center flex-shrink-0">
              <Mail className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-white font-bold text-xl mb-2">Besoin d&apos;une commande personnalisée ?</h3>
              <p className="text-gray-300 mb-6">
                Contactez-moi directement via le formulaire de contact pour discuter de votre projet sur mesure.
              </p>
              <Link href="/contact">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-3 bg-gradient-to-r from-primary-blue to-primary-purple hover:from-primary-blue/80 hover:to-primary-purple/80 text-white font-bold rounded-xl transition-all shadow-lg flex items-center gap-2"
                >
                  Nous contacter
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  )
}
