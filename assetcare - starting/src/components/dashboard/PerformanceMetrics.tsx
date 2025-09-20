'use client'

import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, Target, Users, Clock } from 'lucide-react'

// Metrics will be loaded from API
const metrics: any[] = []

const getColorClasses = (color: string) => {
  const colors = {
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200'
  }
  return colors[color as keyof typeof colors]
}

const getProgressColor = (color: string) => {
  const colors = {
    emerald: 'bg-emerald-500',
    blue: 'bg-blue-500',
    indigo: 'bg-indigo-500',
    amber: 'bg-amber-500'
  }
  return colors[color as keyof typeof colors]
}

export default function PerformanceMetrics() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="p-6 pb-4 border-b border-gray-50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-50 rounded-lg">
            <TrendingUp className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Performance Metrics</h3>
            <p className="text-sm text-gray-500">Key performance indicators</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {metrics.length > 0 ? metrics.map((metric, index) => {
          const Icon = metric.icon
          const progress = metric.target ? (metric.value / metric.target) * 100 : metric.value
          
          return (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${getColorClasses(metric.color)}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{metric.label}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-gray-900">
                        {metric.value}{metric.unit || (metric.target ? '%' : '')}
                      </span>
                      {metric.target && (
                        <span className="text-xs text-gray-500">/ {metric.target}%</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className={`px-2 py-1 rounded text-xs font-medium ${
                  metric.trend.startsWith('+') ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                }`}>
                  {metric.trend}
                </div>
              </div>
              
              {metric.target && (
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(progress, 100)}%` }}
                    transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                    className={`h-2 rounded-full ${getProgressColor(metric.color)}`}
                  />
                </div>
              )}
            </motion.div>
          )
        }) : (
          <div className="col-span-full text-center py-8 text-slate-500">
            <p>Performance metrics will be loaded from API</p>
          </div>
        )}
      </div>

      <div className="p-6 pt-0 border-t border-gray-100">
        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors"
          >
            View Details
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
          >
            Export
          </motion.button>
        </div>
      </div>
    </div>
  )
}