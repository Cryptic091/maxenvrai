'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Shield } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { isAdmin } from '@/lib/admin'

interface AdminLinkMobileProps {
  onClose: () => void
}

export default function AdminLinkMobile({ onClose }: AdminLinkMobileProps) {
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
      onClick={onClose}
      className="flex items-center gap-2 px-4 py-3 bg-primary-purple/10 text-primary-purple rounded-lg"
    >
      <Shield className="w-4 h-4" />
      Admin
    </Link>
  )
}
