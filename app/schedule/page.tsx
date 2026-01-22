'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Clock, Gamepad2, Radio, Sparkles } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, query, orderBy } from 'firebase/firestore'

interface ScheduleItem {
  id?: string
  day: string
  time: string
  game: string
  description: string
  order?: number
}

const dayOrder = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']

export default function SchedulePage() {
  const [schedule, setSchedule] = useState<ScheduleItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSchedule()
  }, [])

  const fetchSchedule = async () => {
    if (!db) {
      setSchedule([
        {
          day: 'Lundi',
          time: '20:00 - 23:00',
          game: 'Gaming Varié',
          description: 'Session gaming avec la communauté',
        },
        {
          day: 'Mercredi',
          time: '20:00 - 23:00',
          game: 'Gaming Varié',
          description: 'Stream interactif et fun',
        },
        {
          day: 'Vendredi',
          time: '20:00 - 00:00',
          game: 'Gaming Varié',
          description: 'Weekend gaming spécial',
        },
        {
          day: 'Dimanche',
          time: '18:00 - 22:00',
          game: 'Gaming Varié',
          description: 'Relax et gaming du dimanche',
        },
      ])
      setLoading(false)
      return
    }

    try {
      const scheduleRef = collection(db, 'schedule')
      const q = query(scheduleRef, orderBy('order', 'asc'))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as ScheduleItem[]

      if (data.length > 0) {
        setSchedule(data)
      } else {
        // Valeurs par défaut
        setSchedule([
          {
            day: 'Lundi',
            time: '20:00 - 23:00',
            game: 'Gaming Varié',
            description: 'Session gaming avec la communauté',
          },
          {
            day: 'Mercredi',
            time: '20:00 - 23:00',
            game: 'Gaming Varié',
            description: 'Stream interactif et fun',
          },
          {
            day: 'Vendredi',
            time: '20:00 - 00:00',
            game: 'Gaming Varié',
            description: 'Weekend gaming spécial',
          },
          {
            day: 'Dimanche',
            time: '18:00 - 22:00',
            game: 'Gaming Varié',
            description: 'Relax et gaming du dimanche',
          },
        ])
      }
    } catch (error) {
      console.error('Erreur lors de la récupération:', error)
    } finally {
      setLoading(false)
    }
  }

  const sortedSchedule = [...schedule].sort((a, b) => {
    const dayA = dayOrder.indexOf(a.day)
    const dayB = dayOrder.indexOf(b.day)
    if (dayA === -1) return 1
    if (dayB === -1) return -1
    return dayA - dayB
  })

  const getCurrentDay = () => {
    const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
    return days[new Date().getDay()]
  }

  const isToday = (day: string) => day === getCurrentDay()

  return (
    <main className="min-h-screen pt-20 pb-20 px-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-purple/10 via-primary-dark to-primary-blue/10" />
        <div className="absolute top-1/4 left-10 w-1 h-64 bg-primary-purple glow-blue animate-pulse-slow opacity-30" />
        <div className="absolute bottom-1/4 right-20 w-1 h-48 bg-primary-blue glow-blue animate-pulse-slow opacity-30" style={{ animationDelay: '1s' }} />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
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
              <Calendar className="w-10 h-10 text-white" />
            </motion.div>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-6xl font-bold text-white mb-4"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-purple via-primary-blue to-primary-orange">
              Planning des Streams
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-gray-400"
          >
            Ne manquez aucun stream ! Consultez le planning hebdomadaire
          </motion.p>
        </motion.div>

        {loading ? (
          <div className="text-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-16 h-16 border-4 border-primary-purple border-t-transparent rounded-full mx-auto"
            />
          </div>
        ) : sortedSchedule.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <Calendar className="w-24 h-24 mx-auto mb-6 text-gray-600 opacity-50" />
            <p className="text-gray-400 text-xl">Aucun planning disponible pour le moment</p>
          </motion.div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {sortedSchedule.map((item, index) => (
              <motion.div
                key={item.id || index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
                className={`relative bg-gradient-to-br from-primary-dark-gray/80 to-primary-dark/80 backdrop-blur-sm border-2 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all ${
                  isToday(item.day)
                    ? 'border-primary-orange/50 ring-4 ring-primary-orange/20 scale-105'
                    : 'border-primary-purple/30'
                }`}
              >
                {isToday(item.day) && (
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute -top-3 right-4 z-10"
                  >
                    <div className="px-4 py-2 bg-gradient-to-r from-primary-orange to-primary-red text-white text-xs font-bold rounded-full shadow-lg flex items-center gap-2">
                      <Radio className="w-4 h-4" />
                      AUJOURD'HUI
                    </div>
                  </motion.div>
                )}
                <div className="flex items-start gap-4">
                  <div className={`w-16 h-16 bg-gradient-to-r ${
                    isToday(item.day) ? 'from-primary-orange to-primary-red' : 'from-primary-purple to-primary-blue'
                  } rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg`}>
                    <Calendar className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className={`text-2xl font-bold ${
                        isToday(item.day) ? 'text-primary-orange' : 'text-white'
                      }`}>
                        {item.day}
                      </h3>
                      {isToday(item.day) && (
                        <Sparkles className="w-5 h-5 text-primary-orange" />
                      )}
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 text-gray-300">
                        <Clock className="w-5 h-5 text-primary-blue" />
                        <span className="font-medium">{item.time}</span>
                      </div>
                      <div className="flex items-center gap-3 text-gray-300">
                        <Gamepad2 className="w-5 h-5 text-primary-purple" />
                        <span className="font-medium">{item.game}</span>
                      </div>
                      <p className="text-gray-400 mt-4">{item.description}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="mt-12 bg-gradient-to-r from-primary-blue/20 to-primary-purple/20 border-2 border-primary-blue/30 rounded-2xl p-6 backdrop-blur-sm shadow-xl"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-primary-blue to-primary-purple rounded-xl flex items-center justify-center flex-shrink-0">
              <Radio className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-white font-bold text-lg mb-2">Note importante</h3>
              <p className="text-gray-300">
                Le planning peut être modifié en fonction des événements spéciaux. 
                Suivez les notifications pour être alerté des changements !
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  )
}
