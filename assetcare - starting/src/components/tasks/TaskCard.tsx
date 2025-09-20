'use client'

import { CheckCircle, Camera, Calendar, Clock } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { sanitizeForDisplay } from '@/lib/security'

interface TaskCardProps {
  task: any
  showValidationDetails?: boolean
  onReview?: (task: any) => void
  onEdit?: (task: any) => void
}

const getTaskStatusBadge = (status: string) => {
  const styles = {
    'not-started': 'bg-gray-100 text-gray-800',
    'in-progress': 'bg-blue-100 text-blue-800',
    'submitted': 'bg-yellow-100 text-yellow-800',
    'approved': 'bg-green-100 text-green-800',
    'rejected': 'bg-red-100 text-red-800',
    'completed': 'bg-emerald-100 text-emerald-800'
  }
  return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'
}

export function TaskCard({ task, showValidationDetails, onReview, onEdit }: TaskCardProps) {
  return (
    <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="font-semibold text-gray-900">{sanitizeForDisplay(task.taskName)}</h3>
            <p className="text-sm text-gray-600">{sanitizeForDisplay(task.equipment)}</p>
          </div>
          <Badge className={getTaskStatusBadge(task.status)}>
            {sanitizeForDisplay(task.status.replace('-', ' ').toUpperCase())}
          </Badge>
        </div>
        
        {showValidationDetails && task.workerSubmission && (
          <div className="space-y-2 mb-3">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <CheckCircle className="h-3 w-3" />
              Checklist: {task.workerSubmission.checklistCompleted?.filter(Boolean).length || 0}/
              {task.checklist?.length || 0} completed
            </div>
            {task.workerSubmission.photos?.length > 0 && (
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Camera className="h-3 w-3" />
                {task.workerSubmission.photos.length} photos attached
              </div>
            )}
          </div>
        )}
        
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-500">
            Due: {task.dueDate?.toDate?.()?.toLocaleDateString() || 'No date'}
          </span>
          <div className="flex gap-2">
            {task.status === 'submitted' && onReview && (
              <Button size="sm" onClick={() => onReview(task)}>
                Review
              </Button>
            )}
            {onEdit && (
              <Button size="sm" variant="outline" onClick={() => onEdit(task)}>
                Edit
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}