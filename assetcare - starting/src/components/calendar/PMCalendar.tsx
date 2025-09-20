'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface CalendarEvent {
  id: string
  title: string
  time: string
  type: 'check' | 'diesel' | 'quarter'
}

// Events will be loaded from API
const mockEvents: Record<string, CalendarEvent[]> = {}

export default function PMCalendar() {
  const [view, setView] = useState<'month' | 'week'>('week')
  const [currentDate, setCurrentDate] = useState(new Date(2025, 0, 6))
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set())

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

  const getEventColor = (type: string) => {
    switch (type) {
      case 'check': return 'bg-red-500 hover:bg-red-600'
      case 'diesel': return 'bg-blue-500 hover:bg-blue-600'
      case 'quarter': return 'bg-purple-500 hover:bg-purple-600'
      default: return 'bg-gray-500 hover:bg-gray-600'
    }
  }

  const toggleDayExpansion = (dateKey: string) => {
    const newExpanded = new Set(expandedDays)
    if (newExpanded.has(dateKey)) {
      newExpanded.delete(dateKey)
    } else {
      newExpanded.add(dateKey)
    }
    setExpandedDays(newExpanded)
  }

  const weekDays = getWeekDays()
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b">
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
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date(currentDate.getTime() - 7 * 24 * 60 * 60 * 1000))}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
            today
          </Button>
          <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000))}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        <h2 className="text-xl font-semibold">
          {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </h2>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1">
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
                const isExpanded = expandedDays.has(dateKey)
                const visibleEvents = isExpanded ? allEvents : allEvents.slice(0, 3)
                const remainingCount = allEvents.length - 3
                
                return (
                  <div key={index} className="border-r last:border-r-0 p-3 flex flex-col">
                    <div className="space-y-2 flex-1">
                      {visibleEvents.map((event) => (
                        <div
                          key={event.id}
                          className={`${getEventColor(event.type)} text-white text-xs p-2 rounded cursor-pointer transition-all duration-200 shadow-sm`}
                        >
                          <div className="font-medium">{event.time}</div>
                          <div className="truncate">{event.title}</div>
                        </div>
                      ))}
                      
                      {/* Show +X more button if there are more than 3 events */}
                      {remainingCount > 0 && (
                        <button
                          onClick={() => toggleDayExpansion(dateKey)}
                          className="w-full text-xs text-gray-600 hover:text-gray-800 py-2 px-2 border border-gray-300 rounded hover:bg-gray-50 transition-colors mt-1"
                        >
                          {isExpanded ? 'Show less' : `+${remainingCount} more`}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="p-4 text-center text-gray-500">
            Month view - Implementation pending
          </div>
        )}
      </div>
    </div>
  )
}