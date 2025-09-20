'use client'

import { motion } from 'framer-motion'
import { Calendar, TrendingUp, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface DayData {
  day: string
  tasks: number
  priority: 'low' | 'medium' | 'high'
  date: string
}

interface PMScheduleHeatmapProps {
  onDayClick?: (dayData: DayData) => void
  onViewFullCalendar?: () => void
}

// Week data will be loaded from API - no mock data
const weekData: DayData[] = []

const getPriorityStyles = (priority: DayData['priority']) => {
  switch (priority) {
    case 'high':
      return 'bg-red-100 text-red-700 border-red-200 hover:bg-red-200'
    case 'medium':
      return 'bg-yellow-100 text-yellow-700 border-yellow-200 hover:bg-yellow-200'
    case 'low':
      return 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200'
  }
}

export function PMScheduleHeatmapFixed({ onDayClick, onViewFullCalendar }: PMScheduleHeatmapProps) {
  const totalTasks = weekData.reduce((sum, day) => sum + day.tasks, 0)
  const avgTasks = Math.round(totalTasks / 7)

  const handleDayClick = (dayData: DayData) => {
    console.log('Day clicked:', JSON.stringify(dayData))
    onDayClick?.(dayData)
  }

  const handleViewCalendar = () => {
    console.log('View full calendar clicked')
    onViewFullCalendar?.()
  }

  return (
    <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-3 text-lg">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <Calendar className="h-5 w-5 text-indigo-600" />
            </div>
            PM Schedule Heatmap
          </CardTitle>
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
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid grid-cols-7 gap-3">
          {weekData.length > 0 ? weekData.map((day, index) => (
            <motion.button
              key={day.day}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleDayClick(day)}
              className={`
                p-3 rounded-xl text-center cursor-pointer border-2
                transform transition-all duration-200 hover:scale-105 hover:-translate-y-1
                ${getPriorityStyles(day.priority)}
              `}
              title={`${day.tasks} tasks scheduled for ${day.day}, ${day.date}`}
            >
              <div className="text-xs font-medium opacity-75 mb-1">{day.day}</div>
              <div className="text-lg font-bold">{day.tasks}</div>
              <div className="text-xs opacity-60">tasks</div>
            </motion.button>
          )) : (
            <div className="col-span-7 text-center py-8 text-slate-500">
              <p>Schedule data will be loaded from API</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-center gap-6">
            <span className="text-sm font-medium text-gray-700">Priority Level:</span>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-400 rounded-full"></div>
                <span className="text-sm text-gray-600">Low (1-2)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                <span className="text-sm text-gray-600">Medium (3-5)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                <span className="text-sm text-gray-600">High (6+)</span>
              </div>
            </div>
          </div>
          
          <Button
            onClick={handleViewCalendar}
            className="bg-indigo-600 hover:bg-indigo-700 transition-colors"
          >
            View Full Calendar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}