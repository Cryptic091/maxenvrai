'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { isAdmin } from '@/lib/admin'

export default function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [isAdminUser, setIsAdminUser] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const checkAdmin = async () => {
      if (!authLoading && user) {
        const admin = await isAdmin(user.uid)
        setIsAdminUser(admin)
        if (!admin) {
          router.push('/dashboard')
        }
      } else if (!authLoading && !user) {
        router.push('/login')
      }
      setChecking(false)
    }

    checkAdmin()
  }, [user, authLoading, router])

  if (authLoading || checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary-blue border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user || !isAdminUser) {
    return null
  }

  return <>{children}</>
}
