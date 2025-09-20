'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Check, X, Eye, Filter } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { useRescheduleRequests } from '@/hooks/useRescheduleRequests'
import { toast } from '@/lib/utils'

export default function ManagerReschedulePage() {
  const { requests, loading, updateStatus } = useRescheduleRequests()
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const filteredRequests = requests.filter(req => {
    const matchesSearch = req.taskName.toLowerCase().includes(search.toLowerCase()) ||
                         req.equipment.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = filter === 'all' || req.status === filter
    return matchesSearch && matchesStatus
  })

  const handleApprove = async (requestId: string) => {
    try {
      await updateStatus(requestId, 'approved', 'Request approved by manager')
      toast.success('Request approved successfully')
    } catch (error: any) {
      toast.error(error.message || 'Failed to approve request')
    }
  }

  const handleDecline = async (requestId: string) => {
    try {
      await updateStatus(requestId, 'declined', 'Request declined by manager')
      toast.success('Request declined')
    } catch (error: any) {
      toast.error(error.message || 'Failed to decline request')
    }
  }

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      declined: 'bg-red-100 text-red-800'
    }
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return '🟡'
      case 'approved': return '🟢'
      case 'declined': return '🔴'
      default: return '⚪'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Reschedule Requests</h1>
        <p className="text-gray-600 mt-2">Review and manage worker reschedule requests.</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <Input
              placeholder="Search by task or equipment..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1"
            />
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Requests</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="declined">Declined</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Requests List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-indigo-600" />
            Reschedule Requests ({filteredRequests.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Loading requests...</p>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No reschedule requests found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRequests.map((request, index) => (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="border-0 shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold">{request.taskName}</h3>
                          <p className="text-sm text-gray-600">{request.equipment}</p>
                          <p className="text-xs text-gray-500">Request ID: {request.id}</p>
                        </div>
                        <Badge className={getStatusColor(request.status)}>
                          {getStatusIcon(request.status)} {request.status.toUpperCase()}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                        <div>
                          <span className="text-gray-500">Original Date:</span>
                          <p className="font-medium">{request.originalDate ? new Date(request.originalDate.toDate ? request.originalDate.toDate() : request.originalDate).toLocaleDateString() : 'N/A'}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Requested Date:</span>
                          <p className="font-medium">{request.requestedDate ? new Date(request.requestedDate.toDate ? request.requestedDate.toDate() : request.requestedDate).toLocaleDateString() : 'N/A'}</p>
                        </div>
                      </div>
                      
                      <div className="mb-3">
                        <span className="text-gray-500 text-sm">Reason:</span>
                        <p className="text-sm mt-1">{request.reason}</p>
                      </div>
                      
                      <div className="mb-3">
                        <span className="text-gray-500 text-sm">Requested by:</span>
                        <p className="text-sm mt-1 font-medium">{request.requestedBy || 'Unknown Worker'}</p>
                      </div>
                      
                      {request.attachment && (
                        <div className="mb-3">
                          <span className="text-gray-500 text-sm">Attachment:</span>
                          <p className="text-sm mt-1 text-blue-600 underline cursor-pointer">{request.attachment}</p>
                        </div>
                      )}
                      
                      {request.managerRemarks && (
                        <div className="p-3 bg-gray-50 rounded-lg mb-3">
                          <span className="text-gray-500 text-sm">Manager Comment:</span>
                          <p className="text-sm mt-1">{request.managerRemarks}</p>
                        </div>
                      )}
                      
                      {request.status === 'pending' && (
                        <div className="flex gap-2 pt-3 border-t">
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => handleApprove(request.id!)}
                          >
                            <Check className="h-3 w-3 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 border-red-300"
                            onClick={() => handleDecline(request.id!)}
                          >
                            <X className="h-3 w-3 mr-1" />
                            Decline
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}