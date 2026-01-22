'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HelpCircle, ChevronDown, Search, MessageSquare, Sparkles, ArrowRight } from 'lucide-react'
import Link from 'next/link'

interface FAQItem {
  id: string
  question: string
  answer: string
  category: string
}

const faqData: FAQItem[] = [
  {
    id: '1',
    question: 'Comment suivre les streams en direct ?',
    answer: 'Vous pouvez suivre les streams en direct sur Twitch à l\'adresse twitch.tv/maxenvrai_. Le site affiche automatiquement le stream en direct sur la page d\'accueil quand il est en ligne.',
    category: 'Streams'
  },
  {
    id: '2',
    question: 'Quels jeux sont joués ?',
    answer: 'Je joue à une variété de jeux, principalement des FPS, des jeux de stratégie et des jeux indépendants. Consultez la page "Jeux" pour voir la liste complète et les statistiques.',
    category: 'Jeux'
  },
  {
    id: '3',
    question: 'Comment rejoindre la communauté Discord ?',
    answer: 'Rejoignez notre serveur Discord en utilisant le lien disponible dans votre profil utilisateur ou contactez-moi directement via le formulaire de contact.',
    category: 'Communauté'
  },
  {
    id: '4',
    question: 'Puis-je faire une commande de stream ?',
    answer: 'Oui ! Consultez la page "Commandes" pour voir les options disponibles et les tarifs. Vous pouvez également me contacter directement pour discuter de votre projet.',
    category: 'Commandes'
  },
  {
    id: '5',
    question: 'Comment devenir supporter ?',
    answer: 'Vous pouvez devenir supporter via différentes méthodes : abonnement Twitch, don, ou participation active à la communauté. Consultez la page Communauté pour plus d\'informations.',
    category: 'Support'
  },
  {
    id: '6',
    question: 'Quand sont les prochains streams ?',
    answer: 'Le planning des streams est disponible sur la page "Planning". Les horaires peuvent varier, alors n\'hésitez pas à activer les notifications pour être alerté des prochains streams.',
    category: 'Streams'
  },
]

const categories = ['Tous', 'Streams', 'Jeux', 'Communauté', 'Commandes', 'Support']

export default function FAQPage() {
  const [openItems, setOpenItems] = useState<string[]>([])
  const [selectedCategory, setSelectedCategory] = useState('Tous')
  const [searchTerm, setSearchTerm] = useState('')

  const toggleItem = (id: string) => {
    setOpenItems(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }

  const filteredFAQs = faqData.filter(faq => {
    const matchesCategory = selectedCategory === 'Tous' || faq.category === selectedCategory
    const matchesSearch = searchTerm === '' ||
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesSearch
  })

  return (
    <main className="min-h-screen pt-20 pb-20 px-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-blue/10 via-primary-dark to-primary-purple/10" />
        <div className="absolute top-1/4 left-10 w-1 h-64 bg-primary-blue glow-blue animate-pulse-slow opacity-30" />
        <div className="absolute bottom-1/4 right-20 w-1 h-48 bg-primary-purple glow-blue animate-pulse-slow opacity-30" style={{ animationDelay: '1s' }} />
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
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
              className="w-20 h-20 bg-gradient-to-r from-primary-blue to-primary-purple rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-blue/50"
            >
              <HelpCircle className="w-10 h-10 text-white" />
            </motion.div>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-6xl font-bold text-white mb-4"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-blue via-primary-purple to-primary-orange">
              FAQ
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-gray-400"
          >
            Trouvez les réponses à vos questions
          </motion.p>
        </motion.div>

        {/* Recherche */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-6"
        >
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary-blue transition-colors" />
            <input
              type="text"
              placeholder="Rechercher dans la FAQ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-primary-dark/80 backdrop-blur-sm border-2 border-primary-dark-gray rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-blue focus:border-primary-blue transition-all"
            />
          </div>
        </motion.div>

        {/* Catégories */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mb-8 flex flex-wrap gap-3"
        >
          {categories.map((cat) => (
            <motion.button
              key={cat}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2.5 rounded-xl transition-all font-medium ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-primary-blue to-primary-purple text-white shadow-lg shadow-primary-blue/50'
                  : 'bg-primary-dark-gray text-gray-400 hover:text-white border-2 border-primary-dark-gray hover:border-primary-blue/30'
              }`}
            >
              {cat}
            </motion.button>
          ))}
        </motion.div>

        {/* Liste des questions */}
        <div className="space-y-4 mb-12">
          {filteredFAQs.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-20"
            >
              <MessageSquare className="w-24 h-24 mx-auto mb-6 text-gray-600 opacity-50" />
              <p className="text-gray-400 text-xl">Aucune question trouvée</p>
            </motion.div>
          ) : (
            filteredFAQs.map((faq, index) => (
              <motion.div
                key={faq.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ x: 5 }}
                className="group bg-gradient-to-r from-primary-dark-gray/80 to-primary-dark/80 backdrop-blur-sm border-2 border-primary-blue/30 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl hover:shadow-primary-blue/20 transition-all"
              >
                <button
                  onClick={() => toggleItem(faq.id)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-primary-dark-gray/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="px-3 py-1 bg-primary-blue/20 text-primary-blue rounded-lg text-xs font-medium border border-primary-blue/30 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        {faq.category}
                      </span>
                    </div>
                    <h3 className="text-white font-bold text-lg group-hover:text-primary-blue transition-colors">
                      {faq.question}
                    </h3>
                  </div>
                  <motion.div
                    animate={{ rotate: openItems.includes(faq.id) ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ChevronDown className="w-6 h-6 text-gray-400" />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {openItems.includes(faq.id) && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 py-5 text-gray-300 border-t border-primary-dark-gray bg-primary-dark/50">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))
          )}
        </div>

        {/* Contact */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-gradient-to-r from-primary-orange/20 to-primary-red/20 border-2 border-primary-orange/30 rounded-2xl p-8 text-center backdrop-blur-sm shadow-xl"
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-block mb-4"
          >
            <MessageSquare className="w-12 h-12 text-primary-orange" />
          </motion.div>
          <h3 className="text-white font-bold text-2xl mb-2">Vous ne trouvez pas votre réponse ?</h3>
          <p className="text-gray-300 mb-6">N&apos;hésitez pas à nous contacter directement</p>
          <Link href="/contact">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-primary-orange to-primary-red hover:from-primary-orange/80 hover:to-primary-red/80 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-xl"
            >
              Nous contacter
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </main>
  )
}
