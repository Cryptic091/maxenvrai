import Hero from '@/components/Hero'
import About from '@/components/About'
import Schedule from '@/components/Schedule'
import SocialLinks from '@/components/SocialLinks'
import StreamStats from '@/components/StreamStats'

export default function Home() {
  return (
    <main className="min-h-screen">
      <Hero />
      <About />
      <StreamStats />
      <Schedule />
      <SocialLinks />
    </main>
  )
}
