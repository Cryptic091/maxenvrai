'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Users, Eye, Clock, TrendingUp } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs } from 'firebase/firestore'

interface Stats {
  followers: number
  views: number
  hoursStreamed: number
  growth: number
}

export default function StreamStats() {
  const [stats, setStats] = useState<Stats>({
    followers: 0,
    views: 0,
    hoursStreamed: 0,
    growth: 0,
  })

  useEffect(() => {
    const fetchStats = async () => {
      if (!db) {
        // Valeurs par défaut si Firebase n'est pas configuré
        setStats({
          followers: 1250,
          views: 15000,
          hoursStreamed: 500,
          growth: 15,
        })
        return
      }

      try {
        const statsRef = collection(db, 'stats')
        const snapshot = await getDocs(statsRef)
        if (!snapshot.empty) {
          const data = snapshot.docs[0].data() as Stats
          setStats(data)
        } else {
          // Valeurs par défaut si aucune donnée dans Firebase
          setStats({
            followers: 1250,
            views: 15000,
            hoursStreamed: 500,
            growth: 15,
          })
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des stats:', error)
        // Valeurs par défaut en cas d'erreur
        setStats({
          followers: 1250,
          views: 15000,
          hoursStreamed: 500,
          growth: 15,
        })
      }
    }

    fetchStats()
  }, [])

  const statCards = [
    {
      icon: <Users className="w-6 h-6" />,
      label: 'Followers',
      value: stats.followers,
      color: 'text-primary-red',
      bgColor: 'bg-primary-red/10',
      borderColor: 'border-primary-red',
    },
    {
      icon: <Eye className="w-6 h-6" />,
      label: 'Vues Total',
      value: stats.views.toLocaleString(),
      color: 'text-primary-blue',
      bgColor: 'bg-primary-blue/10',
      borderColor: 'border-primary-blue',
    },
    {
      icon: <Clock className="w-6 h-6" />,
      label: 'Heures Streamées',
      value: stats.hoursStreamed,
      color: 'text-primary-orange',
      bgColor: 'bg-primary-orange/10',
      borderColor: 'border-primary-orange',
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      label: 'Croissance',
      value: `+${stats.growth}%`,
      color: 'text-primary-purple',
      bgColor: 'bg-primary-purple/10',
      borderColor: 'border-primary-purple',
    },
  ]

  return (
    <section className="py-20 px-4 bg-primary-dark-gray/50">
      <div className="max-w-6xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-5xl font-bold text-center mb-12 bg-clip-text text-transparent bg-gradient-to-r from-primary-red via-primary-blue to-primary-orange"
        >
          Statistiques
        </motion.h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`${stat.bgColor} ${stat.borderColor} border-2 rounded-xl p-6 text-center hover:scale-105 transition-transform duration-300`}
            >
              <div className={`${stat.color} mb-3 flex justify-center`}>
                {stat.icon}
              </div>
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 + 0.3 }}
                className={`text-3xl font-bold ${stat.color} mb-2`}
              >
                {stat.value}
              </motion.div>
              <div className="text-gray-400 text-sm">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
