'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { TrendingUp, Settings, Calendar } from 'lucide-react'
import { useReportsData } from '@/hooks/useReportsData'

interface ReportsChartsProps {
  reports?: any[]
  loading?: boolean
}

export function ReportsCharts({ reports: propReports, loading: propLoading }: ReportsChartsProps) {
  const { reports, tasks, loading } = useReportsData()
  
  // Use prop data if provided, otherwise use hook data
  const chartReports = propReports || reports || []
  const chartTasks = tasks || []
  const isLoading = propLoading ?? loading
  const equipmentData = chartReports.reduce((acc: any, report: any) => {
    const equipment = report?.equipmentName || 'Unknown'
    acc[equipment] = (acc[equipment] || 0) + 1
    return acc
  }, {})

  const equipmentChartData = Object.entries(equipmentData).map(([name, count]) => ({
    name,
    tasks: count as number
  }))

  const statusData = [
    { name: 'Completed', value: chartReports.filter((r: any) => r?.status === 'completed').length, color: '#10b981' },
    { name: 'Pending', value: chartReports.filter((r: any) => r?.status === 'pending' || r?.status === 'not-started').length, color: '#f59e0b' },
    { name: 'Overdue', value: chartReports.filter((r: any) => r?.status === 'overdue').length, color: '#ef4444' }
  ]

  const weeklyTrendData = (() => {
    const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4']
    return weeks.map(week => {
      const weekTasks = chartTasks.filter((task: any) => {
        if (!task?.createdAt) return false
        try {
          const taskDate = task.createdAt.toDate ? task.createdAt.toDate() : new Date(task.createdAt)
          const weekStart = new Date()
          weekStart.setDate(weekStart.getDate() - (weeks.indexOf(week) + 1) * 7)
          const weekEnd = new Date(weekStart)
          weekEnd.setDate(weekEnd.getDate() + 7)
          return taskDate >= weekStart && taskDate < weekEnd
        } catch (error) {
          return false
        }
      })
      return {
        week,
        completed: weekTasks.filter((t: any) => t?.status === 'completed').length,
        pending: weekTasks.filter((t: any) => t?.status === 'pending' || t?.status === 'not-started').length
      }
    })
  })()

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
                <div className="h-64 bg-gray-200 rounded"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-indigo-600" />
              Tasks per Equipment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={equipmentChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="tasks" fill="#4f46e5" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-600" />
              Task Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-indigo-600" />
              Weekly Task Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={2} />
                  <Line type="monotone" dataKey="pending" stroke="#f59e0b" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}