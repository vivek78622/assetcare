'use client'

import { useAuth } from '@/context/FirebaseAuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, Users, Building2, Settings, LogOut, ToggleLeft, ToggleRight, UserCheck, UserX } from 'lucide-react'
import { collection, getDocs, query, where, updateDoc, doc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import ManagerRequestsPanel from '@/components/admin/ManagerRequestsPanel'

export default function AdminDashboard() {
  const { userProfile, loading, logout } = useAuth()
  const router = useRouter()
  const [managers, setManagers] = useState<any[]>([])
  const [managerRequests, setManagerRequests] = useState<any[]>([])
  const [loadingManagers, setLoadingManagers] = useState(true)
  const [showRequests, setShowRequests] = useState(true)
  const [showAllManagers, setShowAllManagers] = useState(false)
  const [stats, setStats] = useState({
    totalUsers: 0,
    companies: 0,
    managers: 0,
    systemStatus: 'Active'
  })

  const handleLogout = async () => {
    try {
      await logout()
      router.push('/login')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const loadManagers = async () => {
    try {
      setLoadingManagers(true)
      const [usersSnap, managersSnap] = await Promise.all([
        getDocs(collection(db, 'users')),
        getDocs(query(collection(db, 'users'), where('role', '==', 'manager')))
      ])
      
      const allUsers = usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      const managersData = managersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      
      const uniqueCompanies = new Set(allUsers.filter(u => u.companyId).map(u => u.companyId))
      
      setManagers(managersData)
      setStats({
        totalUsers: allUsers.length,
        companies: uniqueCompanies.size,
        managers: managersData.length,
        systemStatus: 'Active'
      })
    } catch (error) {
      console.error('Failed to load managers:', error)
    } finally {
      setLoadingManagers(false)
    }
  }

  const toggleManagerVisibility = async (managerId: string, currentVisibility: boolean) => {
    try {
      await updateDoc(doc(db, 'users', managerId), {
        showOnDashboard: !currentVisibility
      })
      setManagers(prev => prev.map(manager => 
        manager.id === managerId 
          ? { ...manager, showOnDashboard: !currentVisibility }
          : manager
      ))
    } catch (error) {
      console.error('Failed to toggle manager visibility:', error)
    }
  }

  useEffect(() => {
    if (!loading && (!userProfile || userProfile.role !== 'admin')) {
      router.push('/login')
    } else if (userProfile?.role === 'admin') {
      loadManagers()
    }
  }, [userProfile, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!userProfile || userProfile.role !== 'admin') {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
                <p className="text-slate-600">Manage system users and requests</p>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="flex items-center gap-2 hover:bg-red-50 hover:border-red-200 hover:text-red-600"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
        >
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Total Users</p>
                <p className="text-2xl font-bold text-slate-900">{loadingManagers ? '--' : stats.totalUsers}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Companies</p>
                <p className="text-2xl font-bold text-slate-900">{loadingManagers ? '--' : stats.companies}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Managers</p>
                <p className="text-2xl font-bold text-slate-900">{loadingManagers ? '--' : stats.managers}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Settings className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">System Status</p>
                <p className="text-2xl font-bold text-green-600">Active</p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Toggle Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-900">View Controls</h2>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowRequests(!showRequests)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors hover:bg-slate-100"
                >
                  {showRequests ? (
                    <>
                      <ToggleRight className="h-5 w-5 text-blue-600" />
                      <span className="text-sm text-blue-600 font-medium">Requests</span>
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="h-5 w-5 text-slate-400" />
                      <span className="text-sm text-slate-500 font-medium">Requests</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => setShowAllManagers(!showAllManagers)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors hover:bg-slate-100"
                >
                  {showAllManagers ? (
                    <>
                      <ToggleRight className="h-5 w-5 text-green-600" />
                      <span className="text-sm text-green-600 font-medium">All Managers</span>
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="h-5 w-5 text-slate-400" />
                      <span className="text-sm text-slate-500 font-medium">All Managers</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Manager Requests */}
        {showRequests && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <ManagerRequestsPanel />
          </motion.div>
        )}

        {/* All Managers */}
        {showAllManagers && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-green-100 rounded-xl">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">All Managers</h2>
                  <p className="text-slate-600">View and manage all registered managers</p>
                </div>
              </div>
              
              {loadingManagers ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600" />
                </div>
              ) : managers.length > 0 ? (
                <div className="space-y-4">
                  {managers.map((manager) => (
                    <div key={manager.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <UserCheck className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">
                            {manager.firstName} {manager.lastName}
                          </p>
                          <p className="text-sm text-slate-600">{manager.email}</p>
                          <p className="text-xs text-slate-500">Company: {manager.companyId}</p>
                          <p className="text-xs text-green-600">Status: Active Manager</p>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleManagerVisibility(manager.id, manager.showOnDashboard)}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg transition-colors hover:bg-slate-100"
                      >
                        {manager.showOnDashboard ? (
                          <>
                            <ToggleRight className="h-5 w-5 text-green-600" />
                            <span className="text-sm text-green-600 font-medium">Visible</span>
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="h-5 w-5 text-slate-400" />
                            <span className="text-sm text-slate-500 font-medium">Hidden</span>
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <Users className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                  <p className="font-medium">No Managers Found</p>
                  <p className="text-sm">Managers will appear here once they register</p>
                </div>
              )}
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  )
}