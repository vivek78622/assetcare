'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface CalendarEvent {
  id: string
  title: string
  time: string
  type: 'check' | 'diesel' | 'quarter'
  priority: 'high' | 'medium' | 'low'
}

// Events will be loaded from API
const mockEvents: Record<string, CalendarEvent[]> = {}

export default function ImprovedPMCalendar() {
  const [view, setView] = useState<'month' | 'week'>('week')
  const [currentDate, setCurrentDate] = useState(new Date(2025, 0, 6))
  const [selectedDay, setSelectedDay] = useState<string | null>(null)

  const getWeekDays = () => {
    const start = new Date(currentDate)
    start.setDate(start.getDate() - start.getDay())
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(start)
      day.setDate(start.getDate() + i)
      return day
    })
  }

  const formatDate = (date: Date) => date.toISOString().split('T')[0]

  const getEventColor = (type: string, priority: string) => {
    const baseColors = {
      check: priority === 'high' ? 'bg-red-500' : priority === 'medium' ? 'bg-red-400' : 'bg-red-300',
      diesel: priority === 'high' ? 'bg-blue-600' : priority === 'medium' ? 'bg-blue-500' : 'bg-blue-400',
      quarter: priority === 'high' ? 'bg-purple-600' : priority === 'medium' ? 'bg-purple-500' : 'bg-purple-400'
    }
    return baseColors[type as keyof typeof baseColors] || 'bg-gray-500'
  }

  const weekDays = getWeekDays()
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const handleDayClick = (dateKey: string, totalEvents: number) => {
    if (totalEvents > 3) {
      setSelectedDay(selectedDay === dateKey ? null : dateKey)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="flex items-center justify-between p-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">PM Scheduling</h1>
            <p className="text-gray-600">Schedule and manage preventive maintenance tasks</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex bg-gray-100 rounded-lg p-1">
              <Button
                variant={view === 'month' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setView('month')}
                className="px-4"
              >
                Month
              </Button>
              <Button
                variant={view === 'week' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setView('week')}
                className="px-4"
              >
                Week
              </Button>
            </div>
            <Button className="bg-indigo-600 hover:bg-indigo-700">
              <Plus className="w-4 h-4 mr-2" />
              Add PM Task
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between px-6 pb-4">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date(currentDate.getTime() - 7 * 24 * 60 * 60 * 1000))}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
              Today
            </Button>
            <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000))}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          <h2 className="text-xl font-semibold">
            {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h2>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <Select defaultValue="all">
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tasks</SelectItem>
                <SelectItem value="high">High Priority</SelectItem>
                <SelectItem value="medium">Medium Priority</SelectItem>
                <SelectItem value="low">Low Priority</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 bg-white m-4 rounded-lg shadow-sm border">
        {view === 'week' ? (
          <div className="flex flex-col h-full">
            {/* Day Headers */}
            <div className="grid grid-cols-7 border-b bg-gray-50">
              {weekDays.map((day, index) => (
                <div key={index} className="p-4 text-center border-r last:border-r-0">
                  <div className="text-sm font-medium text-gray-600">{dayNames[index]}</div>
                  <div className="text-2xl font-bold text-gray-900 mt-1">{day.getDate()}</div>
                </div>
              ))}
            </div>
            
            {/* Events Grid */}
            <div className="grid grid-cols-7 min-h-[600px]">
              {weekDays.map((day, index) => {
                const dateKey = formatDate(day)
                const allEvents: CalendarEvent[] = []
                const visibleEvents = allEvents.slice(0, 3)
                const remainingCount = allEvents.length - 3
                const isExpanded = selectedDay === dateKey
                
                return (
                  <div key={index} className="border-r last:border-r-0 p-3 flex flex-col">
                    <div className="space-y-2 flex-1">
                      {/* Show first 3 events or all if expanded */}
                      {(isExpanded ? allEvents : visibleEvents).map((event) => (
                        <div
                          key={event.id}
                          className={`${getEventColor(event.type, event.priority)} text-white text-xs p-2 rounded cursor-pointer hover:opacity-80 transition-all duration-200 shadow-sm`}
                        >
                          <div className="font-medium truncate">{event.time}</div>
                          <div className="truncate">{event.title}</div>
                        </div>
                      ))}
                      
                      {/* Show +X more button if there are more than 3 events */}
                      {remainingCount > 0 && !isExpanded && (
                        <button
                          onClick={() => handleDayClick(dateKey, allEvents.length)}
                          className="w-full text-xs text-gray-600 hover:text-gray-800 py-2 px-2 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                        >
                          +{remainingCount} more
                        </button>
                      )}
                      
                      {/* Collapse button when expanded */}
                      {isExpanded && remainingCount > 0 && (
                        <button
                          onClick={() => setSelectedDay(null)}
                          className="w-full text-xs text-gray-600 hover:text-gray-800 py-2 px-2 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                        >
                          Show less
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="p-8 text-center text-gray-500">
            <div className="text-lg font-medium mb-2">Month View</div>
            <p>Month view implementation coming soon</p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="bg-white border-t p-4 mx-4 mb-4 rounded-b-lg">
        <div className="flex items-center justify-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded"></div>
            <span className="text-sm text-gray-600">Check Tasks</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded"></div>
            <span className="text-sm text-gray-600">Diesel Generator</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-purple-500 rounded"></div>
            <span className="text-sm text-gray-600">Quarterly Tasks</span>
          </div>
          <div className="text-sm text-gray-500">
            • Darker colors indicate higher priority
          </div>
        </div>
      </div>
    </div>
  )
}