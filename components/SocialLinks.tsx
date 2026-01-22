'use client'

import { motion } from 'framer-motion'
import { Twitch, Youtube, Twitter, Instagram, Mail } from 'lucide-react'

interface SocialLink {
  name: string
  url: string
  icon: React.ReactNode
  color: string
  bgColor: string
  borderColor: string
}

export default function SocialLinks() {
  const socialLinks: SocialLink[] = [
    {
      name: 'Twitch',
      url: 'https://www.twitch.tv/maxenvrai_',
      icon: <Twitch className="w-6 h-6" />,
      color: 'text-primary-red',
      bgColor: 'bg-primary-red/10',
      borderColor: 'border-primary-red',
    },
    {
      name: 'YouTube',
      url: '#',
      icon: <Youtube className="w-6 h-6" />,
      color: 'text-primary-red',
      bgColor: 'bg-primary-red/10',
      borderColor: 'border-primary-red',
    },
    {
      name: 'Twitter',
      url: '#',
      icon: <Twitter className="w-6 h-6" />,
      color: 'text-primary-blue',
      bgColor: 'bg-primary-blue/10',
      borderColor: 'border-primary-blue',
    },
    {
      name: 'Instagram',
      url: '#',
      icon: <Instagram className="w-6 h-6" />,
      color: 'text-primary-orange',
      bgColor: 'bg-primary-orange/10',
      borderColor: 'border-primary-orange',
    },
    {
      name: 'Email',
      url: 'mailto:contact@maxenvrai.com',
      icon: <Mail className="w-6 h-6" />,
      color: 'text-primary-purple',
      bgColor: 'bg-primary-purple/10',
      borderColor: 'border-primary-purple',
    },
  ]

  return (
    <section id="contact" className="py-20 px-4 bg-primary-dark-gray/50">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary-red via-primary-blue to-primary-orange">
            Rejoins-moi
          </h2>
          <p className="text-gray-300 text-lg">
            Retrouve-moi sur toutes mes plateformes
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {socialLinks.map((link, index) => (
            <motion.a
              key={index}
              href={link.url}
              target={link.url.startsWith('mailto:') ? undefined : '_blank'}
              rel={link.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`${link.bgColor} ${link.borderColor} border-2 rounded-xl p-6 flex flex-col items-center justify-center gap-3 hover:scale-105 transition-all duration-300 cursor-pointer group`}
            >
              <div className={`${link.color} group-hover:scale-110 transition-transform duration-300`}>
                {link.icon}
              </div>
              <span className="text-white font-semibold">{link.name}</span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  )
}
