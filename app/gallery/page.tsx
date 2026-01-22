'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Image as ImageIcon, Download, Eye, Calendar, Filter, X, ZoomIn } from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, query, orderBy } from 'firebase/firestore'

interface GalleryItem {
  id: string
  title: string
  imageUrl: string
  category?: string
  createdAt: any
  description?: string
}

export default function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null)

  useEffect(() => {
    fetchGallery()
  }, [])

  const fetchGallery = async () => {
    if (!db) return

    try {
      const galleryRef = collection(db, 'gallery')
      const q = query(galleryRef, orderBy('createdAt', 'desc'))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as GalleryItem[]

      setItems(data)
    } catch (error) {
      console.error('Erreur lors de la récupération:', error)
    } finally {
      setLoading(false)
    }
  }

  const categories = ['Tous', ...Array.from(new Set(items.map(item => item.category).filter(Boolean)))]

  const filteredItems = items.filter(item =>
    !selectedCategory || selectedCategory === 'Tous' || item.category === selectedCategory
  )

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
              initial={{ scale: 0, rotate: 90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-20 h-20 bg-gradient-to-r from-primary-orange to-primary-red rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-orange/50"
            >
              <ImageIcon className="w-10 h-10 text-white" />
            </motion.div>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-6xl font-bold text-white mb-4"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-orange via-primary-red to-primary-purple">
              Galerie
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-gray-400"
          >
            Moments marquants et screenshots des streams
          </motion.p>
        </motion.div>

        {/* Filtres */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-8 flex flex-wrap gap-3 justify-center"
        >
          {categories.map((cat) => (
            <motion.button
              key={cat}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedCategory(cat === 'Tous' ? null : cat)}
              className={`px-5 py-2.5 rounded-xl transition-all font-medium flex items-center gap-2 ${
                (selectedCategory === null && cat === 'Tous') || selectedCategory === cat
                  ? 'bg-gradient-to-r from-primary-orange to-primary-red text-white shadow-lg shadow-primary-orange/50'
                  : 'bg-primary-dark-gray text-gray-400 hover:text-white border-2 border-primary-dark-gray hover:border-primary-orange/30'
              }`}
            >
              {cat !== 'Tous' && <Filter className="w-4 h-4" />}
              {cat}
            </motion.button>
          ))}
        </motion.div>

        {/* Grille de photos */}
        {loading ? (
          <div className="text-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-16 h-16 border-4 border-primary-orange border-t-transparent rounded-full mx-auto"
            />
          </div>
        ) : filteredItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <ImageIcon className="w-24 h-24 mx-auto mb-6 text-gray-600 opacity-50" />
            <p className="text-gray-400 text-xl">Aucune image dans la galerie</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ delay: index * 0.05, type: 'spring' }}
                whileHover={{ scale: 1.05, rotate: 2, zIndex: 10 }}
                className="group relative aspect-square bg-primary-dark rounded-2xl overflow-hidden cursor-pointer shadow-xl hover:shadow-2xl"
                onClick={() => setSelectedItem(item)}
              >
                <motion.img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  whileHover={{ scale: 1.2 }}
                  transition={{ duration: 0.3 }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="text-white font-bold text-sm mb-1">{item.title}</h3>
                    {item.category && (
                      <span className="text-xs text-gray-300">{item.category}</span>
                    )}
                  </div>
                  <div className="absolute top-2 right-2">
                    <ZoomIn className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Modal image */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedItem(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl w-full"
            >
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 z-10 w-12 h-12 bg-primary-red rounded-full flex items-center justify-center hover:bg-primary-red/80 transition-colors shadow-lg"
              >
                <X className="w-6 h-6 text-white" />
              </button>
              <motion.img
                src={selectedItem.imageUrl}
                alt={selectedItem.title}
                className="w-full h-auto rounded-2xl mb-6 shadow-2xl"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
              />
              <div className="bg-gradient-to-br from-primary-dark-gray/90 to-primary-dark/90 backdrop-blur-sm rounded-2xl p-6 border-2 border-primary-orange/30">
                <h3 className="text-white font-bold text-2xl mb-3">{selectedItem.title}</h3>
                {selectedItem.description && (
                  <p className="text-gray-300 mb-4">{selectedItem.description}</p>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-gray-400 text-sm flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {selectedItem.createdAt?.toDate
                      ? new Date(selectedItem.createdAt.toDate()).toLocaleDateString('fr-FR')
                      : 'N/A'}
                  </span>
                  <motion.a
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    href={selectedItem.imageUrl}
                    download
                    className="px-6 py-3 bg-gradient-to-r from-primary-orange to-primary-red hover:from-primary-orange/80 hover:to-primary-red/80 text-white rounded-xl transition-all flex items-center gap-2 shadow-lg"
                  >
                    <Download className="w-5 h-5" />
                    Télécharger
                  </motion.a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
