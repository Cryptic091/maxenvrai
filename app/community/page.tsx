'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Users, Trophy, Crown, Star, TrendingUp, Award, Heart, MessageCircle, Zap, Flame } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore'

interface CommunityMember {
  id: string
  displayName: string
  twitchUsername?: string
  discordUsername?: string
  role: string
  points?: number
  level?: number
  badges?: string[]
  messagesCount?: number
  lastActive?: any
}

interface Supporter {
  id: string
  name: string
  tier: 'bronze' | 'silver' | 'gold' | 'platinum'
  amount?: number
  message?: string
}

export default function CommunityPage() {
  const [members, setMembers] = useState<CommunityMember[]>([])
  const [supporters, setSupporters] = useState<Supporter[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCommunityData()
  }, [])

  const fetchCommunityData = async () => {
    if (!db) return

    try {
      const usersRef = collection(db, 'users')
      const usersSnapshot = await getDocs(usersRef)
      const usersData = usersSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as CommunityMember[]

      const sortedMembers = usersData
        .filter(u => u.role === 'user')
        .sort((a, b) => (b.points || 0) - (a.points || 0))
        .slice(0, 50)

      setMembers(sortedMembers)

      const supportersRef = collection(db, 'supporters')
      const supportersSnapshot = await getDocs(query(supportersRef, orderBy('createdAt', 'desc')))
      const supportersData = supportersSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Supporter[]

      setSupporters(supportersData)
    } catch (error) {
      console.error('Erreur lors de la récupération:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'platinum': return 'from-gray-300 via-gray-400 to-gray-500'
      case 'gold': return 'from-yellow-400 via-yellow-500 to-yellow-600'
      case 'silver': return 'from-gray-300 via-gray-400 to-gray-500'
      case 'bronze': return 'from-orange-600 via-orange-700 to-orange-800'
      default: return 'from-gray-500 to-gray-700'
    }
  }

  const getLevel = (points: number = 0) => {
    return Math.floor(points / 100) + 1
  }

  return (
    <main className="min-h-screen pt-20 pb-20 px-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-blue/10 via-primary-dark to-primary-purple/10" />
        <div className="absolute top-1/4 left-10 w-1 h-64 bg-primary-blue glow-blue animate-pulse-slow opacity-30" />
        <div className="absolute bottom-1/4 right-20 w-1 h-48 bg-primary-purple glow-blue animate-pulse-slow opacity-30" style={{ animationDelay: '1s' }} />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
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
              className="w-20 h-20 bg-gradient-to-r from-primary-blue to-primary-purple rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-blue/50"
            >
              <Users className="w-10 h-10 text-white" />
            </motion.div>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-6xl font-bold text-white mb-4"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-blue via-primary-purple to-primary-orange">
              Communauté
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-gray-400"
          >
            Rejoignez notre communauté de gamers passionnés
          </motion.p>
        </motion.div>

        {/* Classement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-r from-primary-orange to-primary-red rounded-xl flex items-center justify-center">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white">Classement des Membres</h2>
          </div>
          <div className="grid gap-4">
            {loading ? (
              <div className="text-center py-12">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-12 h-12 border-4 border-primary-blue border-t-transparent rounded-full mx-auto"
                />
              </div>
            ) : members.length === 0 ? (
              <p className="text-gray-400 text-center py-12">Aucun membre pour le moment</p>
            ) : (
              members.slice(0, 10).map((member, index) => (
                <motion.div
                  key={member.id}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ x: 5, scale: 1.02 }}
                  className={`group relative bg-gradient-to-r ${
                    index === 0 ? 'from-yellow-500/20 to-yellow-600/10 border-yellow-500/50' :
                    index === 1 ? 'from-gray-400/20 to-gray-500/10 border-gray-400/50' :
                    index === 2 ? 'from-orange-600/20 to-orange-700/10 border-orange-600/50' :
                    'from-primary-dark-gray/80 to-primary-dark/80 border-primary-blue/30'
                  } border-2 rounded-2xl p-5 backdrop-blur-sm shadow-lg hover:shadow-2xl transition-all`}
                >
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      {index < 3 && (
                        <motion.div
                          animate={{ rotate: [0, 10, -10, 0] }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="absolute -top-2 -right-2"
                        >
                          {index === 0 ? <Crown className="w-8 h-8 text-yellow-400" /> :
                           index === 1 ? <Trophy className="w-8 h-8 text-gray-400" /> :
                           <Award className="w-8 h-8 text-orange-500" />}
                        </motion.div>
                      )}
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                        index === 0 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' :
                        index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-600' :
                        index === 2 ? 'bg-gradient-to-r from-orange-500 to-orange-700' :
                        'bg-gradient-to-r from-primary-blue to-primary-purple'
                      } shadow-lg`}>
                        <Users className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-xl font-bold text-white">{member.displayName || 'Anonyme'}</h3>
                        {index < 3 && (
                          <Flame className="w-5 h-5 text-primary-orange" />
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="px-3 py-1 bg-primary-blue/20 text-primary-blue rounded-lg border border-primary-blue/30 flex items-center gap-1">
                          <Star className="w-3 h-3" />
                          Niveau {getLevel(member.points)}
                        </span>
                        <span className="text-gray-400 flex items-center gap-1">
                          <TrendingUp className="w-4 h-4" />
                          {member.points || 0} points
                        </span>
                      </div>
                    </div>
                    {member.badges && member.badges.length > 0 && (
                      <div className="flex gap-2">
                        {member.badges.map((badge, i) => (
                          <motion.div
                            key={i}
                            whileHover={{ scale: 1.2, rotate: 10 }}
                            className="w-10 h-10 bg-gradient-to-r from-primary-orange to-primary-red rounded-full flex items-center justify-center shadow-lg"
                          >
                            <Award className="w-5 h-5 text-white" />
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>

        {/* Supporters */}
        {supporters.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mb-12"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-primary-red to-primary-orange rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-white">Nos Supporters</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {supporters.map((supporter, index) => (
                <motion.div
                  key={supporter.id}
                  initial={{ opacity: 0, scale: 0.8, rotateY: -90 }}
                  animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05, rotateY: 5 }}
                  className={`bg-gradient-to-br ${getTierColor(supporter.tier)} border-2 border-white/30 rounded-2xl p-6 text-center shadow-2xl backdrop-blur-sm relative overflow-hidden`}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
                  <div className="relative z-10">
                    <div className="text-white font-bold text-lg mb-1">{supporter.name}</div>
                    <div className="text-white/90 text-sm capitalize mb-3 font-medium">{supporter.tier}</div>
                    {supporter.message && (
                      <p className="text-white/80 text-xs italic">"{supporter.message}"</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Stats de la communauté */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="grid md:grid-cols-3 gap-6"
        >
          <motion.div
            whileHover={{ scale: 1.05, y: -5 }}
            className="bg-gradient-to-br from-primary-blue/20 to-primary-blue/5 border-2 border-primary-blue/30 rounded-2xl p-6 backdrop-blur-sm shadow-xl"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="w-14 h-14 bg-gradient-to-r from-primary-blue to-primary-purple rounded-xl flex items-center justify-center">
                <Users className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="text-gray-400 text-sm">Membres actifs</div>
                <div className="text-3xl font-bold text-white">{members.length}</div>
              </div>
            </div>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.05, y: -5 }}
            className="bg-gradient-to-br from-primary-orange/20 to-primary-orange/5 border-2 border-primary-orange/30 rounded-2xl p-6 backdrop-blur-sm shadow-xl"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="w-14 h-14 bg-gradient-to-r from-primary-orange to-primary-red rounded-xl flex items-center justify-center">
                <MessageCircle className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="text-gray-400 text-sm">Messages totaux</div>
                <div className="text-3xl font-bold text-white">
                  {members.reduce((acc, m) => acc + (m.messagesCount || 0), 0).toLocaleString()}
                </div>
              </div>
            </div>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.05, y: -5 }}
            className="bg-gradient-to-br from-primary-red/20 to-primary-red/5 border-2 border-primary-red/30 rounded-2xl p-6 backdrop-blur-sm shadow-xl"
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="w-14 h-14 bg-gradient-to-r from-primary-red to-primary-orange rounded-xl flex items-center justify-center">
                <Heart className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="text-gray-400 text-sm">Supporters</div>
                <div className="text-3xl font-bold text-white">{supporters.length}</div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </main>
  )
}
