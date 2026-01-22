'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link2, ExternalLink, Star, Sparkles, TrendingUp, Award } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, query, orderBy } from 'firebase/firestore'
import Link from 'next/link'

interface Partner {
  id: string
  name: string
  logo?: string
  description?: string
  website?: string
  type: 'sponsor' | 'partner' | 'affiliate'
  featured?: boolean
}

export default function PartnersPage() {
  const [partners, setPartners] = useState<Partner[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPartners()
  }, [])

  const fetchPartners = async () => {
    if (!db) return

    try {
      const partnersRef = collection(db, 'partners')
      const q = query(partnersRef, orderBy('featured', 'desc'))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Partner[]

      setPartners(data)
    } catch (error) {
      console.error('Erreur lors de la récupération:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'sponsor': return 'from-primary-red to-primary-orange'
      case 'partner': return 'from-primary-blue to-primary-purple'
      case 'affiliate': return 'from-primary-orange to-primary-red'
      default: return 'from-gray-500 to-gray-700'
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'sponsor': return 'Sponsor'
      case 'partner': return 'Partenaire'
      case 'affiliate': return 'Affilié'
      default: return type
    }
  }

  const stats = {
    total: partners.length,
    sponsors: partners.filter(p => p.type === 'sponsor').length,
    partners: partners.filter(p => p.type === 'partner').length,
    affiliates: partners.filter(p => p.type === 'affiliate').length,
  }

  return (
    <main className="min-h-screen pt-20 pb-20 px-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-orange/10 via-primary-dark to-primary-red/10" />
        <div className="absolute top-1/4 left-10 w-1 h-64 bg-primary-orange glow-red animate-pulse-slow opacity-30" />
        <div className="absolute bottom-1/4 right-20 w-1 h-48 bg-primary-red glow-red animate-pulse-slow opacity-30" style={{ animationDelay: '1s' }} />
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
              className="w-20 h-20 bg-gradient-to-r from-primary-orange to-primary-red rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-orange/50"
            >
              <Link2 className="w-10 h-10 text-white" />
            </motion.div>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-6xl font-bold text-white mb-4"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-orange via-primary-red to-primary-purple">
              Partenaires & Sponsors
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-gray-400"
          >
            Découvrez nos partenaires et sponsors
          </motion.p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12"
        >
          <div className="bg-gradient-to-br from-primary-orange/20 to-primary-orange/5 border-2 border-primary-orange/30 rounded-xl p-4 text-center backdrop-blur-sm">
            <div className="text-2xl font-bold text-white">{stats.total}</div>
            <div className="text-sm text-gray-400">Total</div>
          </div>
          <div className="bg-gradient-to-br from-primary-red/20 to-primary-red/5 border-2 border-primary-red/30 rounded-xl p-4 text-center backdrop-blur-sm">
            <div className="text-2xl font-bold text-white">{stats.sponsors}</div>
            <div className="text-sm text-gray-400">Sponsors</div>
          </div>
          <div className="bg-gradient-to-br from-primary-blue/20 to-primary-blue/5 border-2 border-primary-blue/30 rounded-xl p-4 text-center backdrop-blur-sm">
            <div className="text-2xl font-bold text-white">{stats.partners}</div>
            <div className="text-sm text-gray-400">Partenaires</div>
          </div>
          <div className="bg-gradient-to-br from-primary-purple/20 to-primary-purple/5 border-2 border-primary-purple/30 rounded-xl p-4 text-center backdrop-blur-sm">
            <div className="text-2xl font-bold text-white">{stats.affiliates}</div>
            <div className="text-sm text-gray-400">Affiliés</div>
          </div>
        </motion.div>

        {loading ? (
          <div className="text-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-16 h-16 border-4 border-primary-orange border-t-transparent rounded-full mx-auto"
            />
          </div>
        ) : partners.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <Link2 className="w-24 h-24 mx-auto mb-6 text-gray-600 opacity-50" />
            <p className="text-gray-400 text-xl">Aucun partenaire pour le moment</p>
          </motion.div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {partners.map((partner, index) => (
              <motion.div
                key={partner.id}
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: index * 0.1, type: 'spring' }}
                whileHover={{ y: -10, scale: 1.02 }}
                className={`group relative bg-gradient-to-br from-primary-dark-gray/80 to-primary-dark/80 backdrop-blur-sm border-2 rounded-2xl p-8 text-center shadow-xl hover:shadow-2xl transition-all ${
                  partner.featured ? 'border-primary-orange/50 ring-4 ring-primary-orange/20 scale-105' : `border-${partner.type === 'sponsor' ? 'primary-red' : partner.type === 'partner' ? 'primary-blue' : 'primary-orange'}/30`
                }`}
              >
                {partner.featured && (
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute -top-3 left-1/2 transform -translate-x-1/2"
                  >
                    <div className="px-4 py-1 bg-gradient-to-r from-primary-orange to-primary-red text-white text-xs font-bold rounded-full shadow-lg flex items-center gap-1">
                      <Star className="w-3 h-3" />
                      FEATURED
                    </div>
                  </motion.div>
                )}
                {partner.logo ? (
                  <div className="mb-6 h-32 flex items-center justify-center">
                    <motion.img
                      src={partner.logo}
                      alt={partner.name}
                      className="max-h-full max-w-full object-contain"
                      whileHover={{ scale: 1.1 }}
                    />
                  </div>
                ) : (
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.5 }}
                    className="mb-6 h-32 flex items-center justify-center"
                  >
                    <div className={`w-24 h-24 bg-gradient-to-r ${getTypeColor(partner.type)} rounded-2xl flex items-center justify-center shadow-lg`}>
                      <Link2 className="w-12 h-12 text-white" />
                    </div>
                  </motion.div>
                )}
                <h3 className="text-white font-bold text-xl mb-3 group-hover:text-primary-orange transition-colors">
                  {partner.name}
                </h3>
                <span className={`inline-block px-4 py-2 rounded-xl text-sm font-medium mb-4 bg-gradient-to-r ${getTypeColor(partner.type)} text-white shadow-lg`}>
                  {getTypeLabel(partner.type)}
                </span>
                {partner.description && (
                  <p className="text-gray-400 text-sm mb-6 line-clamp-3">{partner.description}</p>
                )}
                {partner.website && (
                  <motion.a
                    href={partner.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-blue to-primary-purple hover:from-primary-blue/80 hover:to-primary-purple/80 text-white rounded-xl transition-all shadow-lg"
                  >
                    Visiter le site
                    <ExternalLink className="w-4 h-4" />
                  </motion.a>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {/* CTA pour devenir partenaire */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-gradient-to-r from-primary-orange/20 via-primary-red/20 to-primary-purple/20 border-2 border-primary-orange/30 rounded-2xl p-10 text-center backdrop-blur-sm shadow-xl"
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-block mb-4"
          >
            <Link2 className="w-16 h-16 text-primary-orange" />
          </motion.div>
          <h3 className="text-white font-bold text-3xl mb-3">Intéressé par un partenariat ?</h3>
          <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
            Contactez-nous pour discuter des opportunités de partenariat et découvrir comment nous pouvons collaborer ensemble.
          </p>
          <Link href="/contact">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-10 py-4 bg-gradient-to-r from-primary-orange via-primary-red to-primary-purple hover:from-primary-orange/80 hover:via-primary-red/80 hover:to-primary-purple/80 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-xl flex items-center gap-2 mx-auto"
            >
              Nous contacter
              <ExternalLink className="w-5 h-5" />
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </main>
  )
}
