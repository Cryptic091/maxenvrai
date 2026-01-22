'use client'

import { useEffect, useState } from 'react'
import { Radio, Twitch } from 'lucide-react'

interface TwitchPlayerProps {
  channel: string
  width?: string
  height?: string
  autoplay?: boolean
}

export default function TwitchPlayer({ 
  channel, 
  width = '100%', 
  height = '100%',
  autoplay = true 
}: TwitchPlayerProps) {
  const [isLive, setIsLive] = useState(false)
  const [domain, setDomain] = useState('')

  useEffect(() => {
    // Récupérer le domaine actuel pour le paramètre parent
    if (typeof window !== 'undefined') {
      const hostname = window.location.hostname
      setDomain(hostname)
      
      // Pour le développement local, ajouter aussi localhost et 127.0.0.1
      if (hostname === 'localhost' || hostname === '127.0.0.1') {
        // Twitch nécessite que le parent soit spécifié explicitement
      }
    }
  }, [])

  // Construire l'URL avec les parents autorisés
  // Pour le développement, on inclut localhost et 127.0.0.1
  // Pour la production, il faudra ajouter le domaine dans les paramètres Twitch
  const getTwitchUrl = () => {
    if (!domain) {
      return `https://player.twitch.tv/?channel=${channel}&muted=${!autoplay}`
    }
    
    // En développement
    if (domain === 'localhost' || domain === '127.0.0.1') {
      return `https://player.twitch.tv/?channel=${channel}&parent=localhost&parent=127.0.0.1&muted=${!autoplay}`
    }
    
    // En production
    return `https://player.twitch.tv/?channel=${channel}&parent=${domain}&muted=${!autoplay}`
  }

  const twitchUrl = getTwitchUrl()

  return (
    <div className="relative w-full rounded-xl overflow-hidden border-2 border-primary-blue/30 shadow-2xl glow-blue">
      {/* Badge Live */}
      {isLive && (
        <div className="absolute top-4 left-4 z-10 flex items-center gap-2 px-3 py-1 bg-primary-red rounded-full text-white text-sm font-bold animate-pulse">
          <Radio className="w-4 h-4" />
          LIVE
        </div>
      )}
      
      {/* Iframe Twitch */}
      <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
        <iframe
          src={twitchUrl}
          frameBorder="0"
          allowFullScreen
          scrolling="no"
          className="absolute top-0 left-0 w-full h-full rounded-xl"
          allow="autoplay; fullscreen"
          onLoad={() => setIsLive(true)}
        />
      </div>
      
      {/* Lien vers Twitch */}
      <div className="absolute bottom-4 right-4 z-10">
        <a
          href={`https://www.twitch.tv/${channel}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary-red/90 hover:bg-primary-red text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Twitch className="w-4 h-4" />
          Voir sur Twitch
        </a>
      </div>
    </div>
  )
}
