'use client'

import { motion } from 'framer-motion'
import { Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface RescheduleRequest {
  id: number
  requester: string
  task: string
  reason: string
  date: string
}

interface ReschedulePanelProps {
  requests: RescheduleRequest[]
  onApprove?: (id: number) => void
  onReject?: (id: number) => void
}

export function ReschedulePanel({ requests, onApprove, onReject }: ReschedulePanelProps) {
  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-indigo-600" />
          Reschedule Requests
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {requests.map((request, index) => (
            <motion.div
              key={request.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="p-3 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center justify-between mb-2">
                <p className="font-medium text-sm">{request.requester}</p>
                <span className="text-xs text-gray-500">{request.date}</span>
              </div>
              <p className="text-xs text-gray-700 mb-1">{request.task}</p>
              <p className="text-xs text-gray-500 mb-3">{request.reason}</p>
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700"
                  onClick={() => onApprove?.(request.id)}
                >
                  Approve
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="h-7 text-xs"
                  onClick={() => onReject?.(request.id)}
                >
                  Reject
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}