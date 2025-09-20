'use client'

import { motion } from 'framer-motion'
import { Calendar, TrendingUp, Clock } from 'lucide-react'

interface DayData {
  day: string
  tasks: number
  priority: 'low' | 'medium' | 'high'
  date: string
}

const weekData: DayData[] = [
  { day: 'Mon', tasks: 7, priority: 'high', date: '2024-01-15' },
  { day: 'Tue', tasks: 4, priority: 'medium', date: '2024-01-16' },
  { day: 'Wed', tasks: 6, priority: 'high', date: '2024-01-17' },
  { day: 'Thu', tasks: 1, priority: 'low', date: '2024-01-18' },
  { day: 'Fri', tasks: 3, priority: 'medium', date: '2024-01-19' },
  { day: 'Sat', tasks: 5, priority: 'medium', date: '2024-01-20' },
  { day: 'Sun', tasks: 2, priority: 'low', date: '2024-01-21' }
]

const getPriorityStyles = (priority: string) => {
  switch (priority) {
    case 'high':
      return 'bg-gradient-to-br from-red-50 to-red-100 border-red-200 text-red-700 hover:from-red-100 hover:to-red-200'
    case 'medium':
      return 'bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200 text-amber-700 hover:from-amber-100 hover:to-amber-200'
    case 'low':
      return 'bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 text-emerald-700 hover:from-emerald-100 hover:to-emerald-200'
    default:
      return 'bg-gray-50 border-gray-200 text-gray-700'
  }
}

export default function PMScheduleHeatmap() {
  const totalTasks = weekData.reduce((sum, day) => sum + day.tasks, 0)
  const avgTasks = Math.round(totalTasks / 7)

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
      {/* Header */}
      <div className="p-6 pb-4 border-b border-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 rounded-xl">
              <Calendar className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">PM Schedule Heatmap</h3>
              <p className="text-sm text-gray-500">This week's task distribution</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
              <TrendingUp className="h-4 w-4 text-gray-600" />
              <span className="font-medium text-gray-700">{totalTasks} Total</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 rounded-lg">
              <Clock className="h-4 w-4 text-indigo-600" />
              <span className="font-medium text-indigo-700">{avgTasks} Avg/Day</span>
            </div>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-6">
        <div className="grid grid-cols-7 gap-3 mb-6">
          {weekData.map((day, index) => (
            <motion.div
              key={day.day}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`
                relative p-4 rounded-xl border-2 text-center cursor-pointer
                transform transition-all duration-200 hover:scale-105 hover:-translate-y-1
                ${getPriorityStyles(day.priority)}
              `}
              title={`${day.tasks} tasks scheduled for ${day.day}, ${day.date}`}
            >
              <div className="text-xs font-medium opacity-75 mb-2">{day.day}</div>
              <div className="text-2xl font-bold mb-1">{day.tasks}</div>
              <div className="text-xs opacity-60">tasks</div>
              
              {/* Priority indicator dot */}
              <div className={`
                absolute top-2 right-2 w-2 h-2 rounded-full
                ${day.priority === 'high' ? 'bg-red-400' : 
                  day.priority === 'medium' ? 'bg-amber-400' : 'bg-emerald-400'}
              `} />
            </motion.div>
          ))}
        </div>

        {/* Legend and Stats */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-center gap-6">
            <span className="text-sm font-medium text-gray-700">Priority Level:</span>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-400 rounded-full"></div>
                <span className="text-sm text-gray-600">Low (1-2)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-amber-400 rounded-full"></div>
                <span className="text-sm text-gray-600">Medium (3-5)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                <span className="text-sm text-gray-600">High (6+)</span>
              </div>
            </div>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            View Full Calendar
          </motion.button>
        </div>
      </div>
    </div>
  )
}