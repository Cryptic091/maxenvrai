'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AdminRoute from '@/components/AdminRoute'
import Link from 'next/link'
import { 
  Users, ArrowLeft, Shield, User, Mail, Calendar, Trash2, Edit, Search, Download, 
  Eye, X, AlertTriangle, CheckCircle, Crown, Ban, UserCheck, UserX, MoreVertical,
  Activity, Clock, Settings
} from 'lucide-react'
import { db, auth } from '@/lib/firebase'
import { collection, getDocs, doc, updateDoc, deleteDoc, query, orderBy, serverTimestamp } from 'firebase/firestore'
import { setUserRole } from '@/lib/admin'
import { useAuth } from '@/contexts/AuthContext'
import { deleteUser } from 'firebase/auth'

interface UserData {
  id: string
  uid: string
  email: string
  displayName: string
  role: 'user' | 'admin' | 'superadmin'
  createdAt: any
  updatedAt?: any
  bio?: string
  twitchUsername?: string
  discordUsername?: string
  favoriteGames?: string[]
  lastLogin?: any
  banned?: boolean
  bannedAt?: any
}

interface Permission {
  id: string
  name: string
  description: string
}

const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  user: [
    { id: 'view_profile', name: 'Voir son profil', description: 'Accès à son propre profil' },
    { id: 'edit_profile', name: 'Modifier son profil', description: 'Modifier ses propres informations' },
  ],
  admin: [
    { id: 'view_profile', name: 'Voir son profil', description: 'Accès à son propre profil' },
    { id: 'edit_profile', name: 'Modifier son profil', description: 'Modifier ses propres informations' },
    { id: 'manage_users', name: 'Gérer les utilisateurs', description: 'Voir et modifier les utilisateurs' },
    { id: 'manage_schedule', name: 'Gérer le planning', description: 'Modifier le planning des streams' },
    { id: 'manage_messages', name: 'Gérer les messages', description: 'Lire et répondre aux messages' },
    { id: 'manage_stats', name: 'Gérer les stats', description: 'Modifier les statistiques du site' },
  ],
  superadmin: [
    { id: 'view_profile', name: 'Voir son profil', description: 'Accès à son propre profil' },
    { id: 'edit_profile', name: 'Modifier son profil', description: 'Modifier ses propres informations' },
    { id: 'manage_users', name: 'Gérer les utilisateurs', description: 'Voir et modifier les utilisateurs' },
    { id: 'manage_schedule', name: 'Gérer le planning', description: 'Modifier le planning des streams' },
    { id: 'manage_messages', name: 'Gérer les messages', description: 'Lire et répondre aux messages' },
    { id: 'manage_stats', name: 'Gérer les stats', description: 'Modifier les statistiques du site' },
    { id: 'manage_admins', name: 'Gérer les admins', description: 'Créer et supprimer des admins' },
    { id: 'delete_users', name: 'Supprimer des utilisateurs', description: 'Supprimer définitivement des comptes' },
    { id: 'manage_settings', name: 'Gérer les paramètres', description: 'Modifier les paramètres système' },
  ],
}

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState<UserData[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'user' | 'admin' | 'superadmin'>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showRoleModal, setShowRoleModal] = useState(false)
  const [showPermissionsModal, setShowPermissionsModal] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    if (!db) return

    try {
      const usersRef = collection(db, 'users')
      let snapshot
      try {
        const q = query(usersRef, orderBy('createdAt', 'desc'))
        snapshot = await getDocs(q)
      } catch (error) {
        snapshot = await getDocs(usersRef)
      }
      
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as UserData[]
      
      data.sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0)
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0)
        return dateB - dateA
      })
      
      setUsers(data)
    } catch (error: any) {
      console.error('Erreur lors de la récupération:', error)
      if (error.code === 'permission-denied') {
        alert('Permission refusée. Assurez-vous d\'avoir le rôle admin dans Firestore.')
      }
    } finally {
      setLoading(false)
    }
  }

  const [availableRoles, setAvailableRoles] = useState<any[]>([])

  useEffect(() => {
    fetchAvailableRoles()
  }, [])

  const fetchAvailableRoles = async () => {
    if (!db) return
    try {
      // Récupérer les rôles personnalisés
      const rolesRef = collection(db, 'roles')
      const snapshot = await getDocs(rolesRef)
      const customRoles = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))

      // Ajouter les rôles système
      const systemRoles = [
        { id: 'user', name: 'Utilisateur', color: '#6B7280', isSystem: true },
        { id: 'admin', name: 'Administrateur', color: '#2196F3', isSystem: true },
        { id: 'superadmin', name: 'Super Administrateur', color: '#F59E0B', isSystem: true },
      ]

      setAvailableRoles([...systemRoles, ...customRoles])
    } catch (error) {
      console.error('Erreur lors de la récupération des rôles:', error)
    }
  }

  const handleRoleChange = async (userId: string, newRole: string) => {
    if (!currentUser) return
    
    // Vérifier que l'utilisateur actuel peut modifier ce rôle
    const currentUserDoc = users.find(u => u.uid === currentUser.uid)
    if (currentUserDoc?.role !== 'superadmin' && newRole === 'superadmin') {
      alert('Seuls les superadmins peuvent créer d\'autres superadmins')
      return
    }

    setActionLoading(userId)
    try {
      await setUserRole(userId, newRole as any)
      await fetchUsers()
      setShowRoleModal(false)
      setSelectedUser(null)
    } catch (error) {
      console.error('Erreur lors du changement de rôle:', error)
      alert('Erreur lors du changement de rôle')
    } finally {
      setActionLoading(null)
    }
  }

  const handleDelete = async (userId: string, userEmail: string) => {
    if (!currentUser) return
    
    const userToDelete = users.find(u => u.id === userId)
    
    // Empêcher la suppression de soi-même
    if (userToDelete?.uid === currentUser.uid) {
      alert('Vous ne pouvez pas supprimer votre propre compte')
      return
    }

    // Vérifier les permissions
    const currentUserDoc = users.find(u => u.uid === currentUser.uid)
    if (currentUserDoc?.role !== 'superadmin') {
      alert('Seuls les superadmins peuvent supprimer des comptes')
      return
    }

    setActionLoading(userId)
    try {
      // Supprimer le document Firestore
      await deleteDoc(doc(db!, 'users', userId))
      
      // Optionnel : Supprimer aussi le compte Firebase Auth (nécessite l'admin SDK côté serveur)
      // Pour l'instant, on supprime juste le document Firestore
      
      await fetchUsers()
      setShowDeleteModal(false)
      setSelectedUser(null)
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
      alert('Erreur lors de la suppression')
    } finally {
      setActionLoading(null)
    }
  }

  const handleBan = async (userId: string, banned: boolean) => {
    setActionLoading(userId)
    try {
      const userDocRef = doc(db!, 'users', userId)
      await updateDoc(userDocRef, {
        banned: !banned,
        bannedAt: !banned ? serverTimestamp() : null,
        updatedAt: serverTimestamp(),
      })
      await fetchUsers()
    } catch (error) {
      console.error('Erreur lors du ban/unban:', error)
    } finally {
      setActionLoading(null)
    }
  }

  const filteredUsers = users.filter((user) => {
    const matchesFilter = filter === 'all' || user.role === filter
    const matchesSearch = searchTerm === '' || 
      user.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.twitchUsername?.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const handleExport = () => {
    const csv = [
      ['Nom', 'Email', 'Rôle', 'Pseudo Twitch', 'Discord', 'Date d\'inscription', 'Statut'].join(','),
      ...filteredUsers.map(u => [
        u.displayName || '',
        u.email || '',
        u.role || 'user',
        u.twitchUsername || '',
        u.discordUsername || '',
        u.createdAt?.toDate ? new Date(u.createdAt.toDate()).toLocaleDateString('fr-FR') : 'N/A',
        u.banned ? 'Banni' : 'Actif'
      ].join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `users-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const stats = {
    total: users.length,
    users: users.filter(u => u.role === 'user').length,
    admins: users.filter(u => u.role === 'admin').length,
    superadmins: users.filter(u => u.role === 'superadmin').length,
    banned: users.filter(u => u.banned).length,
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'superadmin':
        return <span className="px-2 py-1 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-400 rounded text-xs font-medium flex items-center gap-1 border border-yellow-500/30">
          <Crown className="w-3 h-3" />
          Super Admin
        </span>
      case 'admin':
        return <span className="px-2 py-1 bg-primary-blue/20 text-primary-blue rounded text-xs font-medium flex items-center gap-1 border border-primary-blue/30">
          <Shield className="w-3 h-3" />
          Admin
        </span>
      default:
        return <span className="px-2 py-1 bg-gray-600/20 text-gray-400 rounded text-xs font-medium border border-gray-600/30">
          Utilisateur
        </span>
    }
  }

  return (
    <AdminRoute>
      <main className="min-h-screen pb-20 px-4">
        <div className="max-w-7xl mx-auto pt-8">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour au panel admin
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
              <Users className="w-8 h-8 text-primary-blue" />
              Gestion des Utilisateurs
            </h1>
            <p className="text-gray-400">Gérez les utilisateurs, rôles et permissions</p>
          </motion.div>

          {/* Statistiques */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-xl p-4"
            >
              <div className="text-gray-400 text-sm mb-1">Total</div>
              <div className="text-2xl font-bold text-white">{stats.total}</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-primary-dark-gray/50 border-2 border-gray-600/30 rounded-xl p-4"
            >
              <div className="text-gray-400 text-sm mb-1">Utilisateurs</div>
              <div className="text-2xl font-bold text-white">{stats.users}</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-primary-dark-gray/50 border-2 border-primary-blue/30 rounded-xl p-4"
            >
              <div className="text-gray-400 text-sm mb-1">Admins</div>
              <div className="text-2xl font-bold text-primary-blue">{stats.admins}</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-primary-dark-gray/50 border-2 border-yellow-500/30 rounded-xl p-4"
            >
              <div className="text-gray-400 text-sm mb-1">Super Admins</div>
              <div className="text-2xl font-bold text-yellow-400">{stats.superadmins}</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-primary-dark-gray/50 border-2 border-primary-red/30 rounded-xl p-4"
            >
              <div className="text-gray-400 text-sm mb-1">Bannis</div>
              <div className="text-2xl font-bold text-primary-red">{stats.banned}</div>
            </motion.div>
          </div>

          {/* Recherche et filtres */}
          <div className="mb-6 space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher par nom, email ou pseudo Twitch..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-primary-dark border border-primary-dark-gray rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-blue"
                />
              </div>
              <button
                onClick={handleExport}
                className="px-4 py-2 bg-primary-blue/10 hover:bg-primary-blue/20 text-primary-blue rounded-lg transition-colors border border-primary-blue/30 flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Exporter CSV
              </button>
            </div>
            <div className="flex flex-wrap gap-3">
              {(['all', 'user', 'admin', 'superadmin'] as const).map((role) => (
                <button
                  key={role}
                  onClick={() => setFilter(role)}
                  className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                    filter === role
                      ? role === 'superadmin' 
                        ? 'bg-yellow-500/20 text-yellow-400 border-2 border-yellow-500/30'
                        : role === 'admin'
                        ? 'bg-primary-blue text-white'
                        : 'bg-primary-blue text-white'
                      : 'bg-primary-dark-gray text-gray-400 hover:text-white border border-primary-dark-gray'
                  }`}
                >
                  {role === 'all' && `Tous (${stats.total})`}
                  {role === 'user' && `Utilisateurs (${stats.users})`}
                  {role === 'admin' && `Admins (${stats.admins})`}
                  {role === 'superadmin' && `Super Admins (${stats.superadmins})`}
                </button>
              ))}
            </div>
          </div>

          {/* Liste des utilisateurs */}
          <div className="grid gap-4">
            {loading ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                Aucun utilisateur trouvé
              </div>
            ) : (
              filteredUsers.map((user) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`bg-primary-dark-gray/50 border-2 rounded-xl p-6 transition-all ${
                    user.banned 
                      ? 'border-primary-red/50 bg-primary-red/5' 
                      : user.role === 'superadmin'
                      ? 'border-yellow-500/30'
                      : user.role === 'admin'
                      ? 'border-primary-blue/30'
                      : 'border-primary-blue/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                        user.role === 'superadmin'
                          ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
                          : user.role === 'admin'
                          ? 'bg-gradient-to-r from-primary-red to-primary-blue'
                          : 'bg-gradient-to-r from-gray-600 to-gray-700'
                      }`}>
                        {user.role === 'superadmin' ? (
                          <Crown className="w-8 h-8 text-white" />
                        ) : (
                          <User className="w-8 h-8 text-white" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <h3 className="text-xl font-bold text-white">{user.displayName || 'Sans nom'}</h3>
                          {getRoleBadge(user.role)}
                          {user.banned && (
                            <span className="px-2 py-1 bg-primary-red/20 text-primary-red rounded text-xs font-medium border border-primary-red/30 flex items-center gap-1">
                              <Ban className="w-3 h-3" />
                              Banni
                            </span>
                          )}
                          {user.uid === currentUser?.uid && (
                            <span className="px-2 py-1 bg-primary-blue/20 text-primary-blue rounded text-xs font-medium border border-primary-blue/30">
                              Vous
                            </span>
                          )}
                        </div>
                        <div className="space-y-1 text-sm">
                          <p className="text-gray-400 flex items-center gap-2">
                            <Mail className="w-4 h-4" />
                            {user.email}
                          </p>
                          {user.twitchUsername && (
                            <p className="text-gray-400 flex items-center gap-2">
                              <User className="w-4 h-4" />
                              Twitch: {user.twitchUsername}
                            </p>
                          )}
                          {user.discordUsername && (
                            <p className="text-gray-400 flex items-center gap-2">
                              <User className="w-4 h-4" />
                              Discord: {user.discordUsername}
                            </p>
                          )}
                          <p className="text-gray-500 flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            Inscrit le {user.createdAt?.toDate
                              ? new Date(user.createdAt.toDate()).toLocaleDateString('fr-FR')
                              : 'N/A'}
                          </p>
                          {user.bio && (
                            <p className="text-gray-400 mt-2 italic">{user.bio}</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => {
                          setSelectedUser(user)
                          setShowRoleModal(true)
                        }}
                        disabled={actionLoading === user.id || user.uid === currentUser?.uid}
                        className="px-4 py-2 bg-primary-blue/10 hover:bg-primary-blue/20 text-primary-blue rounded-lg transition-colors flex items-center gap-2 text-sm border border-primary-blue/30 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Settings className="w-4 h-4" />
                        Rôle
                      </button>
                      <button
                        onClick={() => {
                          setSelectedUser(user)
                          setShowPermissionsModal(true)
                        }}
                        className="px-4 py-2 bg-primary-purple/10 hover:bg-primary-purple/20 text-primary-purple rounded-lg transition-colors flex items-center gap-2 text-sm border border-primary-purple/30"
                      >
                        <Shield className="w-4 h-4" />
                        Permissions
                      </button>
                      <button
                        onClick={() => handleBan(user.id, user.banned || false)}
                        disabled={actionLoading === user.id || user.uid === currentUser?.uid}
                        className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm border ${
                          user.banned
                            ? 'bg-green-500/10 hover:bg-green-500/20 text-green-400 border-green-500/30'
                            : 'bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border-orange-500/30'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {user.banned ? <UserCheck className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                        {user.banned ? 'Débannir' : 'Bannir'}
                      </button>
                      {currentUser && users.find(u => u.uid === currentUser.uid)?.role === 'superadmin' && (
                        <button
                          onClick={() => {
                            setSelectedUser(user)
                            setShowDeleteModal(true)
                          }}
                          disabled={actionLoading === user.id || user.uid === currentUser.uid}
                          className="px-4 py-2 bg-primary-red/10 hover:bg-primary-red/20 text-primary-red rounded-lg transition-colors flex items-center gap-2 text-sm border border-primary-red/30 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="w-4 h-4" />
                          Supprimer
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Modal changement de rôle */}
        <AnimatePresence>
          {showRoleModal && selectedUser && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => {
                setShowRoleModal(false)
                setSelectedUser(null)
              }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-primary-dark border-2 border-primary-blue/30 rounded-xl p-6 max-w-md w-full"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-white">Changer le rôle</h3>
                  <button
                    onClick={() => {
                      setShowRoleModal(false)
                      setSelectedUser(null)
                    }}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-gray-400 mb-4">
                  Utilisateur: <span className="text-white font-medium">{selectedUser.displayName || selectedUser.email}</span>
                </p>
                <div className="space-y-2 mb-6">
                  {(['user', 'admin', 'superadmin'] as const).map((role) => (
                    <button
                      key={role}
                      onClick={() => handleRoleChange(selectedUser.uid, role)}
                      disabled={actionLoading === selectedUser.id}
                      className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                        selectedUser.role === role
                          ? 'border-primary-blue bg-primary-blue/10'
                          : 'border-primary-dark-gray hover:border-primary-blue/50'
                      } ${actionLoading === selectedUser.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-white font-medium">{getRoleBadge(role)}</div>
                          <div className="text-xs text-gray-400 mt-1">
                            {ROLE_PERMISSIONS[role].length} permissions
                          </div>
                        </div>
                        {selectedUser.role === role && (
                          <CheckCircle className="w-5 h-5 text-primary-blue" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modal permissions */}
        <AnimatePresence>
          {showPermissionsModal && selectedUser && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => {
                setShowPermissionsModal(false)
                setSelectedUser(null)
              }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-primary-dark border-2 border-primary-purple/30 rounded-xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <Shield className="w-5 h-5 text-primary-purple" />
                    Permissions
                  </h3>
                  <button
                    onClick={() => {
                      setShowPermissionsModal(false)
                      setSelectedUser(null)
                    }}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-gray-400 mb-4">
                  Rôle: {getRoleBadge(selectedUser.role)}
                </p>
                <div className="space-y-2">
                  {ROLE_PERMISSIONS[selectedUser.role]?.map((permission) => (
                    <div
                      key={permission.id}
                      className="bg-primary-dark-gray/50 border border-primary-dark-gray rounded-lg p-3"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span className="text-white font-medium text-sm">{permission.name}</span>
                      </div>
                      <p className="text-gray-400 text-xs ml-6">{permission.description}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modal suppression */}
        <AnimatePresence>
          {showDeleteModal && selectedUser && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => {
                setShowDeleteModal(false)
                setSelectedUser(null)
              }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-primary-dark border-2 border-primary-red/30 rounded-xl p-6 max-w-md w-full"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-primary-red/20 rounded-full flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-primary-red" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Supprimer l&apos;utilisateur</h3>
                    <p className="text-gray-400 text-sm">Cette action est irréversible</p>
                  </div>
                </div>
                <p className="text-gray-300 mb-6">
                  Êtes-vous sûr de vouloir supprimer définitivement <span className="font-bold text-white">{selectedUser.displayName || selectedUser.email}</span> ?
                  Toutes les données associées seront perdues.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowDeleteModal(false)
                      setSelectedUser(null)
                    }}
                    className="flex-1 px-4 py-2 bg-primary-dark-gray hover:bg-primary-dark-gray/80 text-white rounded-lg transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={() => handleDelete(selectedUser.id, selectedUser.email)}
                    disabled={actionLoading === selectedUser.id}
                    className="flex-1 px-4 py-2 bg-primary-red hover:bg-primary-red/80 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {actionLoading === selectedUser.id ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Suppression...
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-4 h-4" />
                        Supprimer
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </AdminRoute>
  )
}
