'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  Building2, AlertTriangle, Users, Clock, Plus, 
  TrendingUp, BarChart3, Target, Activity, Zap,
  Search, Filter, Download, RefreshCw, Gauge, Loader2
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts'
import { useAuth } from '@/context/FirebaseAuthContext'
import { where, collection, getDocs, query } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { SimpleEquipmentAlert } from '@/components/dashboard/SimpleEquipmentAlert'

// KPI card configuration
const kpiConfig = [
  { title: 'Total Equipment', icon: Building2, color: 'from-blue-500 to-blue-600', key: 'equipment' },
  { title: 'Overdue Tasks', icon: AlertTriangle, color: 'from-orange-500 to-red-500', key: 'tasks' },
  { title: 'Reschedule Requests', icon: Clock, color: 'from-purple-500 to-indigo-600', key: 'reschedule' },
  { title: 'Active Workers', icon: Users, color: 'from-green-500 to-emerald-600', key: 'workers' }
]

// Dynamic chart data from Firebase
const getTaskCompletionData = (workers: any[], tasks: any[]) => {
  if (!workers?.length || !tasks?.length) return []
  
  return workers.slice(0, 5).map((worker: any) => {
    const workerTasks = tasks.filter((t: any) => t.assignedTo === worker.uid)
    const completed = workerTasks.filter((t: any) => t.status === 'completed').length
    const pending = workerTasks.filter((t: any) => t.status === 'pending' || t.status === 'in-progress').length
    
    return {
      worker: (worker.firstName || worker.name || 'Worker').split(' ')[0],
      completed,
      pending,
      total: workerTasks.length
    }
  }).filter((w: any) => w.total > 0)
}

const getEquipmentFrequencyData = (equipment: any[]) => {
  if (!equipment?.length) return []
  
  const total = equipment.length
  const frequencies = {
    daily: equipment.filter((e: any) => e.pmFrequency === 'daily').length,
    weekly: equipment.filter((e: any) => e.pmFrequency === 'weekly').length,
    monthly: equipment.filter((e: any) => e.pmFrequency === 'monthly').length,
    quarterly: equipment.filter((e: any) => e.pmFrequency === 'quarterly').length,
    yearly: equipment.filter((e: any) => e.pmFrequency === 'yearly').length
  }
  
  return [
    { name: 'Daily', value: Math.round((frequencies.daily / total) * 100), color: '#ef4444' },
    { name: 'Weekly', value: Math.round((frequencies.weekly / total) * 100), color: '#f59e0b' },
    { name: 'Monthly', value: Math.round((frequencies.monthly / total) * 100), color: '#10b981' },
    { name: 'Quarterly', value: Math.round((frequencies.quarterly / total) * 100), color: '#3b82f6' },
    { name: 'Yearly', value: Math.round((frequencies.yearly / total) * 100), color: '#8b5cf6' }
  ].filter(item => item.value > 0)
}

export default function ManagerDashboard() {
  const { userProfile, loading: authLoading } = useAuth()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [dashboardStats, setDashboardStats] = useState({
    equipment: { value: 0, trend: null as string | null, loading: true },
    tasks: { value: 0, trend: null as string | null, loading: true },
    reschedule: { value: 0, trend: null as string | null, loading: true },
    workers: { value: 0, trend: null as string | null, loading: true }
  })
  const [equipment, setEquipment] = useState<any[]>([])
  const [tasks, setTasks] = useState<any[]>([])
  const [workers, setWorkers] = useState<any[]>([])
  const [rescheduleRequests, setRescheduleRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Chart data state
  const [chartData, setChartData] = useState({
    taskCompletion: [] as any[],
    equipmentFrequency: [] as any[]
  })

  // Load data without complex queries
  useEffect(() => {
    if (!authLoading && !userProfile) {
      router.push('/login')
      return
    }
    if (userProfile?.companyId) {
      loadData()
    }
  }, [userProfile?.companyId, authLoading, userProfile, router])

  const loadData = async () => {
    if (!userProfile?.companyId) return
    
    try {
      setLoading(true)
      
      // Simple queries without composite indexes
      const [equipmentSnap, tasksSnap, usersSnap, rescheduleSnap] = await Promise.all([
        getDocs(query(collection(db, 'equipment'), where('companyId', '==', userProfile.companyId!))),
        getDocs(query(collection(db, 'tasks'), where('companyId', '==', userProfile.companyId!))),
        getDocs(query(collection(db, 'users'), where('companyId', '==', userProfile.companyId!))),
        getDocs(query(collection(db, 'rescheduleRequests'), where('companyId', '==', userProfile.companyId!)))
      ])
      
      const equipmentData = equipmentSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      const tasksData = tasksSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      const usersData = usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      const rescheduleData = rescheduleSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      
      // Calculate overdue tasks based on due date
      const now = new Date()
      const overdueTasks = tasksData.filter((task: any) => {
        if (task.status === 'completed') return false
        if (!task.dueDate) return false
        
        const dueDate = task.dueDate.toDate ? task.dueDate.toDate() : new Date(task.dueDate)
        return dueDate < now
      })
      
      setEquipment(equipmentData)
      setTasks(tasksData)
      setWorkers(usersData.filter((u: any) => u.role === 'worker'))
      setRescheduleRequests(rescheduleData)
      
      // Update stats
      setDashboardStats({
        equipment: { value: equipmentData.length, trend: '+5%', loading: false },
        tasks: { value: overdueTasks.length, trend: overdueTasks.length > 0 ? `+${overdueTasks.length}` : '0', loading: false },
        reschedule: { value: rescheduleData.filter((r: any) => r.status === 'pending').length, trend: rescheduleData.length > 0 ? '+3' : null, loading: false },
        workers: { value: usersData.filter((u: any) => u.role === 'worker' && u.isActive !== false).length, trend: null, loading: false }
      })
      
      // Update chart data
      setChartData({
        taskCompletion: getTaskCompletionData(usersData.filter((u: any) => u.role === 'worker'), tasksData),
        equipmentFrequency: getEquipmentFrequencyData(equipmentData)
      })
      
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
  })

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    )
  }

  if (!userProfile) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl border border-white/20 p-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Gauge className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                    AssetCare PM
                  </h1>
                  <p className="text-slate-600 text-lg">{today}</p>
                </div>
              </div>
              <p className="text-xl text-slate-700">
                Welcome back, <span className="font-semibold text-blue-600">{userProfile?.firstName || userProfile?.email}</span> 👋
              </p>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[300px]">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
                <Input
                  placeholder="Search equipment, tasks, workers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-12 bg-white/50 backdrop-blur-sm border-white/20 rounded-xl"
                />
              </div>
              <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 h-12 px-6 rounded-xl shadow-lg">
                <Plus className="mr-2 h-5 w-5" />
                Add Equipment
              </Button>
            </div>
          </div>
        </motion.div>

        {/* KPI Cards */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {kpiConfig.map((kpi, index) => {
            const stats = dashboardStats[kpi.key as keyof typeof dashboardStats]
            return (
              <motion.div
                key={kpi.title}
                whileHover={{ scale: 1.02, y: -4 }}
                className="cursor-pointer"
                onClick={() => {
                  const routes: Record<string, string> = {
                    equipment: '/manager/equipment',
                    tasks: '/manager/worker-tasks',
                    reschedule: '/manager/reschedule',
                    workers: '/manager/panel'
                  }
                  window.location.href = routes[kpi.key]
                }}
              >
                <Card className={`bg-gradient-to-br ${kpi.color} border-0 shadow-xl hover:shadow-2xl transition-all duration-300 text-white overflow-hidden relative`}>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16" />
                  <CardContent className="p-6 relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                        {stats.loading ? (
                          <Loader2 className="h-6 w-6 animate-spin" />
                        ) : (
                          <kpi.icon className="h-6 w-6" />
                        )}
                      </div>
                      {stats.trend && !stats.loading && (
                        <Badge variant="secondary" className="bg-white/20 text-white border-0">
                          {stats.trend}
                        </Badge>
                      )}
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-3xl font-bold">
                        {stats.loading ? '...' : stats.value}
                      </h3>
                      <p className="text-white/90 font-medium">{kpi.title}</p>
                      <p className="text-white/70 text-sm">
                        {kpi.key === 'equipment' && 'Active equipment units'}
                        {kpi.key === 'tasks' && 'Past due date - urgent'}
                        {kpi.key === 'reschedule' && 'Pending approval'}
                        {kpi.key === 'workers' && 'Currently active'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Charts Section */}
        <div className="grid gap-8 lg:grid-cols-3">
          
          {/* Task Completion Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <Card className="bg-white/70 backdrop-blur-xl border-0 shadow-xl rounded-3xl">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-100 rounded-xl">
                      <BarChart3 className="h-6 w-6 text-blue-600" />
                    </div>
                    <span className="text-xl">Task Completion by Worker</span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => window.location.href = '/manager/reports'}
                  >
                    <Filter className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  {loading ? (
                    <div className="flex items-center justify-center h-full">
                      <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                    </div>
                  ) : chartData.taskCompletion.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData.taskCompletion}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="worker" stroke="#64748b" fontSize={12} />
                        <YAxis stroke="#64748b" fontSize={12} />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'white', 
                            border: 'none',
                            borderRadius: '16px',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                          }}
                          formatter={(value, name) => [
                            value, 
                            name === 'completed' ? 'Completed Tasks' : 'Pending Tasks'
                          ]}
                        />
                        <Bar 
                          dataKey="completed" 
                          fill="#10b981" 
                          radius={[4, 4, 0, 0]} 
                          name="completed"
                        />
                        <Bar 
                          dataKey="pending" 
                          fill="#f59e0b" 
                          radius={[4, 4, 0, 0]} 
                          name="pending"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-slate-500">
                      <BarChart3 className="h-16 w-16 mb-4 text-slate-300" />
                      <p className="text-lg font-medium mb-2">No Task Data Available</p>
                      <p className="text-sm text-center">Assign tasks to workers to see completion statistics</p>
                      <Button 
                        className="mt-4 bg-blue-600 hover:bg-blue-700"
                        onClick={() => window.location.href = '/manager/scheduling'}
                      >
                        Create Tasks
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Equipment Frequency */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-white/70 backdrop-blur-xl border-0 shadow-xl rounded-3xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-3 bg-purple-100 rounded-xl">
                    <Target className="h-6 w-6 text-purple-600" />
                  </div>
                  <span className="text-xl">Maintenance Frequency</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  {loading ? (
                    <div className="flex items-center justify-center h-full">
                      <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
                    </div>
                  ) : chartData.equipmentFrequency.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData.equipmentFrequency}
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${value}%`}
                          labelLine={false}
                        >
                          {chartData.equipmentFrequency.map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={entry.color} 
                              stroke="white" 
                              strokeWidth={2}
                            />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{
                            backgroundColor: 'white',
                            border: 'none',
                            borderRadius: '16px',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                          }}
                          formatter={(value) => [`${value}%`, 'Frequency']}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-slate-500">
                      <Target className="h-16 w-16 mb-4 text-slate-300" />
                      <p className="text-lg font-medium mb-2">No Equipment Data</p>
                      <p className="text-sm text-center mb-4">Add equipment with maintenance frequencies to see distribution</p>
                      <Button 
                        className="bg-purple-600 hover:bg-purple-700"
                        onClick={() => window.location.href = '/manager/equipment'}
                      >
                        Add Equipment
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Equipment Reports Alert - Only show if there are issues */}
        <SimpleEquipmentAlert />

        {/* Tasks & Activity */}
        <div className="grid gap-8 lg:grid-cols-2">
          
          {/* Recent Tasks */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="bg-white/70 backdrop-blur-xl border-0 shadow-xl rounded-3xl">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Activity className="h-5 w-5 text-blue-600" />
                    </div>
                    Recent Tasks
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => window.location.href = '/manager/worker-tasks'}
                  >
                    View All
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {loading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                    </div>
                  ) : tasks.length > 0 ? (
                    tasks.slice(0, 5).map((task, index) => (
                      <div key={task.id || index} className="flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${
                            task.status === 'completed' ? 'bg-green-500' :
                            task.status === 'in-progress' ? 'bg-blue-500' :
                            task.status === 'overdue' ? 'bg-red-500' :
                            'bg-yellow-500'
                          }`} />
                          <div>
                            <p className="font-medium text-slate-900">{task.taskName || task.title || 'Maintenance Task'}</p>
                            <p className="text-sm text-slate-600">
                              {task.equipmentName || task.equipment || 'Equipment'} • 
                              {task.assignedToName || task.assignedTo || 'Unassigned'}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge 
                            variant={
                              task.status === 'completed' ? 'default' :
                              task.status === 'overdue' ? 'destructive' :
                              'secondary'
                            }
                            className="text-xs"
                          >
                            {task.status || 'pending'}
                          </Badge>
                          {task.priority && (
                            <p className="text-xs text-slate-500 mt-1">{task.priority} priority</p>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8 text-slate-500">
                      <Activity className="h-12 w-12 mb-3 text-slate-300" />
                      <p className="text-sm font-medium mb-1">No Tasks Yet</p>
                      <p className="text-xs text-center mb-4">Create your first maintenance task</p>
                      <Button 
                        size="sm"
                        className="bg-blue-600 hover:bg-blue-700"
                        onClick={() => window.location.href = '/manager/scheduling'}
                      >
                        Create Task
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Activity Feed */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="bg-white/70 backdrop-blur-xl border-0 shadow-xl rounded-3xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Activity className="h-5 w-5 text-green-600" />
                  </div>
                  Activity Feed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {loading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-green-600" />
                    </div>
                  ) : (
                    <>
                      {/* Equipment Activities */}
                      {equipment.slice(0, 3).map((item, index) => (
                        <div key={`eq-${index}`} className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Building2 className="h-4 w-4 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">Equipment Added</p>
                            <p className="text-xs text-slate-600">{item.name} added to {item.location}</p>
                          </div>
                          <span className="text-xs text-slate-500">Recently</span>
                        </div>
                      ))}
                      
                      {/* Task Activities */}
                      {tasks.slice(0, 2).map((task, index) => (
                        <div key={`task-${index}`} className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                            <Activity className="h-4 w-4 text-green-600" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">
                              {task.status === 'completed' ? 'Task Completed' : 'Task Created'}
                            </p>
                            <p className="text-xs text-slate-600">{task.taskName || 'Maintenance task'}</p>
                          </div>
                          <span className="text-xs text-slate-500">Recently</span>
                        </div>
                      ))}
                      
                      {/* Worker Activities */}
                      {workers.slice(0, 2).map((worker, index) => (
                        <div key={`worker-${index}`} className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                            <Users className="h-4 w-4 text-purple-600" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">Worker Active</p>
                            <p className="text-xs text-slate-600">{worker.firstName || worker.name || 'Worker'} is online</p>
                          </div>
                          <span className="text-xs text-slate-500">Recently</span>
                        </div>
                      ))}
                      
                      {/* Fallback message */}
                      {equipment.length === 0 && tasks.length === 0 && workers.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-8 text-slate-500">
                          <Activity className="h-12 w-12 mb-3 text-slate-300" />
                          <p className="text-sm font-medium mb-1">No Recent Activity</p>
                          <p className="text-xs text-center">Activity will appear here as you use the system</p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="bg-gradient-to-r from-slate-900 to-slate-800 border-0 shadow-xl rounded-3xl text-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="p-3 bg-white/20 rounded-xl">
                  <Zap className="h-6 w-6" />
                </div>
                <span className="text-xl">Quick Actions</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { icon: Building2, label: 'Manage Equipment', href: '/manager/equipment' },
                  { icon: Users, label: 'Manage Workers', href: '/manager/panel' },
                  { icon: Activity, label: 'PM Templates', href: '/manager/templates' },
                  { icon: BarChart3, label: 'View Reports', href: '/manager/reports' }
                ].map((action) => (
                  <Button 
                    key={action.label}
                    onClick={() => window.location.href = action.href}
                    variant="secondary" 
                    className="h-20 flex-col gap-3 bg-white/10 hover:bg-white/20 border-0 text-white rounded-2xl"
                  >
                    <action.icon className="h-6 w-6" />
                    <span>{action.label}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

      </div>
    </div>
  )
}