'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Clock } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, query, orderBy } from 'firebase/firestore'

interface ScheduleItem {
  day: string
  time: string
  game: string
  description: string
}

export default function Schedule() {
  const [schedule, setSchedule] = useState<ScheduleItem[]>([])

  useEffect(() => {
    const fetchSchedule = async () => {
      if (!db) {
        // Valeurs par défaut si Firebase n'est pas configuré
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
        return
      }

      try {
        const scheduleRef = collection(db, 'schedule')
        const q = query(scheduleRef, orderBy('order', 'asc'))
        const snapshot = await getDocs(q)
        
        if (!snapshot.empty) {
          const data = snapshot.docs.map(doc => doc.data() as ScheduleItem)
          setSchedule(data)
        } else {
          // Horaires par défaut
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
        console.error('Erreur lors de la récupération du planning:', error)
        // Horaires par défaut en cas d'erreur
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
    }

    fetchSchedule()
  }, [])

  return (
    <section id="schedule" className="py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 text-primary-blue mb-4">
            <Calendar className="w-6 h-6" />
            <h2 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-red via-primary-blue to-primary-orange">
              Planning des Streams
            </h2>
          </div>
          <p className="text-gray-300 text-lg">
            Retrouve-moi en live selon le planning ci-dessous
          </p>
        </motion.div>

        <div className="space-y-4">
          {schedule.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-xl p-6 hover:border-primary-blue/60 transition-all duration-300 hover:scale-[1.02]"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-primary-blue/20 rounded-lg flex items-center justify-center border-2 border-primary-blue">
                    <span className="text-primary-blue font-bold text-lg">
                      {item.day.substring(0, 3)}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">{item.day}</h3>
                    <p className="text-gray-400">{item.game}</p>
                  </div>
                </div>
                <div className="flex flex-col md:items-end gap-2">
                  <div className="flex items-center gap-2 text-primary-orange">
                    <Clock className="w-4 h-4" />
                    <span className="font-semibold">{item.time}</span>
                  </div>
                  <p className="text-sm text-gray-400">{item.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-8 text-center"
        >
          <p className="text-gray-400 mb-4">
            Les horaires peuvent varier, suis-moi sur les réseaux pour être au courant !
          </p>
          <a
            href="https://www.twitch.tv/maxenvrai_"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-6 py-3 bg-primary-red hover:bg-primary-red/80 text-white font-bold rounded-lg transition-all duration-300 glow-red"
          >
            Suivre sur Twitch
          </a>
        </motion.div>
      </div>
    </section>
  )
}
