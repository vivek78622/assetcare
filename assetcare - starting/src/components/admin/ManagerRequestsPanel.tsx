'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Check, X, Clock, User, Building2, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ManagerRequestService, ManagerRequest } from '@/lib/managerRequestService'
import { AuthService } from '@/lib/authService'
import { toast } from '@/lib/utils'
import { useConfirmDialog } from '@/hooks/useConfirmDialog'
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog'

export default function ManagerRequestsPanel() {
  const [requests, setRequests] = useState<ManagerRequest[]>([])
  const [loading, setLoading] = useState(true)
  const { isOpen, config, isLoading, showConfirmDialog, closeDialog, handleConfirm } = useConfirmDialog()

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    try {
      const pendingRequests = await ManagerRequestService.getPendingRequests()
      setRequests(pendingRequests)
    } catch (error) {
      console.error('Error loading requests:', error)
      toast.error('Failed to load manager requests')
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (request: ManagerRequest) => {
    showConfirmDialog({
      title: 'Approve Manager Request',
      message: `Are you sure you want to approve the manager request for ${request.firstName} ${request.lastName}? This will create a new manager account for ${request.companyName}.`,
      confirmText: 'Approve Request',
      cancelText: 'Cancel',
      type: 'info',
      onConfirm: async () => {
        try {
          // Approve the request
          await ManagerRequestService.approveRequest(request.id)
          
          // Create manager account with their chosen password
          await AuthService.register(
            request.email,
            request.password,
            'manager',
            undefined,
            request.firstName,
            request.lastName
          )
          
          toast.success(`Manager account created for ${request.firstName} ${request.lastName}`)
          loadRequests() // Refresh the list
        } catch (error: any) {
          console.error('Error approving request:', error)
          toast.error(error.message || 'Failed to approve request')
          throw error
        }
      }
    })
  }

  const handleReject = async (requestId: string, requestName: string) => {
    showConfirmDialog({
      title: 'Reject Manager Request',
      message: `Are you sure you want to reject the manager request from ${requestName}? This action cannot be undone and they will need to submit a new request.`,
      confirmText: 'Reject Request',
      cancelText: 'Cancel',
      type: 'warning',
      onConfirm: async () => {
        try {
          await ManagerRequestService.rejectRequest(requestId)
          toast.success('Request rejected')
          loadRequests() // Refresh the list
        } catch (error: any) {
          console.error('Error rejecting request:', error)
          toast.error(error.message || 'Failed to reject request')
          throw error
        }
      }
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Manager Requests</h2>
        <Badge variant="secondary" className="text-sm">
          {requests.length} pending
        </Badge>
      </div>

      {requests.length === 0 ? (
        <Card className="p-8 text-center">
          <Clock className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-600 mb-2">No Pending Requests</h3>
          <p className="text-slate-500">All manager requests have been processed.</p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {requests.map((request, index) => (
            <motion.div
              key={request.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">
                          {request.firstName} {request.lastName}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Mail className="w-4 h-4" />
                          {request.email}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Building2 className="w-4 h-4" />
                      <span className="font-medium">Company:</span>
                      {request.companyName}
                    </div>

                    <div className="text-xs text-slate-500">
                      Requested on {request.createdAt.toLocaleDateString()}
                    </div>
                  </div>

                  <div className="flex gap-2 ml-4">
                    <Button
                      onClick={() => handleApprove(request)}
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      <Check className="w-4 h-4 mr-1" />
                      Approve
                    </Button>
                    <Button
                      onClick={() => handleReject(request.id, `${request.firstName} ${request.lastName}`)}
                      size="sm"
                      variant="outline"
                      className="border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <X className="w-4 h-4 mr-1" />
                      Reject
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
      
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
    </div>
  )
}