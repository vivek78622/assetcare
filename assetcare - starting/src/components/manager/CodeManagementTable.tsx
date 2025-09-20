'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Copy, Trash2, Eye, MoreHorizontal, Key } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from '@/lib/utils'
import { useAuth } from '@/context/FirebaseAuthContext'
import { WorkerCodeService } from '@/lib/services/workerCodeService'

interface WorkerCode {
  id: string
  code: string
  status: 'active' | 'used' | 'expired'
  createdDate: string
  expiryDate?: string
  assignedWorker?: string
  role: string
}

export function CodeManagementTable() {
  const { userProfile } = useAuth()
  const [codes, setCodes] = useState<WorkerCode[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (userProfile?.companyId) {
      loadCodes()
    }
  }, [userProfile?.companyId])

  const loadCodes = async () => {
    if (!userProfile?.companyId || userProfile.companyId === 'undefined') {
      console.warn('Invalid companyId, cannot load codes')
      setLoading(false)
      return
    }
    
    try {
      setLoading(true)
      const data = await WorkerCodeService.getCodes(userProfile.companyId)
      
      const mappedCodes = data.map((code: any) => {
        // Safe date conversion helper
        const safeDate = (dateField: any) => {
          if (!dateField) return undefined
          try {
            if (dateField.toDate) return dateField.toDate().toISOString().split('T')[0]
            if (dateField instanceof Date) return dateField.toISOString().split('T')[0]
            if (typeof dateField === 'string') return new Date(dateField).toISOString().split('T')[0]
            return undefined
          } catch {
            return undefined
          }
        }
        
        return {
          id: code.code || `code-${Date.now()}`,
          code: code.code || 'Invalid Code',
          status: code.status || 'unknown',
          createdDate: safeDate(code.createdAt) || new Date().toISOString().split('T')[0],
          expiryDate: safeDate(code.expiryDate),
          assignedWorker: code.usedBy ? 'Worker' : undefined,
          role: 'worker'
        }
      })
      
      setCodes(mappedCodes)
    } catch (error) {
      console.error('Failed to load codes:', error)
      toast.error('Failed to load worker codes')
    } finally {
      setLoading(false)
    }
  }



  const getStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-green-100 text-green-800',
      used: 'bg-blue-100 text-blue-800',
      expired: 'bg-red-100 text-red-800'
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'
  }

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      toast.success('Code copied to clipboard!')
    } catch (error) {
      toast.error('Failed to copy code')
    }
  }

  const revokeCode = async (codeId: string) => {
    if (!userProfile?.companyId) return
    
    if (confirm('Are you sure you want to revoke this code?')) {
      try {
        await WorkerCodeService.revokeCode(userProfile.companyId, codeId)
        
        // Log the action
        const { AuditService } = await import('@/lib/services/auditService')
        await AuditService.logCodeRevoked(userProfile.companyId, userProfile.uid, codeId)
        
        toast.success('Code revoked successfully')
        loadCodes()
      } catch (error) {
        toast.error('Failed to revoke code')
      }
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Worker Codes Management</CardTitle>
      </CardHeader>
      <CardContent>
        {/* Desktop Table */}
        <div className="hidden lg:block">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-4 font-semibold">Code</th>
                  <th className="text-left p-4 font-semibold">Status</th>
                  <th className="text-left p-4 font-semibold">Role</th>
                  <th className="text-left p-4 font-semibold">Created</th>
                  <th className="text-left p-4 font-semibold">Expires</th>
                  <th className="text-left p-4 font-semibold">Assigned Worker</th>
                  <th className="text-left p-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {codes.map((code, index) => (
                  <motion.tr
                    key={code.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="p-4">
                      <span className="font-mono text-sm font-medium">{code.code}</span>
                    </td>
                    <td className="p-4">
                      <Badge className={getStatusBadge(code.status)}>
                        {code.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="p-4 capitalize">{code.role}</td>
                    <td className="p-4">{new Date(code.createdDate).toLocaleDateString()}</td>
                    <td className="p-4">
                      {code.expiryDate ? new Date(code.expiryDate).toLocaleDateString() : 'No expiry'}
                    </td>
                    <td className="p-4">{code.assignedWorker || '-'}</td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyCode(code.code)}
                          title="Copy code"
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        {code.status === 'active' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => revokeCode(code.id)}
                            className="text-red-600 hover:text-red-700"
                            title="Revoke code"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                        {code.assignedWorker && (
                          <Button
                            variant="ghost"
                            size="sm"
                            title="View worker details"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        )}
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
          {codes.map((code, index) => (
            <motion.div
              key={code.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-0 shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-mono text-sm font-medium">{code.code}</p>
                      <p className="text-xs text-gray-500 capitalize">{code.role}</p>
                    </div>
                    <Badge className={getStatusBadge(code.status)}>
                      {code.status.toUpperCase()}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    <div>Created: {new Date(code.createdDate).toLocaleDateString()}</div>
                    {code.expiryDate && (
                      <div>Expires: {new Date(code.expiryDate).toLocaleDateString()}</div>
                    )}
                    {code.assignedWorker && (
                      <div>Assigned to: {code.assignedWorker}</div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyCode(code.code)}
                      className="flex-1"
                    >
                      <Copy className="h-3 w-3 mr-1" />
                      Copy
                    </Button>
                    {code.status === 'active' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => revokeCode(code.id)}
                        className="text-red-600 border-red-300"
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Revoke
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {codes.length === 0 && !loading && (
          <div className="text-center py-12">
            <Key className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">No worker codes generated yet</p>
            <p className="text-sm text-gray-400">Generate your first worker code to invite team members</p>
          </div>
        )}
        
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
            <p className="text-gray-500">Loading codes...</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}