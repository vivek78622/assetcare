'use client'

import { Plus, Calendar, List, Grid, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface SchedulingHeaderProps {
  onAddTask: () => void
  onViewChange: (view: string) => void
  currentView: string
  userRole?: string
}

export function SchedulingHeader({ onAddTask, onViewChange, currentView, userRole }: SchedulingHeaderProps) {
  const viewOptions = [
    { value: 'dayGridMonth', label: 'Month', icon: Grid },
    { value: 'timeGridWeek', label: 'Week', icon: Calendar },
    { value: 'timeGridDay', label: 'Day', icon: Clock },
    { value: 'listWeek', label: 'List', icon: List }
  ]

  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">PM Scheduling</h1>
        <p className="text-gray-600">Schedule and manage preventive maintenance tasks</p>
      </div>

      <div className="flex items-center gap-4">


        {/* Add Task Button (Manager only) */}
        {userRole === 'manager' && (
          <Button onClick={onAddTask} className="bg-indigo-600 hover:bg-indigo-700">
            <Plus className="h-4 w-4 mr-2" />
            Add PM Task
          </Button>
        )}
      </div>
    </div>
  )
}