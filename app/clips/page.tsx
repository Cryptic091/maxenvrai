'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Video, Play, Calendar, Eye, Heart, Filter, Search, Sparkles, TrendingUp } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, query, orderBy, where } from 'firebase/firestore'

interface Clip {
  id: string
  title: string
  thumbnail: string
  url: string
  game?: string
  views?: number
  likes?: number
  createdAt: any
  featured?: boolean
}

export default function ClipsPage() {
  const [clips, setClips] = useState<Clip[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'featured'>('all')
  const [searchTerm, setSearchTerm] = useState('')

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
      console.error('Erreur lors de la récupération des clips:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredClips = clips.filter((clip) => {
    const matchesFilter = filter === 'all' || clip.featured
    const matchesSearch = searchTerm === '' || 
      clip.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      clip.game?.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesFilter && matchesSearch
  })

  return (
    <main className="min-h-screen pt-20 pb-20 px-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-red/10 via-primary-dark to-primary-blue/10" />
        <div className="absolute top-1/4 left-10 w-1 h-64 bg-primary-red glow-red animate-pulse-slow opacity-30" />
        <div className="absolute top-1/3 right-20 w-1 h-48 bg-primary-blue glow-blue animate-pulse-slow opacity-30" style={{ animationDelay: '1s' }} />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <div className="inline-block mb-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-20 h-20 bg-gradient-to-r from-primary-red to-primary-blue rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-red/50"
            >
              <Video className="w-10 h-10 text-white" />
            </motion.div>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-6xl font-bold text-white mb-4"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-red via-primary-blue to-primary-orange">
              Clips & Highlights
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-gray-400"
          >
            Découvrez les meilleurs moments des streams
          </motion.p>
        </motion.div>

        {/* Stats rapides */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-3 gap-4 mb-8"
        >
          <div className="bg-gradient-to-br from-primary-red/20 to-primary-red/5 border-2 border-primary-red/30 rounded-xl p-4 text-center backdrop-blur-sm">
            <div className="text-2xl font-bold text-white">{clips.length}</div>
            <div className="text-sm text-gray-400">Clips</div>
          </div>
          <div className="bg-gradient-to-br from-primary-blue/20 to-primary-blue/5 border-2 border-primary-blue/30 rounded-xl p-4 text-center backdrop-blur-sm">
            <div className="text-2xl font-bold text-white">
              {clips.reduce((acc, c) => acc + (c.views || 0), 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-400">Vues totales</div>
          </div>
          <div className="bg-gradient-to-br from-primary-orange/20 to-primary-orange/5 border-2 border-primary-orange/30 rounded-xl p-4 text-center backdrop-blur-sm">
            <div className="text-2xl font-bold text-white">
              {clips.filter(c => c.featured).length}
            </div>
            <div className="text-sm text-gray-400">À la une</div>
          </div>
        </motion.div>

        {/* Filtres */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mb-8 space-y-4"
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative group">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary-red transition-colors" />
              <input
                type="text"
                placeholder="Rechercher un clip..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-primary-dark/80 backdrop-blur-sm border-2 border-primary-dark-gray rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-red focus:border-primary-red transition-all"
              />
            </div>
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setFilter('all')}
                className={`px-6 py-3 rounded-xl transition-all font-medium ${
                  filter === 'all'
                    ? 'bg-gradient-to-r from-primary-red to-primary-blue text-white shadow-lg shadow-primary-red/50'
                    : 'bg-primary-dark-gray text-gray-400 hover:text-white border-2 border-primary-dark-gray'
                }`}
              >
                Tous
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setFilter('featured')}
                className={`px-6 py-3 rounded-xl transition-all font-medium flex items-center gap-2 ${
                  filter === 'featured'
                    ? 'bg-gradient-to-r from-primary-orange to-primary-red text-white shadow-lg shadow-primary-orange/50'
                    : 'bg-primary-dark-gray text-gray-400 hover:text-white border-2 border-primary-dark-gray'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                À la une
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Grille de clips */}
        {loading ? (
          <div className="text-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-16 h-16 border-4 border-primary-red border-t-transparent rounded-full mx-auto"
            />
          </div>
        ) : filteredClips.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <Video className="w-24 h-24 mx-auto mb-6 text-gray-600 opacity-50" />
            <p className="text-gray-400 text-xl">Aucun clip disponible pour le moment</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClips.map((clip, index) => (
              <motion.div
                key={clip.id}
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: index * 0.1, type: 'spring' }}
                whileHover={{ y: -5 }}
                className="group relative bg-gradient-to-br from-primary-dark-gray/80 to-primary-dark/80 backdrop-blur-sm border-2 rounded-2xl overflow-hidden hover:border-primary-red/50 transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-primary-red/20"
              >
                {clip.featured && (
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className="absolute top-3 right-3 z-20 px-3 py-1 bg-gradient-to-r from-primary-orange to-primary-red text-white text-xs font-bold rounded-full shadow-lg flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    À LA UNE
                  </motion.div>
                )}
                <div className="relative aspect-video bg-primary-dark overflow-hidden">
                  {clip.thumbnail ? (
                    <motion.img
                      src={clip.thumbnail}
                      alt={clip.title}
                      className="w-full h-full object-cover"
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.3 }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-red/20 via-primary-dark to-primary-blue/20">
                      <Video className="w-20 h-20 text-gray-600" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <motion.div
                    initial={{ scale: 0 }}
                    whileHover={{ scale: 1.1 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <a
                      href={clip.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-20 h-20 bg-gradient-to-r from-primary-red to-primary-blue rounded-full flex items-center justify-center shadow-2xl transform scale-0 group-hover:scale-100 transition-transform duration-300 hover:rotate-90"
                    >
                      <Play className="w-10 h-10 text-white ml-1" />
                    </a>
                  </motion.div>
                </div>
                <div className="p-5">
                  <h3 className="text-white font-bold mb-3 line-clamp-2 group-hover:text-primary-blue transition-colors">
                    {clip.title}
                  </h3>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-4">
                      {clip.views !== undefined && (
                        <span className="flex items-center gap-1 text-gray-400">
                          <Eye className="w-4 h-4" />
                          {clip.views.toLocaleString()}
                        </span>
                      )}
                      {clip.likes !== undefined && (
                        <span className="flex items-center gap-1 text-gray-400">
                          <Heart className="w-4 h-4" />
                          {clip.likes}
                        </span>
                      )}
                    </div>
                    {clip.game && (
                      <span className="px-3 py-1 bg-primary-blue/20 text-primary-blue rounded-lg text-xs font-medium border border-primary-blue/30">
                        {clip.game}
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
