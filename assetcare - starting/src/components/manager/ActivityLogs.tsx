'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Key, UserPlus, UserX, Clock, CheckCircle } from 'lucide-react'
import { useAuth } from '@/context/FirebaseAuthContext'
import { AuditService } from '@/lib/services/auditService'
import { toast } from '@/lib/utils'

interface ActivityLog {
  id: string
  type: 'code_generated' | 'code_used' | 'worker_joined' | 'worker_suspended' | 'code_expired'
  message: string
  timestamp: string
  user?: string
}

interface ActivityLogsProps {
  preview?: boolean
}

export function ActivityLogs({ preview = false }: ActivityLogsProps) {
  const { userProfile } = useAuth()
  const [activities, setActivities] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (userProfile?.companyId) {
      loadActivities()
    }
  }, [userProfile?.companyId])

  const loadActivities = async () => {
    if (!userProfile?.companyId || userProfile.companyId === 'undefined') {
      console.warn('Invalid companyId, cannot load activities')
      setLoading(false)
      return
    }
    
    try {
      setLoading(true)
      const logs = await AuditService.getActivityLogs(userProfile.companyId, preview ? 3 : 10)
      
      const mappedActivities = logs.map(log => {
        // Safe date conversion
        const safeTimestamp = () => {
          try {
            if (log.createdAt?.toDate) return log.createdAt.toDate().toISOString()
            if (log.createdAt instanceof Date) return log.createdAt.toISOString()
            if (typeof log.createdAt === 'string') return new Date(log.createdAt).toISOString()
            return new Date().toISOString()
          } catch {
            return new Date().toISOString()
          }
        }
        
        return {
          id: log.logId || `activity-${Date.now()}-${Math.random()}`,
          type: log.action || 'unknown',
          message: formatLogMessage(log.action || 'unknown', log.metadata || {}),
          timestamp: safeTimestamp(),
          user: log.metadata?.workerName || log.metadata?.userName || 'System'
        }
      })
      
      setActivities(mappedActivities)
    } catch (error) {
      console.error('Failed to load activities:', error)
      toast.error('Failed to load activity logs')
    } finally {
      setLoading(false)
    }
  }

  const formatLogMessage = (action: string, metadata: any) => {
    switch (action) {
      case 'generated_worker_code':
        return `New worker code ${metadata.code} generated`
      case 'worker_joined':
        return `${metadata.workerName || 'Worker'} joined using code ${metadata.code}`
      case 'revoked_worker_code':
        return `Worker code ${metadata.code} was revoked`
      case 'worker_removed':
        return `${metadata.workerName || 'Worker'} was removed from the company`
      default:
        return action.replace('_', ' ')
    }
  }



  const displayActivities = preview ? activities.slice(0, 3) : activities

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'code_generated':
      case 'generated_worker_code':
        return <Key className="h-4 w-4 text-blue-600" />
      case 'code_used':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'worker_joined':
        return <UserPlus className="h-4 w-4 text-emerald-600" />
      case 'worker_suspended':
        return <UserX className="h-4 w-4 text-red-600" />
      case 'worker_removed':
        return <UserX className="h-4 w-4 text-red-600" />
      case 'code_expired':
      case 'revoked_worker_code':
        return <Clock className="h-4 w-4 text-orange-600" />
      default:
        return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'code_generated':
      case 'generated_worker_code':
        return 'border-blue-200 bg-blue-50'
      case 'code_used':
        return 'border-green-200 bg-green-50'
      case 'worker_joined':
        return 'border-emerald-200 bg-emerald-50'
      case 'worker_suspended':
      case 'worker_removed':
        return 'border-red-200 bg-red-50'
      case 'code_expired':
      case 'revoked_worker_code':
        return 'border-orange-200 bg-orange-50'
      default:
        return 'border-gray-200 bg-gray-50'
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="space-y-4">
      {displayActivities.map((activity, index) => (
        <motion.div
          key={activity.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className={`flex items-start gap-4 p-4 rounded-lg border ${getActivityColor(activity.type)}`}
        >
          <div className="flex-shrink-0 mt-0.5">
            {getActivityIcon(activity.type)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-900">{activity.message}</p>
            <p className="text-xs text-gray-500 mt-1">{formatTimestamp(activity.timestamp)}</p>
          </div>
        </motion.div>
      ))}

      {displayActivities.length === 0 && !loading && (
        <div className="text-center py-8">
          <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 mb-2">No activity logs yet</p>
          <p className="text-sm text-gray-400">Activity will appear here as workers join and codes are used</p>
        </div>
      )}
      
      {loading && (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading activities...</p>
        </div>
      )}
    </div>
  )
}