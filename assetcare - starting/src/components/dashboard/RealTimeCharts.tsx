'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, Activity, Loader2, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { useCollection } from '@/hooks/useFirestore'
import { where, orderBy, limit } from 'firebase/firestore'

interface RealTimeChartsProps {
  companyId: string
}

export function RealTimeCharts({ companyId }: RealTimeChartsProps) {
  const [trendData, setTrendData] = useState<any[]>([])
  const [activityData, setActivityData] = useState<any[]>([])
  
  // Get recent reschedule requests for trend analysis
  const { data: rescheduleRequests, loading: rescheduleLoading } = useCollection(
    'rescheduleRequests',
    companyId ? [
      where('companyId', '==', companyId),
      orderBy('createdAt', 'desc'),
      limit(50)
    ] : []
  )

  // Get recent activity for activity chart
  const { data: recentTasks, loading: tasksLoading } = useCollection(
    'tasks',
    companyId ? [
      where('companyId', '==', companyId),
      orderBy('updatedAt', 'desc'),
      limit(30)
    ] : []
  )

  useEffect(() => {
    if (rescheduleRequests?.length) {
      // Group reschedule requests by month
      const monthlyData: Record<string, number> = {}
      const now = new Date()
      
      // Initialize last 6 months
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
        const monthKey = date.toLocaleDateString('en-US', { month: 'short' })
        monthlyData[monthKey] = 0
      }
      
      rescheduleRequests.forEach(request => {
        const date = request.createdAt?.toDate ? request.createdAt.toDate() : new Date(request.createdAt)
        const monthKey = date.toLocaleDateString('en-US', { month: 'short' })
        if (monthlyData.hasOwnProperty(monthKey)) {
          monthlyData[monthKey]++
        }
      })
      
      const chartData = Object.entries(monthlyData).map(([month, requests]) => ({
        month,
        requests
      }))
      
      setTrendData(chartData)
    }
  }, [rescheduleRequests])

  useEffect(() => {
    if (recentTasks?.length) {
      // Group tasks by day for last 7 days
      const dailyData: Record<string, { completed: number; created: number }> = {}
      const now = new Date()
      
      // Initialize last 7 days
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now)
        date.setDate(date.getDate() - i)
        const dayKey = date.toLocaleDateString('en-US', { weekday: 'short' })
        dailyData[dayKey] = { completed: 0, created: 0 }
      }
      
      recentTasks.forEach(task => {
        const date = task.updatedAt?.toDate ? task.updatedAt.toDate() : new Date(task.updatedAt)
        const dayKey = date.toLocaleDateString('en-US', { weekday: 'short' })
        
        if (dailyData.hasOwnProperty(dayKey)) {
          if (task.status === 'completed') {
            dailyData[dayKey].completed++
          }
          dailyData[dayKey].created++
        }
      })
      
      const chartData = Object.entries(dailyData).map(([day, data]) => ({
        day,
        ...data
      }))
      
      setActivityData(chartData)
    }
  }, [recentTasks])

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Reschedule Trends */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="bg-white/70 backdrop-blur-xl border-0 shadow-xl rounded-3xl">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-orange-100 rounded-xl">
                  <TrendingUp className="h-6 w-6 text-orange-600" />
                </div>
                <span className="text-xl">Reschedule Request Trends</span>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => window.location.reload()}
                className="text-slate-500 hover:text-slate-700"
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              {rescheduleLoading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
                </div>
              ) : trendData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'white',
                        border: 'none',
                        borderRadius: '16px',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                      }}
                      formatter={(value) => [value, 'Requests']}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="requests" 
                      stroke="#f59e0b" 
                      fill="#fbbf24"
                      fillOpacity={0.3}
                      strokeWidth={3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-500">
                  <TrendingUp className="h-16 w-16 mb-4 text-slate-300" />
                  <p className="text-lg font-medium mb-2">No Trend Data</p>
                  <p className="text-sm text-center">Reschedule requests will appear here over time</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Task Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="bg-white/70 backdrop-blur-xl border-0 shadow-xl rounded-3xl">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-100 rounded-xl">
                  <Activity className="h-6 w-6 text-blue-600" />
                </div>
                <span className="text-xl">Task Activity (7 Days)</span>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => window.location.href = '/manager/worker-tasks'}
                className="text-slate-500 hover:text-slate-700"
              >
                View All
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              {tasksLoading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                </div>
              ) : activityData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={activityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'white',
                        border: 'none',
                        borderRadius: '16px',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="completed" 
                      stroke="#10b981" 
                      strokeWidth={3}
                      dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                      name="Completed"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="created" 
                      stroke="#3b82f6" 
                      strokeWidth={3}
                      dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                      name="Created"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-500">
                  <Activity className="h-16 w-16 mb-4 text-slate-300" />
                  <p className="text-lg font-medium mb-2">No Activity Data</p>
                  <p className="text-sm text-center mb-4">Task activity will be tracked here</p>
                  <Button 
                    className="bg-blue-600 hover:bg-blue-700"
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
    </div>
  )
}