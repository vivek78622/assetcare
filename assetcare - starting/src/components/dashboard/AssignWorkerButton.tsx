'use client'

import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface AssignWorkerButtonProps {
  onAssign?: (assignment: WorkerAssignment) => void
  disabled?: boolean
}

interface WorkerAssignment {
  workerId: string
  workerName: string
  taskId: string
  taskName: string
  dueDate: string
}

// Workers and tasks will be loaded from API

export function AssignWorkerButton({ onAssign, disabled }: AssignWorkerButtonProps) {
  const [showModal, setShowModal] = useState(false)
  const [selectedWorker, setSelectedWorker] = useState('')
  const [selectedTask, setSelectedTask] = useState('')
  const [dueDate, setDueDate] = useState('')

  const handleAssign = () => {
    if (!selectedWorker || !selectedTask || !dueDate) {
      alert('Please fill in all fields')
      return
    }

    // Worker and task data will come from API

    if (worker && task) {
      const assignment: WorkerAssignment = {
        workerId: worker.id,
        workerName: worker.name,
        taskId: task.id,
        taskName: task.name,
        dueDate
      }

      console.log('Assigning worker:', assignment)
      onAssign?.(assignment)
      
      // Reset form
      setSelectedWorker('')
      setSelectedTask('')
      setDueDate('')
      setShowModal(false)
      
      alert(`Successfully assigned ${task.name} to ${worker.name}`)
    }
  }

  return (
    <>
      <Button
        onClick={() => setShowModal(true)}
        disabled={disabled}
        variant="outline"
        className="flex items-center gap-2 h-11 px-6"
      >
        <UserPlus className="h-4 w-4" />
        Assign Worker
      </Button>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Assign Worker to Task</h2>
            </div>

            <div className="p-6 space-y-4">
              {/* Worker Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Worker</label>
                <select 
                  value={selectedWorker} 
                  onChange={(e) => setSelectedWorker(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">Choose a worker</option>
                  {/* Workers will be loaded from API */}
                </select>
              </div>

              {/* Task Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Task</label>
                <select 
                  value={selectedTask} 
                  onChange={(e) => setSelectedTask(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">Choose a task</option>
                  {/* Tasks will be loaded from API */}
                </select>
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAssign}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                Assign Task
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}