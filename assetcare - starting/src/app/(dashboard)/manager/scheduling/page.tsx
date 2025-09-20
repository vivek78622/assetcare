'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { SchedulingHeader } from '@/components/scheduling/SchedulingHeader'
import { SchedulingSidebar } from '@/components/scheduling/SchedulingSidebar'
import { PMScheduler } from '@/components/scheduling/PMScheduler'
import { AddTaskModal } from '@/components/scheduling/AddTaskModal'
import { TaskDetailModal } from '@/components/scheduling/TaskDetailModal'
import { HelpPanel } from '@/components/scheduling/HelpPanel'
import { NotificationService } from '@/components/scheduling/NotificationService'
import { useAuth } from '@/context/FirebaseAuthContext'
import { TaskService, PMTask, TaskFilters } from '@/lib/services/taskService'

export default function PMSchedulingPage() {
  const { userProfile } = useAuth()
  const [currentView, setCurrentView] = useState('dayGridMonth')
  const [showAddTaskModal, setShowAddTaskModal] = useState(false)
  const [selectedTask, setSelectedTask] = useState<any>(null)
  const [tasks, setTasks] = useState<PMTask[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<TaskFilters>({
    equipment: 'all',
    priority: 'all',
    status: 'all',
    assignedTo: 'all'
  })

  // Real-time task subscription
  useEffect(() => {
    if (!userProfile?.companyId) return

    const unsubscribe = TaskService.subscribeToTasks(
      userProfile.companyId,
      (updatedTasks) => {
        setTasks(updatedTasks)
        setLoading(false)
      },
      filters
    )

    return () => unsubscribe()
  }, [userProfile?.companyId, filters])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey) {
        switch (e.key) {
          case 'n':
            e.preventDefault()
            if (userProfile?.role === 'manager') {
              setShowAddTaskModal(true)
            }
            break
          case '1':
            e.preventDefault()
            setCurrentView('dayGridMonth')
            break
          case '2':
            e.preventDefault()
            setCurrentView('timeGridWeek')
            break
          case '3':
            e.preventDefault()
            setCurrentView('timeGridDay')
            break
          case '4':
            e.preventDefault()
            setCurrentView('listWeek')
            break
        }
      }
      if (e.key === 'Escape') {
        setShowAddTaskModal(false)
        setSelectedTask(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [userProfile?.role])

  const handleTaskClick = (task: any) => {
    if (task.isNew) {
      setShowAddTaskModal(true)
    } else {
      setSelectedTask(task)
    }
  }

  const handleTaskCreated = () => {
    // Tasks will update automatically via real-time subscription
  }

  const handleTaskUpdated = () => {
    // Tasks will update automatically via real-time subscription
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <SchedulingHeader
        onAddTask={() => setShowAddTaskModal(true)}
        onViewChange={setCurrentView}
        currentView={currentView}
        userRole={userProfile?.role}
      />

      <div className="flex gap-4">
        <div className="w-72">
          <SchedulingSidebar
            filters={filters}
            onFiltersChange={setFilters}
            userRole={userProfile?.role}
          />
        </div>

        <div className="flex-1">
          <PMScheduler
            view={currentView}
            filters={filters}
            onTaskClick={handleTaskClick}
            userRole={userProfile?.role}
          />
        </div>
      </div>

      {/* Modals */}
      <AddTaskModal
        open={showAddTaskModal}
        onClose={() => setShowAddTaskModal(false)}
        onTaskCreated={handleTaskCreated}
      />

      <TaskDetailModal
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onTaskUpdated={handleTaskUpdated}
      />

      <HelpPanel />
      <NotificationService />
    </motion.div>
  )
}