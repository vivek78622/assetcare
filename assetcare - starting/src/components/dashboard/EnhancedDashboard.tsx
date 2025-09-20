'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Building2, AlertTriangle, Users, Clock, TrendingUp, 
  Activity, RefreshCw, Zap, Bell, Eye
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DashboardService, DashboardMetrics } from '@/lib/services/dashboardService'
import { RealTimeCharts } from './RealTimeCharts'
import { LiveActivityFeed } from './LiveActivityFeed'

interface EnhancedDashboardProps {
  companyId: string
  userProfile: any
}

export function EnhancedDashboard({ companyId, userProfile }: EnhancedDashboardProps) {
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalEquipment: 0,
    pendingTasks: 0,
    completedTasks: 0,
    activeWorkers: 0,
    rescheduleRequests: 0,
    completionRate: 0,
    avgResponseTime: 0
  })
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  // Subscribe to real-time metrics
  useEffect(() => {
    if (!companyId) return

    const unsubscribe = DashboardService.subscribeToMetrics(companyId, (newMetrics) => {
      setMetrics(newMetrics)
      setLastUpdated(new Date())
    })

    return unsubscribe
  }, [companyId])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    // Simulate refresh delay
    setTimeout(() => {
      setIsRefreshing(false)
      setLastUpdated(new Date())
    }, 1000)
  }

  const kpiCards = [
    {
      title: 'Total Equipment',
      value: metrics.totalEquipment,
      icon: Building2,
      color: 'from-blue-500 to-blue-600',
      trend: '+5%',
      href: '/manager/equipment'
    },
    {
      title: 'Pending Tasks',
      value: metrics.pendingTasks,
      icon: AlertTriangle,
      color: 'from-orange-500 to-red-500',
      trend: '-12%',
      href: '/manager/worker-tasks'
    },
    {
      title: 'Active Workers',
      value: metrics.activeWorkers,
      icon: Users,
      color: 'from-green-500 to-emerald-600',
      trend: null,
      href: '/manager/panel'
    },
    {
      title: 'Completion Rate',
      value: `${metrics.completionRate}%`,
      icon: TrendingUp,
      color: 'from-purple-500 to-indigo-600',
      trend: '+8%',
      href: '/manager/reports'
    }
  ]

  return (
    <div className="space-y-8">
      
      {/* Header with Real-time Status */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl border border-white/20 p-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-blue-900 bg-clip-text text-transparent">
              Real-Time Dashboard
            </h1>
            <p className="text-slate-600 mt-1">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-2 bg-green-50 rounded-xl">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium text-green-700">Live</span>
            </div>
            
            <Button
              onClick={handleRefresh}
              disabled={isRefreshing}
              variant="outline"
              size="sm"
              className="rounded-xl"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            
            <Button
              onClick={() => window.location.href = '/manager/notifications'}
              variant="outline"
              size="sm"
              className="rounded-xl relative"
            >
              <Bell className="h-4 w-4" />
              {metrics.rescheduleRequests > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 text-xs bg-red-500">
                  {metrics.rescheduleRequests}
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Enhanced KPI Cards */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
      >
        {kpiCards.map((kpi, index) => (
          <motion.div
            key={kpi.title}
            whileHover={{ scale: 1.02, y: -4 }}
            className="cursor-pointer"
            onClick={() => window.location.href = kpi.href}
          >
            <Card className={`bg-gradient-to-br ${kpi.color} border-0 shadow-xl hover:shadow-2xl transition-all duration-300 text-white overflow-hidden relative group`}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16 group-hover:scale-110 transition-transform duration-500" />
              <CardContent className="p-6 relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm group-hover:bg-white/30 transition-colors">
                    <kpi.icon className="h-6 w-6" />
                  </div>
                  {kpi.trend && (
                    <Badge variant="secondary" className="bg-white/20 text-white border-0">
                      {kpi.trend}
                    </Badge>
                  )}
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl font-bold group-hover:scale-105 transition-transform">
                    {kpi.value}
                  </h3>
                  <p className="text-white/90 font-medium">{kpi.title}</p>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Eye className="h-4 w-4" />
                    <span className="text-sm">View Details</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Real-time Charts */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <RealTimeCharts companyId={companyId} />
      </motion.div>

      {/* Live Activity and Quick Actions */}
      <div className="grid gap-8 lg:grid-cols-3">
        
        {/* Live Activity Feed - Takes 2 columns */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2"
        >
          <LiveActivityFeed companyId={companyId} />
        </motion.div>

        {/* Quick Actions Panel */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-0 shadow-xl rounded-3xl text-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="p-3 bg-white/20 rounded-xl">
                  <Zap className="h-6 w-6" />
                </div>
                <span className="text-xl">Quick Actions</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { 
                  icon: Building2, 
                  label: 'Add Equipment', 
                  href: '/manager/equipment',
                  description: 'Register new equipment'
                },
                { 
                  icon: Users, 
                  label: 'Manage Workers', 
                  href: '/manager/panel',
                  description: 'View team status'
                },
                { 
                  icon: Clock, 
                  label: 'Schedule PM', 
                  href: '/manager/scheduling',
                  description: 'Create maintenance tasks'
                },
                { 
                  icon: Activity, 
                  label: 'View Reports', 
                  href: '/manager/reports',
                  description: 'Analytics & insights'
                }
              ].map((action, index) => (
                <motion.div
                  key={action.label}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button 
                    onClick={() => window.location.href = action.href}
                    variant="secondary" 
                    className="w-full h-auto p-4 flex items-start gap-4 bg-white/10 hover:bg-white/20 border-0 text-white rounded-2xl text-left"
                  >
                    <div className="p-2 bg-white/20 rounded-lg">
                      <action.icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold">{action.label}</div>
                      <div className="text-sm text-white/70">{action.description}</div>
                    </div>
                  </Button>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Performance Summary */}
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
                  <TrendingUp className="h-6 w-6 text-blue-600" />
                </div>
                <span className="text-xl">Performance Summary</span>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.location.href = '/manager/reports'}
                className="rounded-xl"
              >
                View Full Report
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="text-center p-4 bg-green-50 rounded-2xl">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {metrics.completionRate}%
                </div>
                <div className="text-sm font-medium text-green-700">Task Completion Rate</div>
                <div className="text-xs text-green-600 mt-1">+8% from last month</div>
              </div>
              
              <div className="text-center p-4 bg-blue-50 rounded-2xl">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {metrics.avgResponseTime || 2.4}h
                </div>
                <div className="text-sm font-medium text-blue-700">Avg Response Time</div>
                <div className="text-xs text-blue-600 mt-1">-0.8h from last month</div>
              </div>
              
              <div className="text-center p-4 bg-purple-50 rounded-2xl">
                <div className="text-3xl font-bold text-purple-600 mb-2">
                  {Math.round((metrics.completedTasks / Math.max(metrics.activeWorkers, 1)) * 10) / 10}
                </div>
                <div className="text-sm font-medium text-purple-700">Tasks per Worker</div>
                <div className="text-xs text-purple-600 mt-1">Optimal range</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

    </div>
  )
}