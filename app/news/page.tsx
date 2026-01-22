'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Newspaper, Calendar, User, ArrowRight, Sparkles, Clock } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore'
import Link from 'next/link'

interface NewsPost {
  id: string
  title: string
  content: string
  excerpt?: string
  author: string
  createdAt: any
  image?: string
  featured?: boolean
  category?: string
}

export default function NewsPage() {
  const [posts, setPosts] = useState<NewsPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNews()
  }, [])

  const fetchNews = async () => {
    if (!db) return

    try {
      const newsRef = collection(db, 'news')
      const q = query(newsRef, orderBy('createdAt', 'desc'), limit(20))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as NewsPost[]

      setPosts(data)
    } catch (error) {
      console.error('Erreur lors de la récupération:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen pt-20 pb-20 px-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-orange/10 via-primary-dark to-primary-red/10" />
        <div className="absolute top-1/4 left-10 w-1 h-64 bg-primary-orange glow-red animate-pulse-slow opacity-30" />
        <div className="absolute bottom-1/4 right-20 w-1 h-48 bg-primary-red glow-red animate-pulse-slow opacity-30" style={{ animationDelay: '1s' }} />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <div className="inline-block mb-4">
            <motion.div
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-20 h-20 bg-gradient-to-r from-primary-orange to-primary-red rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-orange/50"
            >
              <Newspaper className="w-10 h-10 text-white" />
            </motion.div>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-6xl font-bold text-white mb-4"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-orange via-primary-red to-primary-purple">
              Actualités
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-gray-400"
          >
            Restez informé des dernières nouvelles et annonces
          </motion.p>
        </motion.div>

        {loading ? (
          <div className="text-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-16 h-16 border-4 border-primary-orange border-t-transparent rounded-full mx-auto"
            />
          </div>
        ) : posts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <Newspaper className="w-24 h-24 mx-auto mb-6 text-gray-600 opacity-50" />
            <p className="text-gray-400 text-xl">Aucune actualité pour le moment</p>
          </motion.div>
        ) : (
          <div className="space-y-8">
            {posts.map((post, index) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className={`group relative bg-gradient-to-br from-primary-dark-gray/80 to-primary-dark/80 backdrop-blur-sm border-2 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all ${
                  post.featured ? 'border-primary-orange/50 scale-105' : 'border-primary-blue/30'
                }`}
              >
                {post.featured && (
                  <motion.div
                    initial={{ x: -100 }}
                    animate={{ x: 0 }}
                    className="absolute top-4 left-4 z-20 px-4 py-2 bg-gradient-to-r from-primary-orange to-primary-red text-white text-xs font-bold rounded-full shadow-lg flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    À LA UNE
                  </motion.div>
                )}
                {post.image && (
                  <div className="aspect-video bg-primary-dark overflow-hidden relative">
                    <motion.img
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover"
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.3 }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  </div>
                )}
                <div className="p-8">
                  <div className="flex items-center gap-4 mb-4 text-sm text-gray-400 flex-wrap">
                    <span className="flex items-center gap-2 px-3 py-1 bg-primary-dark rounded-lg">
                      <Calendar className="w-4 h-4" />
                      {post.createdAt?.toDate
                        ? new Date(post.createdAt.toDate()).toLocaleDateString('fr-FR')
                        : 'N/A'}
                    </span>
                    <span className="flex items-center gap-2 px-3 py-1 bg-primary-dark rounded-lg">
                      <User className="w-4 h-4" />
                      {post.author}
                    </span>
                    {post.category && (
                      <span className="px-3 py-1 bg-primary-blue/20 text-primary-blue rounded-lg text-xs font-medium border border-primary-blue/30">
                        {post.category}
                      </span>
                    )}
                    {post.featured && (
                      <span className="px-3 py-1 bg-primary-orange/20 text-primary-orange rounded-lg text-xs font-medium border border-primary-orange/30 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Featured
                      </span>
                    )}
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-4 group-hover:text-primary-orange transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-gray-300 mb-6 line-clamp-3 text-lg">
                    {post.excerpt || post.content}
                  </p>
                  <Link href={`/news/${post.id}`}>
                    <motion.button
                      whileHover={{ x: 5 }}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-orange to-primary-red hover:from-primary-orange/80 hover:to-primary-red/80 text-white font-bold rounded-xl transition-all shadow-lg"
                    >
                      Lire la suite
                      <ArrowRight className="w-5 h-5" />
                    </motion.button>
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
