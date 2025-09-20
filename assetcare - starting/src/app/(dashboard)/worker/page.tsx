'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Search, 
  CheckSquare, 
  Clock, 
  AlertTriangle, 
  Calendar,
  Wrench,
  Bell,
  Play,
  Pause,
  Send,
  CalendarDays,
  Settings,
  Target
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { useAuth } from '@/context/FirebaseAuthContext'
import { useTasks } from '@/hooks/useTasks'
import { useNotifications } from '@/hooks/useNotifications'
import { useCollection } from '@/hooks/useFirestore'
import { where } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { collection, getDocs, query } from 'firebase/firestore'

// Equipment data will be loaded from Firebase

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

const getActionButton = (status: string, taskId: number) => {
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

export default function WorkerDashboard() {
  const { userProfile, loading: authLoading } = useAuth()
  const { tasks, loading: tasksLoading } = useTasks()
  const { notifications, unreadCount } = useNotifications()
  const { data: equipment, loading: equipmentLoading } = useCollection('equipment', userProfile?.companyId ? [where('companyId', '==', userProfile.companyId)] : [])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFilter, setSelectedFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [firebaseConnected, setFirebaseConnected] = useState(false)
  
  useEffect(() => {
    if (userProfile?.companyId) {
      setLoading(false)
      testFirebaseConnection()
    }
  }, [userProfile?.companyId])
  
  const testFirebaseConnection = async () => {
    try {
      const testQuery = query(collection(db, 'users'))
      await getDocs(testQuery)
      setFirebaseConnected(true)
      console.log('✅ Worker Dashboard - Firebase connected successfully')
    } catch (error) {
      console.error('❌ Worker Dashboard - Firebase connection failed:', error)
      setFirebaseConnected(false)
    }
  }
  
  // Filter tasks assigned to current worker
  const workerTasks = tasks?.filter(task => task.assignedTo === userProfile?.uid) || []
  
  // Get today's tasks
  const today = new Date().toDateString()
  const todaysTasks = workerTasks.filter(task => {
    const taskDate = new Date(task.dueDate?.seconds ? task.dueDate.seconds * 1000 : task.dueDate)
    return taskDate.toDateString() === today
  })
  
  // Get upcoming tasks (next 7 days)
  const nextWeek = new Date()
  nextWeek.setDate(nextWeek.getDate() + 7)
  const upcomingTasks = workerTasks.filter(task => {
    const taskDate = new Date(task.dueDate?.seconds ? task.dueDate.seconds * 1000 : task.dueDate)
    return taskDate > new Date() && taskDate <= nextWeek && taskDate.toDateString() !== today
  })
  
  // Calculate stats from Firebase data
  const statsData = [
    { title: 'Total Tasks Assigned', value: workerTasks.length, icon: Target, color: 'bg-blue-500', filter: 'all' },
    { title: 'In Progress', value: workerTasks.filter(t => t.status === 'in-progress').length, icon: Clock, color: 'bg-blue-500', filter: 'in-progress' },
    { title: 'Completed', value: workerTasks.filter(t => t.status === 'completed').length, icon: CheckSquare, color: 'bg-green-500', filter: 'completed' },
    { title: 'Overdue', value: workerTasks.filter(t => t.status === 'overdue').length, icon: AlertTriangle, color: 'bg-red-500', filter: 'overdue' },
    { title: 'Reschedule Requests', value: workerTasks.filter(t => t.status === 'reschedule-requested').length, icon: Calendar, color: 'bg-yellow-500', filter: 'reschedule' }
  ]
  
  const completedToday = todaysTasks.filter(task => task.status === 'completed').length
  const totalToday = todaysTasks.length
  const progressPercentage = totalToday > 0 ? (completedToday / totalToday) * 100 : 0
  
  // Get worker's assigned equipment
  const assignedEquipment = equipment?.filter(eq => eq.assignedTo === userProfile?.uid) || []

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
                Worker Dashboard
              </h1>
              <p className="text-slate-600 mt-1">Your tasks and equipment at a glance</p>
              <div className="flex items-center gap-2 mt-2">
                <p className="text-sm text-slate-500">Welcome back, <span className="font-medium text-blue-600">{userProfile?.firstName || userProfile?.name || 'Worker'}</span></p>
                <div className={`w-1.5 h-1.5 rounded-full ${firebaseConnected ? 'bg-green-500' : 'bg-red-500'}`} />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${firebaseConnected ? 'bg-green-500' : 'bg-red-500'}`} title={firebaseConnected ? 'Firebase Connected' : 'Firebase Disconnected'} />
                <span className="text-xs text-slate-500">{firebaseConnected ? 'Connected' : 'Disconnected'}</span>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                <Input
                  placeholder="Search tasks or equipment..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Top Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4"
        >
          {statsData.map((stat, index) => (
            <Card 
              key={stat.title}
              className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105 bg-white/80 backdrop-blur-sm border-white/20"
              onClick={() => setSelectedFilter(stat.filter)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">{stat.title}</p>
                    <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                  </div>
                  <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                    <stat.icon className="h-5 w-5 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Task Timeline - Main Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 space-y-6"
          >
            
            {/* Today's Tasks */}
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-blue-600" />
                  Today's Tasks
                  <Badge variant="secondary">{todaysTasks.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {todaysTasks.length > 0 ? todaysTasks.map((task) => {
                  const dueTime = task.dueDate?.seconds ? new Date(task.dueDate.seconds * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : 'No time set'
                  return (
                    <div key={task.id} className="p-4 rounded-lg border border-slate-200 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${getStatusColor(task.status)}`} />
                          <div>
                            <h4 className="font-semibold text-slate-900">{task.title}</h4>
                            <p className="text-sm text-slate-600">{task.equipmentId}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-slate-900">{dueTime}</p>
                          <Badge variant={task.priority === 'high' ? 'destructive' : task.priority === 'medium' ? 'default' : 'secondary'}>
                            {task.priority || 'medium'}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{task.frequency || 'Weekly'}</Badge>
                          <Badge variant="outline">{getStatusText(task.status)}</Badge>
                        </div>
                        {getActionButton(task.status, task.id)}
                      </div>
                    </div>
                  )
                }) : (
                  <div className="text-center py-8 text-slate-500">
                    <Target className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No tasks scheduled for today</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Upcoming Tasks */}
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarDays className="h-5 w-5 text-indigo-600" />
                  Upcoming (Next 7 Days)
                  <Badge variant="secondary">{upcomingTasks.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {upcomingTasks.length > 0 ? upcomingTasks.map((task) => {
                  const dueDate = task.dueDate?.seconds ? new Date(task.dueDate.seconds * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'No date'
                  return (
                    <div key={task.id} className="p-3 rounded-lg border border-slate-200 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 rounded-full bg-slate-400" />
                          <div>
                            <h4 className="font-medium text-slate-900">{task.title}</h4>
                            <p className="text-sm text-slate-600">{task.equipmentId}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-slate-900">{dueDate}</p>
                          <Badge variant="outline" className="text-xs">{task.frequency || 'Weekly'}</Badge>
                        </div>
                      </div>
                    </div>
                  )
                }) : (
                  <div className="text-center py-6 text-slate-500">
                    <CalendarDays className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No upcoming tasks</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Quick Access Panels */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            
            {/* My Schedule */}
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-green-600" />
                  My Schedule
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="font-medium text-blue-900">Today</p>
                    <p className="text-sm text-blue-700">{todaysTasks.length} tasks scheduled</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <p className="font-medium text-slate-900">Upcoming</p>
                    <p className="text-sm text-slate-700">{upcomingTasks.length} tasks scheduled</p>
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => window.location.href = '/worker/schedule'}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    View Full Calendar
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Assigned Equipment */}
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wrench className="h-5 w-5 text-orange-600" />
                  Assigned Equipment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {assignedEquipment.map((equipment) => (
                    <div key={equipment.id} className="p-3 border border-slate-200 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium text-slate-900">{equipment.id}</p>
                        <div className={`w-2 h-2 rounded-full ${equipment.status === 'active' ? 'bg-green-500' : 'bg-yellow-500'}`} />
                      </div>
                      <p className="text-sm text-slate-600">{equipment.name}</p>
                      <p className="text-xs text-slate-500">{equipment.location}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Notifications */}
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-purple-600" />
                  Notifications
                  {unreadCount > 0 && <Badge variant="destructive">{unreadCount}</Badge>}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {notifications && notifications.length > 0 ? notifications.slice(0, 3).map((notification) => (
                    <div key={notification.id} className="p-3 border border-slate-200 rounded-lg">
                      <p className="text-sm text-slate-900">{notification.message}</p>
                      <p className="text-xs text-slate-500 mt-1">{notification.createdAt?.seconds ? new Date(notification.createdAt.seconds * 1000).toLocaleString() : 'Just now'}</p>
                    </div>
                  )) : (
                    <div className="text-center py-4 text-slate-500">
                      <Bell className="h-6 w-6 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No new notifications</p>
                    </div>
                  )}
                  <Button variant="outline" className="w-full">
                    View All Notifications
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Footer - Progress Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-lg font-semibold text-slate-900">
                  You've completed {completedToday} of {totalToday} tasks today 🎉
                </p>
                <p className="text-2xl font-bold text-green-600">{Math.round(progressPercentage)}%</p>
              </div>
              <Progress value={progressPercentage} className="h-3 mb-2" />
              <p className="text-sm text-slate-600">
                {totalToday - completedToday > 0 ? `${totalToday - completedToday} more to go! Keep going!` : 'All tasks completed! Great job! 🌟'}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}