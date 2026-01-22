'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import AdminRoute from '@/components/AdminRoute'
import Link from 'next/link'
import {
  Users, Calendar, MessageSquare, BarChart3, Settings,
  Mail, Clock, Shield, Activity, RefreshCw,
  Video, Newspaper, Gamepad2, Image as ImageIcon, ShoppingCart,
  Link2, Heart, Database, AlertCircle,
  Plus, Eye
} from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, query, orderBy } from 'firebase/firestore'

interface Stats {
  totalUsers: number
  totalMessages: number
  totalScheduleItems: number
  recentUsers: number
  totalClips: number
  totalNews: number
  totalGames: number
  totalGallery: number
  totalCommands: number
  totalPartners: number
  totalSupporters: number
  unreadMessages: number
}

interface RecentActivity {
  type: 'user' | 'message' | 'schedule' | 'clip' | 'news'
  action: string
  timestamp: Date
  user?: string
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalMessages: 0,
    totalScheduleItems: 0,
    recentUsers: 0,
    totalClips: 0,
    totalNews: 0,
    totalGames: 0,
    totalGallery: 0,
    totalCommands: 0,
    totalPartners: 0,
    totalSupporters: 0,
    unreadMessages: 0,
  })
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])

  const fetchStats = async () => {
    if (!db) return

    try {
      // Utilisateurs
      const usersRef = collection(db, 'users')
      const usersSnapshot = await getDocs(usersRef)
      const totalUsers = usersSnapshot.size
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
      const recentUsers = usersSnapshot.docs.filter(doc => {
        const data = doc.data()
        if (data.createdAt) {
          const createdAt = data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt)
          return createdAt > sevenDaysAgo
        }
        return false
      }).length

      // Messages
      const messagesRef = collection(db, 'contacts')
      const messagesSnapshot = await getDocs(messagesRef)
      const totalMessages = messagesSnapshot.size
      const unreadMessages = messagesSnapshot.docs.filter(doc => !doc.data().read).length

      // Planning
      const scheduleRef = collection(db, 'schedule')
      const scheduleSnapshot = await getDocs(scheduleRef)
      const totalScheduleItems = scheduleSnapshot.size

      // Clips
      const clipsRef = collection(db, 'clips')
      const clipsSnapshot = await getDocs(clipsRef)
      const totalClips = clipsSnapshot.size

      // Actualités
      const newsRef = collection(db, 'news')
      const newsSnapshot = await getDocs(newsRef)
      const totalNews = newsSnapshot.size

      // Jeux
      const gamesRef = collection(db, 'games')
      const gamesSnapshot = await getDocs(gamesRef)
      const totalGames = gamesSnapshot.size

      // Galerie
      const galleryRef = collection(db, 'gallery')
      const gallerySnapshot = await getDocs(galleryRef)
      const totalGallery = gallerySnapshot.size

      // Commandes
      const commandsRef = collection(db, 'commands')
      const commandsSnapshot = await getDocs(commandsRef)
      const totalCommands = commandsSnapshot.size

      // Partenaires
      const partnersRef = collection(db, 'partners')
      const partnersSnapshot = await getDocs(partnersRef)
      const totalPartners = partnersSnapshot.size

      // Supporters
      const supportersRef = collection(db, 'supporters')
      const supportersSnapshot = await getDocs(supportersRef)
      const totalSupporters = supportersSnapshot.size

      setStats({
        totalUsers,
        totalMessages,
        totalScheduleItems,
        recentUsers,
        totalClips,
        totalNews,
        totalGames,
        totalGallery,
        totalCommands,
        totalPartners,
        totalSupporters,
        unreadMessages,
      })

      // Activité récente
      const activities: RecentActivity[] = []
      
      // Derniers utilisateurs
      const recentUsersDocs = usersSnapshot.docs
        .filter(doc => {
          const data = doc.data()
          if (data.createdAt) {
            const createdAt = data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt)
            return createdAt > new Date(Date.now() - 24 * 60 * 60 * 1000)
          }
          return false
        })
        .slice(0, 3)
      
      recentUsersDocs.forEach(doc => {
        const data = doc.data()
        activities.push({
          type: 'user',
          action: `Nouvel utilisateur: ${data.displayName || data.email}`,
          timestamp: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
          user: data.displayName || data.email,
        })
      })

      // Derniers messages non lus
      const unreadMessagesDocs = messagesSnapshot.docs
        .filter(doc => !doc.data().read)
        .slice(0, 3)
      
      unreadMessagesDocs.forEach(doc => {
        const data = doc.data()
        activities.push({
          type: 'message',
          action: `Nouveau message de ${data.name}`,
          timestamp: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
          user: data.name,
        })
      })

      activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      setRecentActivity(activities.slice(0, 5))

      setLastUpdate(new Date())
    } catch (error: any) {
      console.error('Erreur lors de la récupération des stats:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  const adminCards = [
    {
      title: 'Utilisateurs',
      value: stats.totalUsers,
      subtitle: `${stats.recentUsers} nouveaux cette semaine`,
      icon: <Users className="w-6 h-6" />,
      color: 'text-primary-blue',
      bgColor: 'bg-primary-blue/10',
      borderColor: 'border-primary-blue',
      href: '/admin/users',
      badge: stats.recentUsers > 0 ? stats.recentUsers : undefined,
    },
    {
      title: 'Messages',
      value: stats.totalMessages,
      subtitle: `${stats.unreadMessages} non lus`,
      icon: <MessageSquare className="w-6 h-6" />,
      color: 'text-primary-orange',
      bgColor: 'bg-primary-orange/10',
      borderColor: 'border-primary-orange',
      href: '/admin/messages',
      badge: stats.unreadMessages > 0 ? stats.unreadMessages : undefined,
    },
    {
      title: 'Planning',
      value: stats.totalScheduleItems,
      subtitle: 'Événements programmés',
      icon: <Calendar className="w-6 h-6" />,
      color: 'text-primary-purple',
      bgColor: 'bg-primary-purple/10',
      borderColor: 'border-primary-purple',
      href: '/admin/schedule',
    },
    {
      title: 'Statistiques',
      value: 'Gérer',
      subtitle: 'Stats du streamer',
      icon: <BarChart3 className="w-6 h-6" />,
      color: 'text-primary-red',
      bgColor: 'bg-primary-red/10',
      borderColor: 'border-primary-red',
      href: '/admin/stats',
    },
  ]

  const contentCards = [
    {
      title: 'Clips',
      value: stats.totalClips,
      icon: <Video className="w-5 h-5" />,
      color: 'border-primary-red',
      href: '/admin/clips',
    },
    {
      title: 'Actualités',
      value: stats.totalNews,
      icon: <Newspaper className="w-5 h-5" />,
      color: 'border-primary-orange',
      href: '/admin/news',
    },
    {
      title: 'Jeux',
      value: stats.totalGames,
      icon: <Gamepad2 className="w-5 h-5" />,
      color: 'border-primary-purple',
      href: '/admin/games',
    },
    {
      title: 'Galerie',
      value: stats.totalGallery,
      icon: <ImageIcon className="w-5 h-5" />,
      color: 'border-primary-blue',
      href: '/admin/gallery',
    },
    {
      title: 'Commandes',
      value: stats.totalCommands,
      icon: <ShoppingCart className="w-5 h-5" />,
      color: 'border-primary-orange',
      href: '/admin/commands',
    },
    {
      title: 'Partenaires',
      value: stats.totalPartners,
      icon: <Link2 className="w-5 h-5" />,
      color: 'border-primary-red',
      href: '/admin/partners',
    },
    {
      title: 'Supporters',
      value: stats.totalSupporters,
      icon: <Heart className="w-5 h-5" />,
      color: 'border-primary-red',
      href: '/admin/supporters',
    },
  ]

  const quickActions = [
    {
      title: 'Gérer les utilisateurs',
      description: 'Voir et modifier les utilisateurs',
      icon: <Users className="w-5 h-5" />,
      href: '/admin/users',
      color: 'border-primary-blue',
      action: 'Gérer',
    },
    {
      title: 'Répondre aux messages',
      description: `${stats.unreadMessages} message(s) non lu(s)`,
      icon: <Mail className="w-5 h-5" />,
      href: '/admin/messages',
      color: 'border-primary-orange',
      action: 'Voir',
      urgent: stats.unreadMessages > 0,
    },
    {
      title: 'Gérer le planning',
      description: 'Ajouter/modifier les streams',
      icon: <Calendar className="w-5 h-5" />,
      href: '/admin/schedule',
      color: 'border-primary-purple',
      action: 'Gérer',
    },
    {
      title: 'Rôles & Permissions',
      description: 'Gérer les rôles et permissions',
      icon: <Shield className="w-5 h-5" />,
      href: '/admin/roles',
      color: 'border-primary-purple',
      action: 'Gérer',
    },
    {
      title: 'Paramètres',
      description: 'Configuration du site',
      icon: <Settings className="w-5 h-5" />,
      href: '/admin/settings',
      color: 'border-primary-red',
      action: 'Configurer',
    },
    {
      title: 'Ajouter un clip',
      description: 'Créer un nouveau clip',
      icon: <Plus className="w-5 h-5" />,
      href: '/admin/clips?action=create',
      color: 'border-primary-red',
      action: 'Créer',
    },
  ]

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'user': return <Users className="w-5 h-5 text-primary-blue" />
      case 'message': return <MessageSquare className="w-5 h-5 text-primary-orange" />
      case 'schedule': return <Calendar className="w-5 h-5 text-primary-purple" />
      case 'clip': return <Video className="w-5 h-5 text-primary-red" />
      case 'news': return <Newspaper className="w-5 h-5 text-primary-orange" />
      default: return <Activity className="w-5 h-5 text-gray-400" />
    }
  }

  return (
    <AdminRoute>
      <main className="min-h-screen pb-20 px-4 relative overflow-hidden">
        {/* Background effects */}
        <div className="fixed inset-0 -z-10">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-red/5 via-primary-dark to-primary-blue/5" />
        </div>

        <div className="max-w-7xl mx-auto pt-8 relative z-10">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-4xl md:text-5xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-primary-red via-primary-blue to-primary-orange">
                  Panel Administrateur
                </h1>
                <p className="text-gray-400">Bienvenue, {user?.displayName || user?.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setLoading(true)
                    fetchStats()
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-primary-dark-gray hover:bg-primary-dark-gray/80 text-gray-300 rounded-xl transition-colors border border-primary-dark-gray"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  Actualiser
                </motion.button>
                <div className="flex items-center gap-2 px-4 py-2 bg-primary-blue/10 border border-primary-blue/30 rounded-xl">
                  <Shield className="w-5 h-5 text-primary-blue" />
                  <span className="text-primary-blue font-medium">Admin</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4 mt-4">
              <p className="text-sm text-gray-500">
                Dernière mise à jour : {lastUpdate.toLocaleTimeString('fr-FR')}
              </p>
              {stats.unreadMessages > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="px-3 py-1 bg-primary-orange/20 text-primary-orange rounded-full text-xs font-medium flex items-center gap-1 border border-primary-orange/30"
                >
                  <AlertCircle className="w-3 h-3" />
                  {stats.unreadMessages} message(s) non lu(s)
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {adminCards.map((card, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
              >
                <Link href={card.href}>
                  <div className={`${card.bgColor} ${card.borderColor} border-2 rounded-2xl p-6 hover:shadow-xl transition-all cursor-pointer relative overflow-hidden`}>
                    {card.badge && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-3 right-3 w-6 h-6 bg-primary-orange rounded-full flex items-center justify-center text-white text-xs font-bold"
                      >
                        {card.badge}
                      </motion.div>
                    )}
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-gray-400 text-sm font-medium">{card.title}</h3>
                      <div className={card.color}>{card.icon}</div>
                    </div>
                    <p className={`text-3xl font-bold ${card.color} mb-1`}>{card.value}</p>
                    <p className="text-gray-500 text-xs">{card.subtitle}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Content Management */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-2xl p-6 mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Database className="w-6 h-6 text-primary-blue" />
                Gestion du Contenu
              </h2>
              <Link
                href="/admin/content"
                className="text-sm text-primary-blue hover:text-primary-blue/80 transition-colors flex items-center gap-1"
              >
                Voir tout
                <Eye className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
              {contentCards.map((card, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.05 }}
                  whileHover={{ scale: 1.05 }}
                >
                  <Link href={card.href}>
                    <div className={`bg-primary-dark border-2 ${card.color} rounded-xl p-4 hover:shadow-lg transition-all cursor-pointer text-center`}>
                      <div className="flex justify-center mb-2 text-primary-blue">
                        {card.icon}
                      </div>
                      <div className="text-2xl font-bold text-white mb-1">{card.value}</div>
                      <div className="text-xs text-gray-400">{card.title}</div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-2xl p-6 mb-8"
          >
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Activity className="w-6 h-6 text-primary-blue" />
              Actions rapides
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {quickActions.map((action, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.05 }}
                  whileHover={{ x: 5, scale: 1.02 }}
                >
                  <Link href={action.href}>
                    <div className={`bg-primary-dark border-2 ${action.color} rounded-xl p-5 hover:shadow-xl transition-all cursor-pointer ${action.urgent ? 'ring-2 ring-primary-orange' : ''}`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="text-primary-blue">{action.icon}</div>
                          <h3 className="font-bold text-white">{action.title}</h3>
                        </div>
                        {action.urgent && (
                          <span className="px-2 py-1 bg-primary-orange/20 text-primary-orange rounded text-xs font-medium">
                            Urgent
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-400 ml-8 mb-3">{action.description}</p>
                      <div className="ml-8">
                        <span className="px-3 py-1 bg-primary-blue/10 text-primary-blue rounded-lg text-xs font-medium border border-primary-blue/30">
                          {action.action}
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-2xl p-6"
          >
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Clock className="w-6 h-6 text-primary-blue" />
              Activité récente
            </h2>
            {recentActivity.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                Aucune activité récente
              </div>
            ) : (
              <div className="space-y-3">
                {recentActivity.map((activity, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.9 + index * 0.1 }}
                    className="flex items-center gap-4 p-4 bg-primary-dark border border-primary-dark-gray rounded-xl hover:border-primary-blue/50 transition-colors"
                  >
                    <div className="w-10 h-10 bg-primary-blue/20 rounded-xl flex items-center justify-center">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-medium">{activity.action}</p>
                      <p className="text-sm text-gray-400">
                        {activity.timestamp.toLocaleString('fr-FR')}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </main>
    </AdminRoute>
  )
}
