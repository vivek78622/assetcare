'use client'

import { motion } from 'framer-motion'
import { CheckCircle, Clock, AlertTriangle, TrendingUp, Calendar } from 'lucide-react'

// Task data will be loaded from API
const taskData = []
const recentTasks = []

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'completed': return <CheckCircle className="h-4 w-4" />
    case 'in-progress': return <Clock className="h-4 w-4" />
    case 'overdue': return <AlertTriangle className="h-4 w-4" />
    default: return <Calendar className="h-4 w-4" />
  }
}

const getStatusColor = (color: string) => {
  const colors = {
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    red: 'bg-red-50 text-red-700 border-red-200'
  }
  return colors[color as keyof typeof colors]
}

export default function TaskOverview() {
  const totalTasks = taskData.reduce((sum, item) => sum + item.count, 0)

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="p-6 pb-4 border-b border-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 rounded-lg">
              <TrendingUp className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Task Overview</h3>
              <p className="text-sm text-gray-500">{totalTasks} total tasks this week</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Status Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {taskData.length > 0 ? taskData.map((item, index) => (
            <motion.div
              key={item.status}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-lg border ${getStatusColor(item.color)} text-center`}
            >
              <div className="flex items-center justify-center mb-2">
                {getStatusIcon(item.status)}
              </div>
              <div className="text-2xl font-bold mb-1">{item.count}</div>
              <div className="text-xs capitalize mb-1">{item.status.replace('-', ' ')}</div>
              <div className="text-xs font-medium">{item.trend}</div>
            </motion.div>
          )) : (
            <div className="col-span-full text-center py-4 text-slate-500">
              <p>Task data will be loaded from API</p>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">Recent Activity</h4>
          <div className="space-y-2">
            {recentTasks.length > 0 ? recentTasks.map((task, index) => (
              <motion.div
                key={task.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-1 rounded ${getStatusColor(
                    task.status === 'completed' ? 'emerald' :
                    task.status === 'in-progress' ? 'blue' :
                    task.status === 'overdue' ? 'red' : 'amber'
                  )}`}>
                    {getStatusIcon(task.status)}
                  </div>
                  <span className="text-sm font-medium text-gray-900">{task.name}</span>
                </div>
                <span className="text-xs text-gray-500">{task.time}</span>
              </motion.div>
            )) : (
              <div className="text-center py-4 text-slate-500">
                <p>Recent tasks will be loaded from API</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-3 pt-4 border-t border-gray-100">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            View All Tasks
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
          >
            Add Task
          </motion.button>
        </div>
      </div>
    </div>
  )
}