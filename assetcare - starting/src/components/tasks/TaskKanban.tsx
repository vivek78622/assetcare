'use client'

import { motion } from 'framer-motion'
import { Task } from '@/types/task'
import { TaskCard } from './TaskCard'

interface TaskKanbanProps {
  tasks: Task[]
  onStatusUpdate: (taskId: string, status: Task['status']) => void
  onTaskClick: (task: Task) => void
}

const columns = [
  { id: 'not-started', title: 'Not Started', color: 'bg-gray-100' },
  { id: 'in-progress', title: 'In Progress', color: 'bg-blue-100' },
  { id: 'completed', title: 'Completed', color: 'bg-emerald-100' },
  { id: 'overdue', title: 'Overdue', color: 'bg-red-100' }
] as const

export function TaskKanban({ tasks, onStatusUpdate, onTaskClick }: TaskKanbanProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {columns.map((column) => {
        const columnTasks = tasks.filter(task => task.status === column.id)
        
        return (
          <motion.div
            key={column.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className={`p-4 rounded-lg ${column.color}`}>
              <h3 className="font-semibold text-gray-900">{column.title}</h3>
              <p className="text-sm text-gray-600">{columnTasks.length} tasks</p>
            </div>
            
            <div className="space-y-3 min-h-[400px]">
              {columnTasks.map((task, index) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  index={index}
                  onStatusUpdate={onStatusUpdate}
                  onTaskClick={onTaskClick}
                />
              ))}
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}