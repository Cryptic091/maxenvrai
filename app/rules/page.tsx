'use client'

import { motion } from 'framer-motion'
import { Shield, AlertCircle, Users, MessageSquare, Ban, Heart, CheckCircle, XCircle, Info } from 'lucide-react'

const rules = [
  {
    category: 'Respect',
    icon: Heart,
    color: 'from-primary-red to-primary-orange',
    bgColor: 'from-primary-red/20 to-primary-orange/10',
    borderColor: 'border-primary-red/50',
    items: [
      'Soyez respectueux envers tous les membres de la communauté',
      'Pas de harcèlement, d\'intimidation ou de comportement toxique',
      'Acceptez les différences et les opinions des autres',
      'Utilisez un langage approprié et courtois',
    ]
  },
  {
    category: 'Chat',
    icon: MessageSquare,
    color: 'from-primary-blue to-primary-purple',
    bgColor: 'from-primary-blue/20 to-primary-purple/10',
    borderColor: 'border-primary-blue/50',
    items: [
      'Pas de spam ou de messages répétitifs',
      'Pas de liens non autorisés ou de promotion',
      'Pas de langage offensant ou inapproprié',
      'Respectez les modérateurs et leurs décisions',
      'Évitez les messages en majuscules excessives',
    ]
  },
  {
    category: 'Contenu',
    icon: AlertCircle,
    color: 'from-primary-orange to-primary-red',
    bgColor: 'from-primary-orange/20 to-primary-red/10',
    borderColor: 'border-primary-orange/50',
    items: [
      'Pas de contenu NSFW ou inapproprié',
      'Pas de promotion non autorisée',
      'Pas de spoilers sans avertissement',
      'Respectez les droits d\'auteur',
      'Pas de contenu politique ou religieux controversé',
    ]
  },
  {
    category: 'Communauté',
    icon: Users,
    color: 'from-primary-purple to-primary-blue',
    bgColor: 'from-primary-purple/20 to-primary-blue/10',
    borderColor: 'border-primary-purple/50',
    items: [
      'Participez de manière constructive',
      'Aidez les nouveaux membres',
      'Partagez vos expériences de manière positive',
      'Respectez l\'ambiance générale du stream',
      'Encouragez la bienveillance et l\'entraide',
    ]
  },
]

const consequences = [
  { 
    level: 1, 
    action: 'Avertissement verbal', 
    description: 'Premier rappel des règles',
    color: 'from-yellow-500 to-yellow-600',
    icon: Info
  },
  { 
    level: 2, 
    action: 'Timeout (5-30 min)', 
    description: 'Temporairement exclu du chat',
    color: 'from-orange-500 to-orange-600',
    icon: AlertCircle
  },
  { 
    level: 3, 
    action: 'Ban temporaire (1-7 jours)', 
    description: 'Exclusion temporaire',
    color: 'from-red-500 to-red-600',
    icon: XCircle
  },
  { 
    level: 4, 
    action: 'Ban permanent', 
    description: 'Exclusion définitive',
    color: 'from-gray-700 to-gray-900',
    icon: Ban
  },
]

export default function RulesPage() {
  return (
    <main className="min-h-screen pt-20 pb-20 px-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-blue/10 via-primary-dark to-primary-purple/10" />
        <div className="absolute top-1/4 left-10 w-1 h-64 bg-primary-blue glow-blue animate-pulse-slow opacity-30" />
        <div className="absolute bottom-1/4 right-20 w-1 h-48 bg-primary-purple glow-blue animate-pulse-slow opacity-30" style={{ animationDelay: '1s' }} />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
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
              <Shield className="w-10 h-10 text-white" />
            </motion.div>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-6xl font-bold text-white mb-4"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-blue via-primary-purple to-primary-orange">
              Règles de la Communauté
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-gray-400"
          >
            Pour maintenir une communauté saine et agréable
          </motion.p>
        </motion.div>

        {/* Règles par catégorie */}
        <div className="space-y-6 mb-12">
          {rules.map((rule, index) => (
            <motion.div
              key={rule.category}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              whileHover={{ scale: 1.02, y: -5 }}
              className={`bg-gradient-to-br ${rule.bgColor} border-2 ${rule.borderColor} rounded-2xl p-8 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all`}
            >
              <div className="flex items-center gap-4 mb-6">
                <div className={`w-16 h-16 bg-gradient-to-r ${rule.color} rounded-2xl flex items-center justify-center shadow-lg`}>
                  <rule.icon className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-white">{rule.category}</h2>
              </div>
              <ul className="space-y-3">
                {rule.items.map((item, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 + i * 0.05 }}
                    className="flex items-start gap-4 text-gray-200 group"
                  >
                    <div className={`w-6 h-6 bg-gradient-to-r ${rule.color} rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform`}>
                      <CheckCircle className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-lg">{item}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Conséquences */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="bg-gradient-to-br from-primary-red/20 to-primary-red/5 border-2 border-primary-red/30 rounded-2xl p-8 mb-8 backdrop-blur-sm shadow-xl"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-r from-primary-red to-primary-orange rounded-2xl flex items-center justify-center shadow-lg">
              <Ban className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white">Conséquences</h2>
          </div>
          <p className="text-gray-300 mb-6 text-lg">
            Le non-respect des règles peut entraîner les actions suivantes :
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {consequences.map((consequence, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1 + index * 0.1 }}
                whileHover={{ scale: 1.05, x: 5 }}
                className={`bg-gradient-to-br ${consequence.color} border-2 border-white/20 rounded-xl p-5 backdrop-blur-sm shadow-lg`}
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                    <consequence.icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-8 h-8 bg-white/30 text-white rounded-full flex items-center justify-center font-bold text-sm">
                        {consequence.level}
                      </span>
                      <div className="text-white font-bold text-lg">{consequence.action}</div>
                    </div>
                    <div className="text-white/90 text-sm">{consequence.description}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Note finale */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4 }}
          className="bg-gradient-to-r from-primary-blue/20 to-primary-purple/20 border-2 border-primary-blue/30 rounded-2xl p-8 text-center backdrop-blur-sm shadow-xl"
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-block mb-4"
          >
            <Shield className="w-12 h-12 text-primary-blue" />
          </motion.div>
          <h3 className="text-white font-bold text-2xl mb-3">Ces règles sont là pour créer une expérience positive</h3>
          <p className="text-gray-300 text-lg mb-6">
            En cas de doute, n&apos;hésitez pas à contacter un modérateur ou utiliser le formulaire de contact.
          </p>
          <motion.a
            href="/contact"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-block px-8 py-3 bg-gradient-to-r from-primary-blue to-primary-purple hover:from-primary-blue/80 hover:to-primary-purple/80 text-white font-bold rounded-xl transition-all shadow-lg"
          >
            Nous contacter
          </motion.a>
        </motion.div>
      </div>
    </main>
  )
}
