'use client'

import { UserPlus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ActionButtonsProps {
  onAssignWorker?: () => void
  onCreateTask?: () => void
}

export function ActionButtons({ onAssignWorker, onCreateTask }: ActionButtonsProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <Button 
        variant="outline" 
        className="flex items-center gap-2 h-11 px-6"
        onClick={onAssignWorker}
      >
        <UserPlus className="h-4 w-4" />
        Assign Worker
      </Button>
      <Button 
        className="bg-gradient-to-r from-indigo-600 to-emerald-500 hover:from-indigo-700 hover:to-emerald-600 h-11 px-6 shadow-lg"
        onClick={onCreateTask}
      >
        <Plus className="mr-2 h-4 w-4" />
        Create PM Task
      </Button>
    </div>
  )
}