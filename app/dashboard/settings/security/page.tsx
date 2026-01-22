'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Shield, ArrowLeft, CheckCircle, XCircle, Lock, Smartphone, Globe, Mail } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'

export default function SecurityPage() {
  const { user, sendPasswordReset } = useAuth()
  const router = useRouter()
  const [sendingReset, setSendingReset] = useState(false)
  const [resetSent, setResetSent] = useState(false)

  const handleSendPasswordReset = async () => {
    if (!user?.email) return

    setSendingReset(true)
    try {
      await sendPasswordReset(user.email)
      setResetSent(true)
    } catch (error) {
      console.error('Erreur lors de l\'envoi:', error)
    } finally {
      setSendingReset(false)
    }
  }

  return (
    <main className="min-h-screen pb-20 px-4">
      <div className="max-w-2xl mx-auto pt-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour au dashboard
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Header */}
          <div className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-primary-purple/20 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary-purple" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Sécurité</h1>
                <p className="text-gray-400 text-sm">Gérez la sécurité de votre compte</p>
              </div>
            </div>
          </div>

          {/* Statut de sécurité */}
          <div className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-4">Statut de sécurité</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-primary-dark border border-primary-dark-gray rounded-lg">
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-primary-blue" />
                  <div>
                    <p className="font-medium text-white">Email vérifié</p>
                    <p className="text-sm text-gray-400">{user?.email}</p>
                  </div>
                </div>
                {user?.emailVerified ? (
                  <div className="flex items-center gap-2 text-green-400">
                    <CheckCircle className="w-5 h-5" />
                    <span className="text-sm font-medium">Vérifié</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-primary-red">
                    <XCircle className="w-5 h-5" />
                    <span className="text-sm font-medium">Non vérifié</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between p-4 bg-primary-dark border border-primary-dark-gray rounded-lg">
                <div className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-primary-orange" />
                  <div>
                    <p className="font-medium text-white">Mot de passe</p>
                    <p className="text-sm text-gray-400">Dernière modification récente</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-green-400">
                  <CheckCircle className="w-5 h-5" />
                  <span className="text-sm font-medium">Actif</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-primary-dark border border-primary-dark-gray rounded-lg">
                <div className="flex items-center gap-3">
                  <Smartphone className="w-5 h-5 text-primary-purple" />
                  <div>
                    <p className="font-medium text-white">Authentification à deux facteurs</p>
                    <p className="text-sm text-gray-400">Non activée</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <XCircle className="w-5 h-5" />
                  <span className="text-sm font-medium">Désactivé</span>
                </div>
              </div>
            </div>
          </div>

          {/* Actions de sécurité */}
          <div className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-4">Actions de sécurité</h2>
            <div className="space-y-3">
              <Link
                href="/dashboard/settings/password"
                className="block w-full px-4 py-3 bg-primary-blue/10 hover:bg-primary-blue/20 text-primary-blue rounded-lg transition-colors border border-primary-blue/30"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Lock className="w-5 h-5" />
                    <span className="font-medium">Changer le mot de passe</span>
                  </div>
                  <span className="text-sm">→</span>
                </div>
              </Link>

              <button
                onClick={handleSendPasswordReset}
                disabled={sendingReset || resetSent}
                className="w-full px-4 py-3 bg-primary-orange/10 hover:bg-primary-orange/20 text-primary-orange rounded-lg transition-colors border border-primary-orange/30 text-left flex items-center justify-between disabled:opacity-50"
              >
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5" />
                  <span className="font-medium">
                    {resetSent ? 'Email de réinitialisation envoyé' : 'Envoyer un email de réinitialisation'}
                  </span>
                </div>
                {sendingReset && (
                  <div className="w-5 h-5 border-2 border-primary-orange border-t-transparent rounded-full animate-spin" />
                )}
              </button>

              <div className="p-4 bg-primary-dark border border-primary-dark-gray rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <Globe className="w-5 h-5 text-gray-400" />
                  <span className="font-medium text-white">Sessions actives</span>
                </div>
                <p className="text-sm text-gray-400">
                  Dernière connexion : {user?.metadata.lastSignInTime 
                    ? new Date(user.metadata.lastSignInTime).toLocaleString('fr-FR')
                    : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Conseils de sécurité */}
          <div className="bg-primary-dark-gray/50 border-2 border-primary-orange/30 rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-4">Conseils de sécurité</h2>
            <ul className="space-y-3 text-sm text-gray-300">
              <li className="flex items-start gap-2">
                <span className="text-primary-blue mt-1">•</span>
                <span>Utilisez un mot de passe unique et fort (minimum 12 caractères)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary-blue mt-1">•</span>
                <span>Ne partagez jamais votre mot de passe avec qui que ce soit</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary-blue mt-1">•</span>
                <span>Changez régulièrement votre mot de passe</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary-blue mt-1">•</span>
                <span>Vérifiez votre email pour confirmer votre compte</span>
              </li>
            </ul>
          </div>
        </motion.div>
      </div>
    </main>
  )
}
