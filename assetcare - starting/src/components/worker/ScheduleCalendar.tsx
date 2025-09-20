'use client'

import { Card, CardContent } from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'

interface Task {
  id: string
  date: string
  status: 'completed' | 'pending' | 'overdue'
  count: number
}

interface ScheduleCalendarProps {
  tasks: Task[]
  onDateSelect: (date: Date) => void
  selectedDate: Date
}

export function ScheduleCalendar({ tasks, onDateSelect, selectedDate }: ScheduleCalendarProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <h3 className="text-lg font-semibold mb-4">Schedule Calendar</h3>
        <DatePicker selectedDate={selectedDate} onDateSelect={onDateSelect} />
        
        {/* Legend */}
        <div className="flex items-center justify-center gap-4 mt-4 pt-4 border-t">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs text-gray-600">Completed</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-yellow-500" />
            <span className="text-xs text-gray-600">Pending</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-red-500" />
            <span className="text-xs text-gray-600">Overdue</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}