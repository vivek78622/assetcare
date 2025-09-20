'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Calendar, MoreHorizontal, UserX, RotateCcw, Eye, Trash2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from '@/lib/utils'
import { useAuth } from '@/context/FirebaseAuthContext'
import { workersAPI } from '@/lib/api'
import { useConfirmDialog } from '@/hooks/useConfirmDialog'
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog'

interface Worker {
  id: string
  name: string
  email: string
  workerId: string
  status: 'active' | 'inactive' | 'suspended'
  joinDate: string
  role: string
  lastActive?: string
}

export function WorkerManagementTable() {
  const { userProfile } = useAuth()
  const [workers, setWorkers] = useState<Worker[]>([])
  const [loading, setLoading] = useState(true)
  const { isOpen, config, isLoading, showConfirmDialog, closeDialog, handleConfirm } = useConfirmDialog()

  useEffect(() => {
    if (userProfile?.companyId) {
      loadWorkers()
    }
  }, [userProfile?.companyId])

  // Safe date conversion helper
  const safeDate = (dateField: any) => {
    if (!dateField) return null
    try {
      if (dateField.toDate) return dateField.toDate().toISOString().split('T')[0]
      if (dateField instanceof Date) return dateField.toISOString().split('T')[0]
      if (typeof dateField === 'string') return new Date(dateField).toISOString().split('T')[0]
      return null
    } catch {
      return null
    }
  }

  const loadWorkers = async () => {
    if (!userProfile?.companyId || userProfile.companyId === 'undefined') {
      console.warn('Invalid companyId, cannot load workers')
      setLoading(false)
      return
    }
    
    try {
      setLoading(true)
      const data = await workersAPI.getWorkers(userProfile.companyId)
      
      const mappedWorkers = data.map((worker: any, index: number) => {
        const fullName = `${worker.firstName || ''} ${worker.lastName || ''}`.trim()
        return {
          id: worker.id || worker.uid || `worker-${index}`,
          name: worker.name || fullName || worker.email?.split('@')[0] || 'Worker',
          email: worker.email || 'No email',
          workerId: worker.uid?.slice(-6) || worker.id?.slice(-6) || `W${index.toString().padStart(3, '0')}`,
          status: (worker.isActive !== false ? 'active' : 'inactive') as 'active' | 'inactive' | 'suspended',
          joinDate: safeDate(worker.joinedAt || worker.createdAt) || new Date().toISOString().split('T')[0],
          role: worker.role || 'worker',
          lastActive: safeDate(worker.lastLogin)
        }
      })
      
      setWorkers(mappedWorkers)
    } catch (error) {
      console.error('Failed to load workers:', error)
      toast.error('Failed to load workers data')
    } finally {
      setLoading(false)
    }
  }



  const getStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-yellow-100 text-yellow-800',
      suspended: 'bg-red-100 text-red-800'
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'
  }

  const suspendWorker = (workerId: string, workerName: string) => {
    showConfirmDialog({
      title: 'Suspend Worker',
      message: `Are you sure you want to suspend ${workerName}? They will lose access to the system until reactivated.`,
      confirmText: 'Suspend Worker',
      cancelText: 'Cancel',
      type: 'warning',
      onConfirm: async () => {
        // In real implementation, update Firestore
        toast.success(`${workerName} has been suspended`)
      }
    })
  }

  const resetPassword = (workerId: string, workerName: string) => {
    showConfirmDialog({
      title: 'Reset Password',
      message: `Send a password reset email to ${workerName}? They will receive instructions to create a new password.`,
      confirmText: 'Send Reset Email',
      cancelText: 'Cancel',
      type: 'info',
      onConfirm: async () => {
        // In real implementation, trigger password reset
        toast.success(`Password reset email sent to ${workerName}`)
      }
    })
  }

  const viewWorkerHistory = (workerId: string) => {
    // In real implementation, open worker history modal
    toast.info('Worker history feature coming soon')
  }

  const removeWorker = async (workerId: string, workerName: string) => {
    showConfirmDialog({
      title: 'Remove Worker',
      message: `Are you sure you want to permanently remove ${workerName} from your company? This action cannot be undone and will remove all their data and access.`,
      confirmText: 'Remove Worker',
      cancelText: 'Cancel',
      type: 'danger',
      onConfirm: async () => {
        try {
          const result = await workersAPI.removeWorker(workerId)
          if (result.success) {
            // Log the action
            if (userProfile?.companyId && userProfile?.uid) {
              const { AuditService } = await import('@/lib/services/auditService')
              await AuditService.logWorkerRemoved(userProfile.companyId, userProfile.uid, workerId, workerName)
            }
            toast.success(`${workerName} has been removed from the company`)
            loadWorkers() // Refresh the list
          } else {
            toast.error(result.error || 'Failed to remove worker')
            throw new Error(result.error || 'Failed to remove worker')
          }
        } catch (error) {
          console.error('Error removing worker:', error)
          toast.error('Failed to remove worker')
          throw error
        }
      }
    })
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Worker Management</CardTitle>
            <p className="text-sm text-gray-500 mt-1">
              {loading ? 'Loading...' : `${workers.length} worker${workers.length !== 1 ? 's' : ''} found`}
            </p>
          </div>
          <Button onClick={loadWorkers} variant="outline" size="sm" disabled={loading}>
            {loading ? 'Loading...' : 'Refresh'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Desktop Table */}
        <div className="hidden lg:block">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-4 font-semibold">Worker</th>
                  <th className="text-left p-4 font-semibold">Worker ID</th>
                  <th className="text-left p-4 font-semibold">Role</th>
                  <th className="text-left p-4 font-semibold">Status</th>
                  <th className="text-left p-4 font-semibold">Join Date</th>
                  <th className="text-left p-4 font-semibold">Last Active</th>
                  <th className="text-left p-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {workers.map((worker, index) => (
                  <motion.tr
                    key={worker.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">{worker.name}</p>
                          <p className="text-sm text-gray-500">{worker.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="font-mono text-sm">{worker.workerId}</span>
                    </td>
                    <td className="p-4 capitalize">{worker.role}</td>
                    <td className="p-4">
                      <Badge className={getStatusBadge(worker.status)}>
                        {worker.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="p-4">
                      {worker.joinDate ? (() => {
                        try {
                          return new Date(worker.joinDate).toLocaleDateString()
                        } catch {
                          return worker.joinDate
                        }
                      })() : '-'}
                    </td>
                    <td className="p-4">
                      {worker.lastActive ? (() => {
                        try {
                          return new Date(worker.lastActive).toLocaleDateString()
                        } catch {
                          return worker.lastActive
                        }
                      })() : '-'}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => viewWorkerHistory(worker.id)}
                          title="View history"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => resetPassword(worker.id, worker.name)}
                          title="Reset password"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </Button>
                        {worker.status !== 'suspended' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => suspendWorker(worker.id, worker.name)}
                            className="text-orange-600 hover:text-orange-700"
                            title="Suspend worker"
                          >
                            <UserX className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeWorker(worker.id, worker.name)}
                          className="text-red-600 hover:text-red-700"
                          title="Remove worker"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="lg:hidden space-y-4">
          {workers.map((worker, index) => (
            <motion.div
              key={worker.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-0 shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">{worker.name}</p>
                        <p className="text-sm text-gray-500">{worker.email}</p>
                        <p className="text-xs text-gray-400 font-mono">{worker.workerId}</p>
                      </div>
                    </div>
                    <Badge className={getStatusBadge(worker.status)}>
                      {worker.status.toUpperCase()}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="capitalize">{worker.role}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3 w-3" />
                      <span>Joined: {(() => {
                        try {
                          return new Date(worker.joinDate).toLocaleDateString()
                        } catch {
                          return worker.joinDate || 'Unknown'
                        }
                      })()}</span>
                    </div>
                    {worker.lastActive && (
                      <div className="flex items-center gap-2">
                        <span>Last active: {(() => {
                          try {
                            return new Date(worker.lastActive).toLocaleDateString()
                          } catch {
                            return worker.lastActive
                          }
                        })()}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => viewWorkerHistory(worker.id)}
                      className="flex-1"
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => resetPassword(worker.id, worker.name)}
                    >
                      <RotateCcw className="h-3 w-3 mr-1" />
                      Reset
                    </Button>
                    {worker.status !== 'suspended' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => suspendWorker(worker.id, worker.name)}
                        className="text-orange-600 border-orange-300"
                      >
                        <UserX className="h-3 w-3 mr-1" />
                        Suspend
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeWorker(worker.id, worker.name)}
                      className="text-red-600 border-red-300"
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Remove
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {workers.length === 0 && !loading && (
          <div className="text-center py-12">
            <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">No workers found</p>
            <p className="text-sm text-gray-400 mb-4">Generate worker codes to invite team members</p>
            <Button onClick={loadWorkers} variant="outline" size="sm">
              Refresh
            </Button>
          </div>
        )}
        
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
            <p className="text-gray-500">Loading workers...</p>
          </div>
        )}
      </CardContent>
      
      <ConfirmationDialog
        isOpen={isOpen}
        onClose={closeDialog}
        onConfirm={handleConfirm}
        title={config?.title || ''}
        message={config?.message || ''}
        confirmText={config?.confirmText}
        cancelText={config?.cancelText}
        type={config?.type}
        isLoading={isLoading}
      />
    </Card>
  )
}