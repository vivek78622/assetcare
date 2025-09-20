'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Calendar, 
  Clock, 
  CheckSquare, 
  AlertTriangle, 
  ChevronLeft, 
  ChevronRight,
  Filter,
  Search,
  Play,
  Pause,
  Send,
  Target
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/context/FirebaseAuthContext'
import { useTasks } from '@/hooks/useTasks'
import { useCollection } from '@/hooks/useFirestore'
import { where } from 'firebase/firestore'

const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed': return 'bg-green-500'
    case 'in-progress': return 'bg-blue-500'
    case 'overdue': return 'bg-red-500'
    case 'not-started': return 'bg-gray-400'
    default: return 'bg-yellow-500'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'not-started': return 'Not Started'
    case 'in-progress': return 'In Progress'
    case 'completed': return 'Completed'
    case 'overdue': return 'Overdue'
    default: return 'Pending'
  }
}

const getActionButton = (status: string, taskId: string) => {
  switch (status) {
    case 'not-started':
      return <Button size="sm" className="bg-blue-600 hover:bg-blue-700"><Play className="h-4 w-4 mr-1" />Start</Button>
    case 'in-progress':
      return <Button size="sm" variant="outline"><Pause className="h-4 w-4 mr-1" />Resume</Button>
    case 'overdue':
      return <Button size="sm" className="bg-red-600 hover:bg-red-700"><Play className="h-4 w-4 mr-1" />Start</Button>
    default:
      return <Button size="sm" className="bg-green-600 hover:bg-green-700"><Send className="h-4 w-4 mr-1" />Submit</Button>
  }
}

export default function WorkerSchedule() {
  const { userProfile } = useAuth()
  const { tasks, loading: tasksLoading } = useTasks()
  const [currentDate, setCurrentDate] = useState(new Date())

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  // Filter tasks assigned to current worker
  const workerTasks = tasks?.filter(task => 
    task.assignedTo === userProfile?.uid || 
    task.assignedTo === userProfile?.email ||
    task.workerId === userProfile?.uid
  ) || []
  
  // Debug logging
  console.log('Worker Schedule Debug:', {
    userProfile: userProfile?.uid,
    userEmail: userProfile?.email,
    totalTasks: tasks?.length,
    workerTasks: workerTasks.length,
    tasks: tasks?.slice(0, 3) // Show first 3 tasks for debugging
  })

  // Get current week dates
  const getWeekDates = () => {
    const start = new Date(currentDate)
    start.setDate(start.getDate() - start.getDay())
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(start)
      date.setDate(start.getDate() + i)
      return date
    })
  }

  // Get tasks for a specific date
  const getTasksForDate = (date: Date) => {
    const tasksForDate = workerTasks.filter(task => {
      if (!task.dueDate) return false
      const taskDate = new Date(task.dueDate?.seconds ? task.dueDate.seconds * 1000 : task.dueDate)
      return taskDate.toDateString() === date.toDateString()
    })
    console.log(`Tasks for ${date.toDateString()}:`, tasksForDate.length)
    return tasksForDate
  }

  // Filter tasks based on search and status
  const filteredTasks = workerTasks.filter(task => {
    const matchesSearch = task.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.equipmentId?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const weekDates = getWeekDates()
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate)
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7))
    setCurrentDate(newDate)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="space-y-6 p-6">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg border border-white/20 p-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                My Schedule
              </h1>
              <p className="text-slate-600 mt-1">View and manage your task schedule</p>
            </div>

          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-lg border border-white/20 p-4"
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                <Input
                  placeholder="Search tasks or equipment..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tasks</SelectItem>
                <SelectItem value="not-started">Not Started</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Week Navigation */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl shadow-lg border border-white/20 p-4"
            >
              <div className="flex items-center justify-between">
                <Button variant="outline" size="sm" onClick={() => navigateWeek('prev')}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <h2 className="text-xl font-semibold">
                  {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </h2>
                <Button variant="outline" size="sm" onClick={() => navigateWeek('next')}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </motion.div>

            {/* Week Calendar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl shadow-lg border border-white/20 overflow-hidden"
            >
              {/* Day Headers */}
              <div className="grid grid-cols-7 border-b bg-gray-50">
                {weekDates.map((date, index) => (
                  <div key={index} className="p-4 text-center border-r last:border-r-0">
                    <div className="text-sm font-medium text-gray-600">{dayNames[index]}</div>
                    <div className={`text-2xl font-bold mt-1 ${
                      date.toDateString() === new Date().toDateString() 
                        ? 'text-blue-600' 
                        : 'text-gray-900'
                    }`}>
                      {date.getDate()}
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Tasks Grid */}
              <div className="grid grid-cols-7 min-h-[400px]">
                {weekDates.map((date, index) => {
                  const dayTasks = getTasksForDate(date)
                  return (
                    <div key={index} className="border-r last:border-r-0 p-3 flex flex-col">
                      <div className="space-y-2 flex-1">
                        {dayTasks.length > 0 ? dayTasks.map((task) => (
                          <div
                            key={task.id}
                            className={`p-2 rounded text-xs text-white cursor-pointer hover:opacity-80 transition-all duration-200 shadow-sm ${getStatusColor(task.status || 'pending')}`}
                          >
                            <div className="font-medium truncate">
                              {task.dueDate?.seconds ? new Date(task.dueDate.seconds * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : 'No time'}
                            </div>
                            <div className="truncate">{task.title || task.taskName || 'Untitled Task'}</div>
                          </div>
                        )) : (
                          // Show all worker tasks if no tasks for this specific date
                          workerTasks.length > 0 && index === 0 ? (
                            <div className="text-center text-blue-500 text-xs py-2">
                              {workerTasks.length} total tasks
                            </div>
                          ) : (
                            <div className="text-center text-gray-400 text-xs py-4">
                              No tasks
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </motion.div>

        {/* Legend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-xl shadow-lg border border-white/20 p-4"
        >
          <div className="flex items-center justify-center gap-8 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
              <span className="text-sm text-gray-600">Not Started</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-600">In Progress</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Completed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Overdue</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}