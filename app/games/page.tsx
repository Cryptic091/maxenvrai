'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Gamepad2, Clock, TrendingUp, Trophy, Calendar, Zap, Flame } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, query, orderBy } from 'firebase/firestore'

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

export default function GamesPage() {
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchGames()
  }, [])

  const fetchGames = async () => {
    if (!db) return

    try {
      const gamesRef = collection(db, 'games')
      const snapshot = await getDocs(gamesRef)
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Game[]

      const sortedGames = data.sort((a, b) => {
        if (a.favorite && !b.favorite) return -1
        if (!a.favorite && b.favorite) return 1
        return (b.hoursPlayed || 0) - (a.hoursPlayed || 0)
      })

      setGames(sortedGames)
    } catch (error) {
      console.error('Erreur lors de la récupération:', error)
    } finally {
      setLoading(false)
    }
  }

  const totalHours = games.reduce((acc, game) => acc + (game.hoursPlayed || 0), 0)
  const totalStreams = games.reduce((acc, game) => acc + (game.streamsCount || 0), 0)

  return (
    <main className="min-h-screen pt-20 pb-20 px-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-purple/10 via-primary-dark to-primary-blue/10" />
        <div className="absolute top-1/4 left-10 w-1 h-64 bg-primary-purple glow-blue animate-pulse-slow opacity-30" />
        <div className="absolute bottom-1/4 right-20 w-1 h-48 bg-primary-blue glow-blue animate-pulse-slow opacity-30" style={{ animationDelay: '1s' }} />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <div className="inline-block mb-4">
            <motion.div
              initial={{ scale: 0, rotate: 180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-20 h-20 bg-gradient-to-r from-primary-purple to-primary-blue rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-purple/50"
            >
              <Gamepad2 className="w-10 h-10 text-white" />
            </motion.div>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-6xl font-bold text-white mb-4"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-purple via-primary-blue to-primary-orange">
              Jeux
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-gray-400"
          >
            Découvrez les jeux que je joue et mes statistiques
          </motion.p>
        </motion.div>

        {/* Stats globales */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid md:grid-cols-3 gap-6 mb-12"
        >
          <motion.div
            whileHover={{ scale: 1.05, y: -5 }}
            className="bg-gradient-to-br from-primary-purple/20 to-primary-purple/5 border-2 border-primary-purple/30 rounded-2xl p-6 backdrop-blur-sm shadow-xl"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="w-14 h-14 bg-gradient-to-r from-primary-purple to-primary-blue rounded-xl flex items-center justify-center">
                <Gamepad2 className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="text-gray-400 text-sm">Jeux joués</div>
                <div className="text-3xl font-bold text-white">{games.length}</div>
              </div>
            </div>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.05, y: -5 }}
            className="bg-gradient-to-br from-primary-blue/20 to-primary-blue/5 border-2 border-primary-blue/30 rounded-2xl p-6 backdrop-blur-sm shadow-xl"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="w-14 h-14 bg-gradient-to-r from-primary-blue to-primary-purple rounded-xl flex items-center justify-center">
                <Clock className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="text-gray-400 text-sm">Heures totales</div>
                <div className="text-3xl font-bold text-white">{totalHours}h</div>
              </div>
            </div>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.05, y: -5 }}
            className="bg-gradient-to-br from-primary-orange/20 to-primary-orange/5 border-2 border-primary-orange/30 rounded-2xl p-6 backdrop-blur-sm shadow-xl"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="w-14 h-14 bg-gradient-to-r from-primary-orange to-primary-red rounded-xl flex items-center justify-center">
                <TrendingUp className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="text-gray-400 text-sm">Streams</div>
                <div className="text-3xl font-bold text-white">{totalStreams}</div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Liste des jeux */}
        {loading ? (
          <div className="text-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-16 h-16 border-4 border-primary-purple border-t-transparent rounded-full mx-auto"
            />
          </div>
        ) : games.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <Gamepad2 className="w-24 h-24 mx-auto mb-6 text-gray-600 opacity-50" />
            <p className="text-gray-400 text-xl">Aucun jeu enregistré pour le moment</p>
          </motion.div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {games.map((game, index) => (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: index * 0.1, type: 'spring' }}
                whileHover={{ y: -10, scale: 1.02 }}
                className={`group relative bg-gradient-to-br from-primary-dark-gray/80 to-primary-dark/80 backdrop-blur-sm border-2 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all ${
                  game.favorite ? 'border-primary-orange/50 scale-105' : 'border-primary-purple/30'
                }`}
              >
                {game.favorite && (
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute top-3 right-3 z-20 w-10 h-10 bg-gradient-to-r from-primary-orange to-primary-red rounded-full flex items-center justify-center shadow-lg"
                  >
                    <Trophy className="w-5 h-5 text-white" />
                  </motion.div>
                )}
                {game.image ? (
                  <div className="aspect-video bg-primary-dark overflow-hidden relative">
                    <motion.img
                      src={game.image}
                      alt={game.name}
                      className="w-full h-full object-cover"
                      whileHover={{ scale: 1.15 }}
                      transition={{ duration: 0.3 }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  </div>
                ) : (
                  <div className="aspect-video bg-gradient-to-br from-primary-purple/20 via-primary-dark to-primary-blue/20 flex items-center justify-center relative">
                    <Gamepad2 className="w-20 h-20 text-gray-600" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  </div>
                )}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xl font-bold text-white group-hover:text-primary-purple transition-colors">
                      {game.name}
                    </h3>
                  </div>
                  {game.description && (
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">{game.description}</p>
                  )}
                  <div className="flex items-center gap-4 text-sm">
                    {game.hoursPlayed !== undefined && (
                      <span className="flex items-center gap-2 px-3 py-1 bg-primary-blue/20 text-primary-blue rounded-lg border border-primary-blue/30">
                        <Clock className="w-4 h-4" />
                        {game.hoursPlayed}h
                      </span>
                    )}
                    {game.streamsCount !== undefined && (
                      <span className="flex items-center gap-2 px-3 py-1 bg-primary-orange/20 text-primary-orange rounded-lg border border-primary-orange/30">
                        <Calendar className="w-4 h-4" />
                        {game.streamsCount}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
