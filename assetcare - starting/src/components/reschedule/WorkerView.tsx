'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Calendar, Clock, CheckCircle, XCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { NewRequestModal } from './NewRequestModal'
import { RescheduleRequest } from '@/lib/services/rescheduleService'

interface WorkerViewProps {
  requests: RescheduleRequest[]
  onAddRequest: (request: any) => void
}

export function WorkerView({ requests, onAddRequest }: WorkerViewProps) {
  const [showNewRequestModal, setShowNewRequestModal] = useState(false)

  const getStatusBadge = (status: string) => {
    const styles = {
      'pending': 'bg-yellow-100 text-yellow-700',
      'approved': 'bg-emerald-100 text-emerald-700',
      'declined': 'bg-red-100 text-red-700'
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-700'
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-4 w-4" />
      case 'declined': return <XCircle className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">My Reschedule Requests</h2>
          <Button 
            onClick={() => setShowNewRequestModal(true)}
            className="bg-gradient-to-r from-indigo-600 to-emerald-500 hover:from-indigo-700 hover:to-emerald-600"
          >
            <Plus className="mr-2 h-4 w-4" />
            Submit New Request
          </Button>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {requests.map((request, index) => (
            <motion.div
              key={request.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-200">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg font-semibold text-gray-900 mb-1">
                        {request.taskName}
                      </CardTitle>
                      <p className="text-sm text-gray-500">{request.equipmentName}</p>
                    </div>
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(request.status)}`}>
                      {getStatusIcon(request.status)}
                      {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Original Date:</span>
                      <span className="font-medium">{request.originalDate.toDate().toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Requested Date:</span>
                      <span className="font-medium text-blue-600">{request.requestedDate.toDate().toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Submitted:</span>
                      <span className="text-gray-500">{request.submittedAt.toDate().toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-100">
                    <p className="text-sm text-gray-600 mb-2">Reason:</p>
                    <p className="text-sm text-gray-800 line-clamp-2">{request.reason}</p>
                  </div>

                  {request.managerRemarks && (
                    <div className="pt-3 border-t border-gray-100">
                      <p className="text-sm text-gray-600 mb-2">Manager Remarks:</p>
                      <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{request.managerRemarks}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {requests.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No reschedule requests</h3>
            <p className="text-gray-600 mb-4">You haven't submitted any reschedule requests yet</p>
            <Button 
              onClick={() => setShowNewRequestModal(true)}
              className="bg-gradient-to-r from-indigo-600 to-emerald-500 hover:from-indigo-700 hover:to-emerald-600"
            >
              <Plus className="mr-2 h-4 w-4" />
              Submit Your First Request
            </Button>
          </motion.div>
        )}
      </div>

      <NewRequestModal
        open={showNewRequestModal}
        onClose={() => setShowNewRequestModal(false)}
        onSubmit={onAddRequest}
      />
    </>
  )
}