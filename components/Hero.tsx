'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Play, Twitch, Radio } from 'lucide-react'
import { useState } from 'react'
import TwitchPlayer from './TwitchPlayer'

export default function Hero() {
  const [isLive, setIsLive] = useState(true)

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background avec effets LED */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-red/20 via-primary-dark to-primary-blue/20" />
        <div className="absolute top-1/4 left-10 w-1 h-64 bg-primary-red glow-red animate-pulse-slow" />
        <div className="absolute top-1/3 right-20 w-1 h-48 bg-primary-blue glow-blue animate-pulse-slow" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-1/4 left-1/4 w-1 h-32 bg-primary-orange glow-orange animate-pulse-slow" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          {/* Contenu texte */}
          <div className="text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="flex items-center justify-center lg:justify-start gap-2 mb-4">
                {isLive && (
                  <span className="flex items-center gap-2 px-3 py-1 bg-primary-red/20 border border-primary-red rounded-full text-primary-red text-sm font-medium animate-pulse">
                    <Radio className="w-4 h-4" />
                    EN DIRECT
                  </span>
                )}
              </div>
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 text-white drop-shadow-[0_0_30px_rgba(255,23,68,0.5)]">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-red via-primary-blue to-primary-orange">
                  MaxenVrai
                </span>
              </h1>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-xl md:text-2xl text-gray-300 mb-8"
            >
              Streamer Twitch • Gaming • Contenu
            </motion.p>

            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start items-center"
            >
              <a
                href="https://www.twitch.tv/maxenvrai_"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative px-8 py-4 bg-primary-red hover:bg-primary-red/80 text-white font-bold rounded-lg transition-all duration-300 glow-red flex items-center gap-2"
              >
                <Twitch className="w-5 h-5" />
                Regarder sur Twitch
                <span className="absolute inset-0 rounded-lg bg-primary-red opacity-0 group-hover:opacity-20 transition-opacity" />
              </a>

              <Link
                href="/about"
                className="group px-8 py-4 bg-transparent border-2 border-primary-blue text-primary-blue hover:bg-primary-blue/10 font-bold rounded-lg transition-all duration-300 glow-blue flex items-center gap-2"
              >
                <Play className="w-5 h-5" />
                En savoir plus
              </Link>
            </motion.div>
          </div>

          {/* Lecteur Twitch */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative"
          >
            <TwitchPlayer channel="maxenvrai_" autoplay={true} />
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
        className="absolute bottom-10 left-1/2 transform -translate-x-1/2 z-10"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-6 h-10 border-2 border-primary-blue rounded-full flex justify-center"
        >
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="w-1 h-3 bg-primary-blue rounded-full mt-2"
          />
        </motion.div>
      </motion.div>
    </section>
  )
}
