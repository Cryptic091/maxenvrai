'use client'

import { motion } from 'framer-motion'
import { User, Gamepad2, Heart, Target, Award, Zap, Users, TrendingUp } from 'lucide-react'
import StreamStats from '@/components/StreamStats'
import Link from 'next/link'

const features = [
  {
    icon: Gamepad2,
    title: 'Gaming Passionné',
    description: 'Contenu gaming varié et divertissant pour tous les goûts',
    color: 'from-primary-blue to-primary-purple',
    bgColor: 'from-primary-blue/20 to-primary-purple/10',
  },
  {
    icon: Heart,
    title: 'Communauté Active',
    description: 'Une communauté accueillante et bienveillante',
    color: 'from-primary-red to-primary-orange',
    bgColor: 'from-primary-red/20 to-primary-orange/10',
  },
  {
    icon: Users,
    title: 'Interactivité',
    description: 'Streams interactifs avec participation de la communauté',
    color: 'from-primary-purple to-primary-blue',
    bgColor: 'from-primary-purple/20 to-primary-blue/10',
  },
  {
    icon: Target,
    title: 'Qualité',
    description: 'Du contenu de qualité avec une ambiance fun',
    color: 'from-primary-orange to-primary-red',
    bgColor: 'from-primary-orange/20 to-primary-red/10',
  },
]

const values = [
  {
    icon: Heart,
    title: 'Bienveillance',
    description: 'Respect et bienveillance envers tous',
    color: 'text-primary-red',
  },
  {
    icon: Award,
    title: 'Excellence',
    description: 'Toujours s\'améliorer et offrir le meilleur',
    color: 'text-primary-orange',
  },
  {
    icon: Zap,
    title: 'Fun',
    description: 'L\'amusement avant tout !',
    color: 'text-primary-blue',
  },
]

export default function AboutPage() {
  return (
    <main className="min-h-screen pt-20 pb-20 px-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-red/10 via-primary-dark to-primary-blue/10" />
        <div className="absolute top-1/4 left-10 w-1 h-64 bg-primary-red glow-red animate-pulse-slow opacity-30" />
        <div className="absolute top-1/3 right-20 w-1 h-48 bg-primary-blue glow-blue animate-pulse-slow opacity-30" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-1/4 left-1/4 w-1 h-32 bg-primary-orange glow-orange animate-pulse-slow opacity-30" style={{ animationDelay: '2s' }} />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-16 text-center"
        >
          <div className="inline-block mb-6">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-24 h-24 bg-gradient-to-r from-primary-red via-primary-blue to-primary-orange rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-primary-red/50"
            >
              <User className="w-12 h-12 text-white" />
            </motion.div>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-7xl font-bold text-white mb-6"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-red via-primary-blue to-primary-orange">
              À Propos de MaxenVrai
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed"
          >
            Bienvenue sur le site officiel ! Découvrez mes streams, ma communauté 
            et mon contenu gaming. Rejoignez l'aventure !
          </motion.p>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-white mb-8 text-center">Ce qui me définit</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                whileHover={{ y: -10, scale: 1.05 }}
                className={`bg-gradient-to-br ${feature.bgColor} border-2 border-primary-blue/30 rounded-2xl p-6 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all`}
              >
                <div className={`w-16 h-16 bg-gradient-to-r ${feature.color} rounded-2xl flex items-center justify-center mb-4 shadow-lg`}>
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-white font-bold text-lg mb-2">{feature.title}</h3>
                <p className="text-gray-300 text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Values */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-white mb-8 text-center">Mes Valeurs</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1 + index * 0.1 }}
                whileHover={{ scale: 1.05, rotate: 2 }}
                className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-2xl p-8 text-center backdrop-blur-sm shadow-xl"
              >
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: index * 0.5 }}
                  className="inline-block mb-4"
                >
                  <value.icon className={`w-12 h-12 ${value.color} mx-auto`} />
                </motion.div>
                <h3 className="text-white font-bold text-xl mb-3">{value.title}</h3>
                <p className="text-gray-300">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
        >
          <StreamStats />
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3 }}
          className="mt-16 bg-gradient-to-r from-primary-red/20 via-primary-blue/20 to-primary-orange/20 border-2 border-primary-blue/30 rounded-2xl p-10 text-center backdrop-blur-sm shadow-xl"
        >
          <h3 className="text-white font-bold text-3xl mb-4">Rejoignez l&apos;aventure !</h3>
          <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
            Suivez les streams, participez à la communauté et partagez des moments inoubliables !
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="https://www.twitch.tv/maxenvrai_" target="_blank" rel="noopener noreferrer">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 bg-gradient-to-r from-primary-red to-primary-blue hover:from-primary-red/80 hover:to-primary-blue/80 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-xl"
              >
                Suivre sur Twitch
              </motion.button>
            </Link>
            <Link href="/community">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 bg-transparent border-2 border-primary-blue text-primary-blue hover:bg-primary-blue/10 font-bold rounded-xl transition-all"
              >
                Rejoindre la Communauté
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </div>
    </main>
  )
}
