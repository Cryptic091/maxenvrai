'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AdminRoute from '@/components/AdminRoute'
import Link from 'next/link'
import { 
  Shield, ArrowLeft, Plus, Edit, Trash2, X, Save, CheckCircle, 
  AlertTriangle, Users, Settings, Key, Eye, EyeOff, Search, Crown,
  Sparkles, Zap, Lock, Unlock, TrendingUp, Activity
} from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, getDocs, doc, setDoc, deleteDoc, updateDoc, query, orderBy } from 'firebase/firestore'
import { useAuth } from '@/contexts/AuthContext'

interface Permission {
  id: string
  name: string
  description: string
  category: string
}

interface Role {
  id: string
  name: string
  description: string
  permissions: string[]
  color: string
  isSystem: boolean
  createdAt: any
  updatedAt?: any
  userCount?: number
}

const ALL_PERMISSIONS: Permission[] = [
  // Profil
  { id: 'view_profile', name: 'Voir son profil', description: 'Accès à son propre profil', category: 'Profil' },
  { id: 'edit_profile', name: 'Modifier son profil', description: 'Modifier ses propres informations', category: 'Profil' },
  { id: 'view_other_profiles', name: 'Voir les autres profils', description: 'Voir les profils des autres utilisateurs', category: 'Profil' },
  
  // Utilisateurs
  { id: 'view_users', name: 'Voir les utilisateurs', description: 'Lister tous les utilisateurs', category: 'Utilisateurs' },
  { id: 'edit_users', name: 'Modifier les utilisateurs', description: 'Modifier les informations des utilisateurs', category: 'Utilisateurs' },
  { id: 'delete_users', name: 'Supprimer les utilisateurs', description: 'Supprimer définitivement des comptes', category: 'Utilisateurs' },
  { id: 'ban_users', name: 'Bannir des utilisateurs', description: 'Bannir ou débannir des utilisateurs', category: 'Utilisateurs' },
  { id: 'manage_roles', name: 'Gérer les rôles', description: 'Créer et modifier les rôles', category: 'Utilisateurs' },
  
  // Planning
  { id: 'view_schedule', name: 'Voir le planning', description: 'Voir le planning des streams', category: 'Planning' },
  { id: 'edit_schedule', name: 'Modifier le planning', description: 'Ajouter, modifier ou supprimer des événements', category: 'Planning' },
  
  // Messages
  { id: 'view_messages', name: 'Voir les messages', description: 'Lire les messages de contact', category: 'Messages' },
  { id: 'reply_messages', name: 'Répondre aux messages', description: 'Envoyer des réponses aux utilisateurs', category: 'Messages' },
  { id: 'delete_messages', name: 'Supprimer les messages', description: 'Supprimer des messages de contact', category: 'Messages' },
  
  // Statistiques
  { id: 'view_stats', name: 'Voir les statistiques', description: 'Voir les statistiques du site', category: 'Statistiques' },
  { id: 'edit_stats', name: 'Modifier les statistiques', description: 'Modifier les statistiques affichées', category: 'Statistiques' },
  
  // Paramètres
  { id: 'view_settings', name: 'Voir les paramètres', description: 'Accéder aux paramètres du site', category: 'Paramètres' },
  { id: 'edit_settings', name: 'Modifier les paramètres', description: 'Modifier les paramètres système', category: 'Paramètres' },
  
  // Admin
  { id: 'access_admin', name: 'Accès au panel admin', description: 'Accéder au panel d\'administration', category: 'Admin' },
  { id: 'manage_admins', name: 'Gérer les admins', description: 'Créer et supprimer des admins', category: 'Admin' },
]

const SYSTEM_ROLES = ['user', 'admin', 'superadmin']

export default function AdminRolesPage() {
  const { user: currentUser } = useAuth()
  const [roles, setRoles] = useState<Role[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: [] as string[],
    color: '#2196F3',
  })

  useEffect(() => {
    fetchRoles()
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    if (!db) return
    try {
      const usersRef = collection(db, 'users')
      const snapshot = await getDocs(usersRef)
      const usersData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      setUsers(usersData)
    } catch (error) {
      console.error('Erreur lors de la récupération des utilisateurs:', error)
    }
  }

  const fetchRoles = async () => {
    if (!db) return

    try {
      // Récupérer les rôles personnalisés depuis Firestore
      const rolesRef = collection(db, 'roles')
      const snapshot = await getDocs(rolesRef)
      const customRoles = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Role[]

      // Créer les rôles système par défaut
      const systemRoles: Role[] = [
        {
          id: 'user',
          name: 'Utilisateur',
          description: 'Rôle par défaut pour tous les utilisateurs',
          permissions: ['view_profile', 'edit_profile'],
          color: '#6B7280',
          isSystem: true,
          createdAt: null,
        },
        {
          id: 'admin',
          name: 'Administrateur',
          description: 'Accès complet au panel admin',
          permissions: [
            'view_profile', 'edit_profile', 'view_users', 'edit_users', 'ban_users',
            'view_schedule', 'edit_schedule', 'view_messages', 'reply_messages', 'delete_messages',
            'view_stats', 'edit_stats', 'view_settings', 'access_admin'
          ],
          color: '#2196F3',
          isSystem: true,
          createdAt: null,
        },
        {
          id: 'superadmin',
          name: 'Super Administrateur',
          description: 'Accès complet avec gestion des admins',
          permissions: ALL_PERMISSIONS.map(p => p.id),
          color: '#F59E0B',
          isSystem: true,
          createdAt: null,
        },
      ]

      // Compter les utilisateurs par rôle
      const rolesWithCounts = [...systemRoles, ...customRoles].map(role => ({
        ...role,
        userCount: users.filter(u => u.role === role.id).length
      }))

      setRoles(rolesWithCounts)
    } catch (error) {
      console.error('Erreur lors de la récupération des rôles:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (users.length > 0) {
      fetchRoles()
    }
  }, [users])

  const handleCreateRole = async () => {
    if (!db || !formData.name.trim()) return

    // Vérifier que le nom n'existe pas déjà
    if (roles.some(r => r.name.toLowerCase() === formData.name.toLowerCase())) {
      alert('Un rôle avec ce nom existe déjà')
      return
    }

    setActionLoading('create')
    try {
      const roleId = formData.name.toLowerCase().replace(/\s+/g, '_')
      const newRole: Role = {
        id: roleId,
        name: formData.name,
        description: formData.description,
        permissions: formData.permissions,
        color: formData.color,
        isSystem: false,
        createdAt: new Date(),
      }

      await setDoc(doc(db, 'roles', roleId), newRole)
      await fetchRoles()
      setShowCreateModal(false)
      setFormData({ name: '', description: '', permissions: [], color: '#2196F3' })
    } catch (error) {
      console.error('Erreur lors de la création:', error)
      alert('Erreur lors de la création du rôle')
    } finally {
      setActionLoading(null)
    }
  }

  const handleUpdateRole = async () => {
    if (!db || !selectedRole || selectedRole.isSystem) return

    setActionLoading(selectedRole.id)
    try {
      await updateDoc(doc(db, 'roles', selectedRole.id), {
        name: formData.name,
        description: formData.description,
        permissions: formData.permissions,
        color: formData.color,
        updatedAt: new Date(),
      })
      await fetchRoles()
      setShowEditModal(false)
      setSelectedRole(null)
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error)
      alert('Erreur lors de la mise à jour')
    } finally {
      setActionLoading(null)
    }
  }

  const handleDeleteRole = async () => {
    if (!db || !selectedRole || selectedRole.isSystem) return

    setActionLoading(selectedRole.id)
    try {
      // Vérifier si des utilisateurs utilisent ce rôle
      const usersWithRole = users.filter(u => u.role === selectedRole.id)

      if (usersWithRole.length > 0) {
        alert(`Impossible de supprimer ce rôle : ${usersWithRole.length} utilisateur(s) l'utilisent encore. Réassignez-les d'abord.`)
        setActionLoading(null)
        return
      }

      await deleteDoc(doc(db, 'roles', selectedRole.id))
      await fetchRoles()
      setShowDeleteModal(false)
      setSelectedRole(null)
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
      alert('Erreur lors de la suppression')
    } finally {
      setActionLoading(null)
    }
  }

  const togglePermission = (permissionId: string) => {
    if (formData.permissions.includes(permissionId)) {
      setFormData({
        ...formData,
        permissions: formData.permissions.filter(p => p !== permissionId),
      })
    } else {
      setFormData({
        ...formData,
        permissions: [...formData.permissions, permissionId],
      })
    }
  }

  const filteredRoles = roles.filter((role) => {
    const matchesSearch = searchTerm === '' || 
      role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      role.description.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  const permissionsByCategory = ALL_PERMISSIONS.reduce((acc, perm) => {
    if (!acc[perm.category]) {
      acc[perm.category] = []
    }
    acc[perm.category].push(perm)
    return acc
  }, {} as Record<string, Permission[]>)

  const categories = Object.keys(permissionsByCategory)

  const openEditModal = (role: Role) => {
    setSelectedRole(role)
    setFormData({
      name: role.name,
      description: role.description,
      permissions: role.permissions,
      color: role.color,
    })
    setShowEditModal(true)
  }

  const openCreateModal = () => {
    setFormData({ name: '', description: '', permissions: [], color: '#2196F3' })
    setShowCreateModal(true)
  }

  const stats = {
    total: roles.length,
    system: roles.filter(r => r.isSystem).length,
    custom: roles.filter(r => !r.isSystem).length,
    totalUsers: users.length,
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
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                  <div className="relative">
                    <div className="absolute inset-0 bg-primary-purple rounded-lg blur-lg opacity-50" />
                    <Shield className="w-8 h-8 text-primary-purple relative" />
                  </div>
                  Gestion des Rôles et Permissions
                </h1>
                <p className="text-gray-400">Créez et gérez les rôles avec leurs permissions personnalisées</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={openCreateModal}
                className="px-6 py-3 bg-gradient-to-r from-primary-red via-primary-purple to-primary-blue hover:from-primary-red/80 hover:via-primary-purple/80 hover:to-primary-blue/80 text-white font-bold rounded-lg transition-all duration-300 glow-red flex items-center gap-2 shadow-lg"
              >
                <Plus className="w-5 h-5" />
                Nouveau Rôle
              </motion.button>
            </div>
          </motion.div>

          {/* Statistiques */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-br from-primary-blue/20 to-primary-purple/20 border-2 border-primary-blue/30 rounded-xl p-4 backdrop-blur-sm"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="text-gray-400 text-sm">Total Rôles</div>
                <Shield className="w-5 h-5 text-primary-blue" />
              </div>
              <div className="text-3xl font-bold text-white">{stats.total}</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-gray-600/20 to-gray-700/20 border-2 border-gray-600/30 rounded-xl p-4 backdrop-blur-sm"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="text-gray-400 text-sm">Système</div>
                <Lock className="w-5 h-5 text-gray-400" />
              </div>
              <div className="text-3xl font-bold text-white">{stats.system}</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-primary-purple/20 to-primary-red/20 border-2 border-primary-purple/30 rounded-xl p-4 backdrop-blur-sm"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="text-gray-400 text-sm">Personnalisés</div>
                <Sparkles className="w-5 h-5 text-primary-purple" />
              </div>
              <div className="text-3xl font-bold text-white">{stats.custom}</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-gradient-to-br from-primary-orange/20 to-primary-red/20 border-2 border-primary-orange/30 rounded-xl p-4 backdrop-blur-sm"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="text-gray-400 text-sm">Utilisateurs</div>
                <Users className="w-5 h-5 text-primary-orange" />
              </div>
              <div className="text-3xl font-bold text-white">{stats.totalUsers}</div>
            </motion.div>
          </div>

          {/* Recherche */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un rôle..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-primary-dark border-2 border-primary-dark-gray rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-purple focus:border-primary-purple transition-all"
              />
            </div>
          </div>

          {/* Liste des rôles */}
          <div className="grid gap-4">
            {loading ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 border-4 border-primary-purple border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            ) : filteredRoles.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <Shield className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Aucun rôle trouvé</p>
              </div>
            ) : (
              filteredRoles.map((role, index) => (
                <motion.div
                  key={role.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="group relative bg-gradient-to-br from-primary-dark-gray/80 to-primary-dark/80 border-2 rounded-xl p-6 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 overflow-hidden"
                  style={{ 
                    borderColor: `${role.color}40`,
                  }}
                >
                  {/* Effet de glow au survol */}
                  <div 
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl"
                    style={{ backgroundColor: role.color }}
                  />
                  
                  <div className="relative z-10 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <motion.div
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className="w-20 h-20 rounded-2xl flex items-center justify-center shadow-lg relative overflow-hidden"
                        style={{ 
                          backgroundColor: `${role.color}20`, 
                          border: `3px solid ${role.color}50`,
                        }}
                      >
                        <div 
                          className="absolute inset-0 opacity-20"
                          style={{ background: `linear-gradient(135deg, ${role.color} 0%, transparent 100%)` }}
                        />
                        {role.id === 'superadmin' ? (
                          <Crown className="w-10 h-10 relative z-10" style={{ color: role.color }} />
                        ) : (
                          <Shield className="w-10 h-10 relative z-10" style={{ color: role.color }} />
                        )}
                      </motion.div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <h3 className="text-2xl font-bold text-white">{role.name}</h3>
                          {role.isSystem ? (
                            <span className="px-3 py-1 bg-gray-600/30 text-gray-300 rounded-lg text-xs font-medium border border-gray-600/50 flex items-center gap-1">
                              <Lock className="w-3 h-3" />
                              Système
                            </span>
                          ) : (
                            <span className="px-3 py-1 bg-primary-purple/30 text-primary-purple rounded-lg text-xs font-medium border border-primary-purple/50 flex items-center gap-1">
                              <Sparkles className="w-3 h-3" />
                              Personnalisé
                            </span>
                          )}
                          <span 
                            className="px-3 py-1 rounded-lg text-xs font-medium border flex items-center gap-1"
                            style={{ 
                              backgroundColor: `${role.color}20`,
                              color: role.color,
                              borderColor: `${role.color}50`
                            }}
                          >
                            <Users className="w-3 h-3" />
                            {role.userCount || 0} utilisateur{role.userCount !== 1 ? 's' : ''}
                          </span>
                          <span className="px-3 py-1 bg-primary-dark border border-primary-dark-gray rounded-lg text-xs text-gray-400">
                            {role.permissions.length} permission{role.permissions.length > 1 ? 's' : ''}
                          </span>
                        </div>
                        <p className="text-gray-400 mb-4">{role.description}</p>
                        <div className="flex flex-wrap gap-2">
                          {role.permissions.slice(0, 6).map((permId) => {
                            const perm = ALL_PERMISSIONS.find(p => p.id === permId)
                            return perm ? (
                              <span
                                key={permId}
                                className="px-2 py-1 bg-primary-dark border border-primary-dark-gray rounded-md text-xs text-gray-300 flex items-center gap-1"
                              >
                                <CheckCircle className="w-3 h-3 text-green-400" />
                                {perm.name}
                              </span>
                            ) : null
                          })}
                          {role.permissions.length > 6 && (
                            <span className="px-2 py-1 bg-primary-dark border border-primary-dark-gray rounded-md text-xs text-gray-400">
                              +{role.permissions.length - 6} autres
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => openEditModal(role)}
                        className="px-4 py-2 bg-primary-blue/10 hover:bg-primary-blue/20 text-primary-blue rounded-lg transition-colors flex items-center gap-2 text-sm border border-primary-blue/30"
                      >
                        <Edit className="w-4 h-4" />
                        Modifier
                      </motion.button>
                      {!role.isSystem && (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            setSelectedRole(role)
                            setShowDeleteModal(true)
                          }}
                          className="px-4 py-2 bg-primary-red/10 hover:bg-primary-red/20 text-primary-red rounded-lg transition-colors flex items-center gap-2 text-sm border border-primary-red/30"
                        >
                          <Trash2 className="w-4 h-4" />
                          Supprimer
                        </motion.button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Modal création/édition */}
        <AnimatePresence>
          {(showCreateModal || showEditModal) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto"
              onClick={() => {
                setShowCreateModal(false)
                setShowEditModal(false)
                setSelectedRole(null)
              }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-gradient-to-br from-primary-dark to-primary-dark-gray border-2 border-primary-purple/30 rounded-2xl p-8 max-w-5xl w-full max-h-[90vh] overflow-y-auto my-8 shadow-2xl"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-primary-purple to-primary-blue rounded-xl flex items-center justify-center">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-white">
                      {showCreateModal ? 'Créer un nouveau rôle' : 'Modifier le rôle'}
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      setShowCreateModal(false)
                      setShowEditModal(false)
                      setSelectedRole(null)
                    }}
                    className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-primary-dark-gray rounded-lg"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Informations de base */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Nom du rôle *
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        disabled={selectedRole?.isSystem}
                        className="w-full px-4 py-3 bg-primary-dark border-2 border-primary-dark-gray rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-purple focus:border-primary-purple transition-all disabled:opacity-50"
                        placeholder="Ex: Modérateur"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Couleur
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={formData.color}
                          onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                          disabled={selectedRole?.isSystem}
                          className="w-16 h-12 rounded-lg border-2 border-primary-dark-gray disabled:opacity-50 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={formData.color}
                          onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                          disabled={selectedRole?.isSystem}
                          className="flex-1 px-4 py-3 bg-primary-dark border-2 border-primary-dark-gray rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-purple focus:border-primary-purple disabled:opacity-50"
                          placeholder="#2196F3"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      disabled={selectedRole?.isSystem}
                      rows={3}
                      className="w-full px-4 py-3 bg-primary-dark border-2 border-primary-dark-gray rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-purple focus:border-primary-purple resize-none disabled:opacity-50"
                      placeholder="Description du rôle..."
                    />
                  </div>

                  {/* Permissions */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <label className="block text-sm font-medium text-gray-300">
                        Permissions ({formData.permissions.length} sélectionnée{formData.permissions.length > 1 ? 's' : ''})
                      </label>
                      <div className="flex gap-2">
                        {categories.map(cat => (
                          <button
                            key={cat}
                            onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                              selectedCategory === cat
                                ? 'bg-primary-purple/20 text-primary-purple border-2 border-primary-purple/50'
                                : 'bg-primary-dark-gray text-gray-400 border-2 border-primary-dark-gray hover:border-primary-purple/30'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {(selectedCategory ? [selectedCategory] : categories).map((category) => (
                        <div key={category} className="border-2 border-primary-dark-gray rounded-xl p-4 bg-primary-dark/50">
                          <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                            <Zap className="w-4 h-4 text-primary-purple" />
                            {category}
                          </h4>
                          <div className="grid md:grid-cols-2 gap-2">
                            {permissionsByCategory[category].map((perm) => (
                              <label
                                key={perm.id}
                                className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                                  formData.permissions.includes(perm.id)
                                    ? 'bg-primary-purple/10 border-primary-purple/50 shadow-lg shadow-primary-purple/20'
                                    : 'bg-primary-dark border-primary-dark-gray hover:border-primary-purple/30'
                                } ${selectedRole?.isSystem ? 'opacity-50 cursor-not-allowed' : ''}`}
                              >
                                <input
                                  type="checkbox"
                                  checked={formData.permissions.includes(perm.id)}
                                  onChange={() => togglePermission(perm.id)}
                                  disabled={selectedRole?.isSystem}
                                  className="mt-1 w-4 h-4 text-primary-purple rounded focus:ring-primary-purple"
                                />
                                <div className="flex-1">
                                  <div className="text-white text-sm font-medium">{perm.name}</div>
                                  <div className="text-gray-400 text-xs mt-1">{perm.description}</div>
                                </div>
                              </label>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-4 border-t-2 border-primary-dark-gray">
                    <button
                      onClick={() => {
                        setShowCreateModal(false)
                        setShowEditModal(false)
                        setSelectedRole(null)
                      }}
                      className="flex-1 px-4 py-3 bg-primary-dark-gray hover:bg-primary-dark-gray/80 text-white rounded-lg transition-colors font-medium"
                    >
                      Annuler
                    </button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={showCreateModal ? handleCreateRole : handleUpdateRole}
                      disabled={!formData.name.trim() || actionLoading !== null}
                      className="flex-1 px-4 py-3 bg-gradient-to-r from-primary-red via-primary-purple to-primary-blue hover:from-primary-red/80 hover:via-primary-purple/80 hover:to-primary-blue/80 text-white font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
                    >
                      {actionLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          {showCreateModal ? 'Création...' : 'Sauvegarde...'}
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          {showCreateModal ? 'Créer le rôle' : 'Sauvegarder'}
                        </>
                      )}
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modal suppression */}
        <AnimatePresence>
          {showDeleteModal && selectedRole && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4"
              onClick={() => {
                setShowDeleteModal(false)
                setSelectedRole(null)
              }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-gradient-to-br from-primary-dark to-primary-dark-gray border-2 border-primary-red/30 rounded-2xl p-6 max-w-md w-full shadow-2xl"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-primary-red/20 rounded-xl flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-primary-red" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Supprimer le rôle</h3>
                    <p className="text-gray-400 text-sm">Cette action est irréversible</p>
                  </div>
                </div>
                <p className="text-gray-300 mb-6">
                  Êtes-vous sûr de vouloir supprimer le rôle <span className="font-bold text-white">{selectedRole.name}</span> ?
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowDeleteModal(false)
                      setSelectedRole(null)
                    }}
                    className="flex-1 px-4 py-2 bg-primary-dark-gray hover:bg-primary-dark-gray/80 text-white rounded-lg transition-colors"
                  >
                    Annuler
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleDeleteRole}
                    disabled={actionLoading === selectedRole.id}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-primary-red to-primary-orange hover:from-primary-red/80 hover:to-primary-orange/80 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
                  >
                    {actionLoading === selectedRole.id ? (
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
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </AdminRoute>
  )
}
