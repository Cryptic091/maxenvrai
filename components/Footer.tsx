'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Twitch, Youtube, Twitter, Instagram, Mail, Heart, ArrowUp, Gamepad2, Users, Calendar } from 'lucide-react'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const socialLinks = [
    {
      name: 'Twitch',
      url: 'https://www.twitch.tv/maxenvrai_',
      icon: Twitch,
      color: 'from-primary-red to-primary-red/80',
      hoverColor: 'hover:from-primary-red/80 hover:to-primary-red/60',
      bgColor: 'bg-primary-red/10',
    },
    {
      name: 'YouTube',
      url: '#',
      icon: Youtube,
      color: 'from-red-500 to-red-600',
      hoverColor: 'hover:from-red-600 hover:to-red-500',
      bgColor: 'bg-red-500/10',
    },
    {
      name: 'Twitter',
      url: '#',
      icon: Twitter,
      color: 'from-primary-blue to-blue-500',
      hoverColor: 'hover:from-blue-500 hover:to-primary-blue',
      bgColor: 'bg-primary-blue/10',
    },
    {
      name: 'Instagram',
      url: '#',
      icon: Instagram,
      color: 'from-primary-orange to-pink-500',
      hoverColor: 'hover:from-pink-500 hover:to-primary-orange',
      bgColor: 'bg-primary-orange/10',
    },
  ]

  const quickLinks = [
    { href: '/', label: 'Accueil', icon: Gamepad2 },
    { href: '/about', label: 'À Propos' },
    { href: '/schedule', label: 'Planning', icon: Calendar },
    { href: '/clips', label: 'Clips' },
    { href: '/games', label: 'Jeux', icon: Gamepad2 },
    { href: '/community', label: 'Communauté', icon: Users },
    { href: '/news', label: 'Actualités' },
    { href: '/gallery', label: 'Galerie' },
    { href: '/commands', label: 'Commandes' },
    { href: '/faq', label: 'FAQ' },
    { href: '/rules', label: 'Règles' },
    { href: '/partners', label: 'Partenaires' },
    { href: '/contact', label: 'Contact' },
  ]

  const footerSections = [
    {
      title: 'Navigation',
      links: quickLinks.slice(0, 7),
    },
    {
      title: 'Plus',
      links: quickLinks.slice(7),
    },
  ]

  return (
    <footer className="relative border-t-2 border-primary-dark-gray bg-gradient-to-b from-primary-dark via-primary-dark/95 to-primary-dark overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-red via-primary-blue to-primary-orange opacity-50" />
        <div className="absolute bottom-0 left-1/4 w-1 h-32 bg-primary-red glow-red animate-pulse-slow opacity-20" />
        <div className="absolute bottom-0 right-1/3 w-1 h-24 bg-primary-blue glow-blue animate-pulse-slow opacity-20" style={{ animationDelay: '1s' }} />
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16 relative z-10">
        <div className="grid lg:grid-cols-4 gap-12 mb-12">
          {/* Colonne 1 - Brand */}
          <div className="lg:col-span-1">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="mb-6"
            >
              <Link href="/" className="flex items-center gap-3 group">
                <div className="relative">
                  <motion.div
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="absolute inset-0 bg-primary-red rounded-xl blur-md opacity-50 group-hover:opacity-75 transition-opacity"
                  />
                  <div className="relative bg-gradient-to-r from-primary-red via-primary-blue to-primary-orange p-1.5 rounded-xl shadow-lg">
                    <Image
                      src="/logo/max.jpeg"
                      alt="MaxenVrai Logo"
                      width={50}
                      height={50}
                      className="rounded-lg object-cover"
                    />
                  </div>
                </div>
                <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-red via-primary-blue to-primary-orange">
                  MaxenVrai
                </span>
              </Link>
            </motion.div>
            <p className="text-gray-300 text-sm mb-6 leading-relaxed">
              Streamer Twitch passionné de gaming. Rejoins la communauté pour des moments de folie et d'aventure !
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className={`w-12 h-12 ${social.bgColor} border-2 border-primary-dark-gray rounded-xl flex items-center justify-center transition-all hover:border-opacity-50 group`}
                  aria-label={social.name}
                >
                  <social.icon className={`w-5 h-5 bg-gradient-to-r ${social.color} bg-clip-text text-transparent group-hover:scale-110 transition-transform`} />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Colonnes Navigation */}
          {footerSections.map((section, sectionIndex) => (
            <div key={section.title} className="lg:col-span-1">
              <h3 className="text-white font-bold text-lg mb-6 flex items-center gap-2">
                <div className="w-1 h-6 bg-gradient-to-b from-primary-blue to-primary-orange rounded-full" />
                {section.title}
              </h3>
              <ul className="space-y-3">
                {section.links.map((link, index) => (
                  <motion.li
                    key={link.href}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link
                      href={link.href}
                      className="text-gray-400 hover:text-white transition-colors text-sm flex items-center gap-2 group"
                    >
                      {link.icon && (
                        <link.icon className="w-4 h-4 text-primary-blue opacity-0 group-hover:opacity-100 transition-opacity" />
                      )}
                      <span className="group-hover:translate-x-1 transition-transform inline-block">
                        {link.label}
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </div>
          ))}

          {/* Colonne Contact */}
          <div className="lg:col-span-1">
            <h3 className="text-white font-bold text-lg mb-6 flex items-center gap-2">
              <div className="w-1 h-6 bg-gradient-to-b from-primary-orange to-primary-red rounded-full" />
              Contact
            </h3>
            <ul className="space-y-4">
              <motion.li
                whileHover={{ x: 5 }}
                className="flex items-center gap-3"
              >
                <div className="w-10 h-10 bg-gradient-to-r from-primary-red to-primary-red/80 rounded-xl flex items-center justify-center shadow-lg">
                  <Twitch className="w-5 h-5 text-white" />
                </div>
                <a
                  href="https://www.twitch.tv/maxenvrai_"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-300 hover:text-primary-red transition-colors text-sm font-medium"
                >
                  Suivre sur Twitch
                </a>
              </motion.li>
              <motion.li
                whileHover={{ x: 5 }}
                className="flex items-center gap-3"
              >
                <div className="w-10 h-10 bg-gradient-to-r from-primary-blue to-primary-purple rounded-xl flex items-center justify-center shadow-lg">
                  <Mail className="w-5 h-5 text-white" />
                </div>
                <Link
                  href="/contact"
                  className="text-gray-300 hover:text-primary-blue transition-colors text-sm font-medium"
                >
                  Formulaire de contact
                </Link>
              </motion.li>
            </ul>

            {/* CTA Stream */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="mt-8 p-4 bg-gradient-to-r from-primary-red/20 to-primary-orange/20 border-2 border-primary-red/30 rounded-xl backdrop-blur-sm"
            >
              <p className="text-white text-sm font-medium mb-2">En direct maintenant ?</p>
              <a
                href="https://www.twitch.tv/maxenvrai_"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-primary-red hover:text-primary-orange transition-colors text-sm font-bold"
              >
                Regarder le stream
                <ArrowUp className="w-4 h-4 rotate-45" />
              </a>
            </motion.div>
          </div>
        </div>

        {/* Séparateur */}
        <div className="relative mb-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-primary-dark-gray" />
          </div>
          <div className="relative flex justify-center">
            <div className="w-32 h-1 bg-gradient-to-r from-primary-red via-primary-blue to-primary-orange rounded-full" />
          </div>
        </div>

        {/* Copyright */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-gray-400 text-sm">
            © {currentYear} <span className="text-white font-semibold">MaxenVrai</span>. Tous droits réservés.
          </div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 text-gray-400 text-sm"
          >
            <span>Fait avec</span>
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              <Heart className="w-4 h-4 text-primary-red fill-primary-red" />
            </motion.div>
            <span>pour la communauté</span>
          </motion.div>
          <motion.button
            onClick={scrollToTop}
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="w-10 h-10 bg-gradient-to-r from-primary-blue to-primary-purple rounded-xl flex items-center justify-center shadow-lg hover:shadow-xl transition-all"
            aria-label="Retour en haut"
          >
            <ArrowUp className="w-5 h-5 text-white" />
          </motion.button>
        </div>
      </div>
    </footer>
  )
}
