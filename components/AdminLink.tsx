'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Shield } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { isAdmin } from '@/lib/admin'

export default function AdminLink() {
  const { user } = useAuth()
  const [admin, setAdmin] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const checkAdmin = async () => {
      if (user) {
        const adminStatus = await isAdmin(user.uid)
        setAdmin(adminStatus)
      }
      setChecking(false)
    }

    checkAdmin()
  }, [user])

  if (checking || !admin) {
    return null
  }

  return (
    <Link
      href="/admin"
      className="flex items-center gap-2 px-4 py-2 bg-primary-purple/10 hover:bg-primary-purple/20 text-primary-purple rounded-lg transition-colors border border-primary-purple/30"
    >
      <Shield className="w-4 h-4" />
      <span className="text-sm font-medium">Admin</span>
    </Link>
  )
}
