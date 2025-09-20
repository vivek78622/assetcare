'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Eye, Check, X, Calendar, User, Wrench } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RequestDetailModal } from './RequestDetailModal'

import { RescheduleRequest } from '@/lib/services/rescheduleService'

interface ManagerViewProps {
  requests: RescheduleRequest[]
  filters: any
  onUpdateStatus: (requestId: string, status: string, remarks?: string) => void
}

export function ManagerView({ requests, filters, onUpdateStatus }: ManagerViewProps) {
  const [selectedRequest, setSelectedRequest] = useState<any>(null)

  const getStatusBadge = (status: string) => {
    const styles = {
      'pending': 'bg-yellow-100 text-yellow-700',
      'approved': 'bg-emerald-100 text-emerald-700',
      'declined': 'bg-red-100 text-red-700'
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-700'
  }

  const filteredRequests = requests.filter(request => {
    const matchesSearch = request.taskName.toLowerCase().includes(filters.search.toLowerCase()) ||
                         request.equipmentName.toLowerCase().includes(filters.search.toLowerCase()) ||
                         request.requestedBy.toLowerCase().includes(filters.search.toLowerCase()) ||
                         request.id.toLowerCase().includes(filters.search.toLowerCase())
    const matchesStatus = filters.status === 'all' || request.status === filters.status
    const matchesWorker = filters.worker === 'all' || request.requestedBy === filters.worker
    return matchesSearch && matchesStatus && matchesWorker
  })

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-4"
      >
        {/* Desktop Table */}
        <div className="hidden lg:block bg-white rounded-xl shadow-sm border overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left p-4 font-semibold text-gray-900">Request ID</th>
                <th className="text-left p-4 font-semibold text-gray-900">Task / Equipment</th>
                <th className="text-left p-4 font-semibold text-gray-900">Original Date</th>
                <th className="text-left p-4 font-semibold text-gray-900">Requested Date</th>
                <th className="text-left p-4 font-semibold text-gray-900">Requested By</th>
                <th className="text-left p-4 font-semibold text-gray-900">Reason</th>
                <th className="text-left p-4 font-semibold text-gray-900">Status</th>
                <th className="text-left p-4 font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map((request, index) => (
                <motion.tr
                  key={request.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b hover:bg-gray-50 transition-colors"
                >
                  <td className="p-4">
                    <span className="font-mono text-sm font-medium">{request.id}</span>
                  </td>
                  <td className="p-4">
                    <div>
                      <p className="font-medium text-gray-900">{request.taskName}</p>
                      <p className="text-sm text-gray-500">{request.equipmentName}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-sm">{request.originalDate.toDate().toLocaleDateString()}</span>
                  </td>
                  <td className="p-4">
                    <span className="text-sm font-medium">{request.requestedDate.toDate().toLocaleDateString()}</span>
                  </td>
                  <td className="p-4">
                    <div>
                      <p className="font-medium text-gray-900">{request.requestedBy}</p>
                      <p className="text-xs text-gray-500">{request.workerRole}</p>
                    </div>
                  </td>
                  <td className="p-4 max-w-xs">
                    <p className="text-sm text-gray-600 truncate" title={request.reason}>
                      {request.reason}
                    </p>
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(request.status)}`}>
                      {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8"
                        onClick={() => setSelectedRequest(request)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {request.status === 'pending' && (
                        <>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-emerald-600"
                            onClick={() => onUpdateStatus(request.id, 'approved')}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-red-600"
                            onClick={() => onUpdateStatus(request.id, 'declined')}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="lg:hidden grid gap-4">
          {filteredRequests.map((request, index) => (
            <motion.div
              key={request.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-0 shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-mono text-sm font-medium text-gray-600">{request.id}</p>
                      <p className="font-semibold text-gray-900">{request.taskName}</p>
                      <p className="text-sm text-gray-500">{request.equipmentName}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(request.status)}`}>
                      {request.status}
                    </span>
                  </div>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span>{request.originalDate.toDate().toLocaleDateString()} → {request.requestedDate.toDate().toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <User className="h-4 w-4 text-gray-400" />
                      <span>{request.requestedBy}</span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">{request.reason}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => setSelectedRequest(request)}
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Button>
                    {request.status === 'pending' && (
                      <>
                        <Button 
                          size="sm" 
                          className="bg-emerald-600 hover:bg-emerald-700"
                          onClick={() => onUpdateStatus(request.id, 'approved')}
                        >
                          <Check className="h-3 w-3 mr-1" />
                          Approve
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="text-red-600 border-red-300"
                          onClick={() => onUpdateStatus(request.id, 'declined')}
                        >
                          <X className="h-3 w-3 mr-1" />
                          Decline
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <RequestDetailModal
        request={selectedRequest}
        onClose={() => setSelectedRequest(null)}
        onUpdateStatus={onUpdateStatus}
      />
    </>
  )
}