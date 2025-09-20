'use client'

import { motion } from 'framer-motion'
import { CheckSquare } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { sanitizeForDisplay } from '@/lib/security'

interface Activity {
  id: number
  action: string
  time: string
  type: 'completion' | 'reschedule' | 'template' | 'urgent'
}

interface ActivityFeedProps {
  activities: Activity[]
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
  const getActivityColor = (type: Activity['type']) => {
    switch (type) {
      case 'completion':
        return 'bg-emerald-500'
      case 'reschedule':
        return 'bg-yellow-500'
      case 'urgent':
        return 'bg-red-500'
      default:
        return 'bg-indigo-500'
    }
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckSquare className="h-5 w-5 text-indigo-600" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {activities.map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
            >
              <div className={`w-2 h-2 rounded-full ${getActivityColor(activity.type)}`} />
              <div className="flex-1">
                <p className="text-sm font-medium">{sanitizeForDisplay(activity.action)}</p>
              </div>
              <p className="text-xs text-gray-500">{sanitizeForDisplay(activity.time)}</p>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}