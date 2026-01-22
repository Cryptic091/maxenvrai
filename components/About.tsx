'use client'

import { motion } from 'framer-motion'
import { User, Gamepad2, Heart } from 'lucide-react'

export default function About() {
  const features = [
    {
      icon: <Gamepad2 className="w-8 h-8" />,
      title: 'Gaming',
      description: 'Contenu gaming varié et divertissant',
      color: 'text-primary-blue',
      bgColor: 'bg-primary-blue/10',
      borderColor: 'border-primary-blue',
    },
    {
      icon: <Heart className="w-8 h-8" />,
      title: 'Communauté',
      description: 'Une communauté accueillante et active',
      color: 'text-primary-red',
      bgColor: 'bg-primary-red/10',
      borderColor: 'border-primary-red',
    },
    {
      icon: <User className="w-8 h-8" />,
      title: 'Authenticité',
      description: 'Du contenu authentique et fun',
      color: 'text-primary-orange',
      bgColor: 'bg-primary-orange/10',
      borderColor: 'border-primary-orange',
    },
  ]

  return (
    <section id="about" className="py-20 px-4 relative">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary-red via-primary-blue to-primary-orange">
            À Propos
          </h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Bienvenue sur le site officiel de MaxenVrai ! Découvrez mes streams, 
            ma communauté et mon contenu gaming.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className={`${feature.bgColor} ${feature.borderColor} border-2 rounded-xl p-8 hover:scale-105 transition-transform duration-300`}
            >
              <div className={`${feature.color} mb-4 inline-block`}>
                {feature.icon}
              </div>
              <h3 className="text-2xl font-bold mb-3 text-white">{feature.title}</h3>
              <p className="text-gray-300">{feature.description}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-16 p-8 rounded-xl bg-gradient-to-r from-primary-dark-gray/50 to-primary-dark-gray/30 border border-primary-blue/30"
        >
          <p className="text-lg text-gray-300 text-center leading-relaxed">
            Rejoignez-moi sur Twitch pour des sessions de gaming, des moments de détente 
            et surtout beaucoup de fun ! Ma communauté est au cœur de tout ce que je fais, 
            et j'adore interagir avec vous pendant mes streams.
          </p>
        </motion.div>
      </div>
    </section>
  )
}
