'use client'

import { useState, useEffect } from 'react'
import { Calendar, Filter } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { usePMTasks } from '@/hooks/usePMTasks'
import { useAuth } from '@/context/FirebaseAuthContext'
import { workersAPI } from '@/lib/api'

interface SchedulingSidebarProps {
  filters: {
    equipment: string
    priority: string
    status: string
    assignedTo: string
  }
  onFiltersChange: (filters: any) => void
  userRole?: string
}

export function SchedulingSidebar({ filters, onFiltersChange, userRole }: SchedulingSidebarProps) {
  const [mounted, setMounted] = useState(false)
  const [workers, setWorkers] = useState<any[]>([])
  const { userProfile } = useAuth()
  const { tasks } = usePMTasks()
  
  useEffect(() => {
    setMounted(true)
    if (userProfile?.companyId) {
      loadWorkers()
    }
  }, [userProfile?.companyId])
  
  const loadWorkers = async () => {
    try {
      const data = await workersAPI.getWorkers(userProfile!.companyId)
      setWorkers(data)
    } catch (error) {
      console.error('Failed to load workers:', error)
    }
  }
  const updateFilter = (key: string, value: string) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const getTaskDates = () => {
    if (!tasks) return []
    return tasks.map(task => {
      const date = task.dueDate?.toDate?.() || new Date()
      return date.getDate()
    })
  }

  return (
    <div className="w-full space-y-4">
      {/* Mini Calendar */}
      <Card className="p-3">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="h-5 w-5 text-indigo-600" />
          <h3 className="font-semibold">Quick Navigation</h3>
        </div>
        <div className="text-sm">
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
              <div key={index} className="text-center text-xs font-medium text-gray-500 p-1">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 35 }, (_, i) => {
              const date = new Date(2024, 11, i - 6) // December 2024
              const isCurrentMonth = date.getMonth() === 11
              const isToday = date.toDateString() === new Date().toDateString()
              const hasTask = getTaskDates().includes(date.getDate())
              
              return (
                <button
                  key={i}
                  className={`
                    p-1 text-xs rounded hover:bg-indigo-100 transition-colors
                    ${
                      isCurrentMonth 
                        ? hasTask 
                          ? 'bg-indigo-100 text-indigo-700 font-medium'
                          : 'text-gray-700 hover:bg-gray-100'
                        : 'text-gray-300'
                    }
                    ${isToday ? 'bg-indigo-600 text-white hover:bg-indigo-700' : ''}
                  `}
                  onClick={() => console.log('Navigate to date:', date.toDateString())}
                >
                  {date.getDate()}
                </button>
              )
            })}
          </div>
        </div>
      </Card>

      {/* Filters */}
      <Card className="p-3">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="h-5 w-5 text-indigo-600" />
          <h3 className="font-semibold">Filters</h3>
        </div>
        
        <div className="space-y-4">
          {mounted ? (
            <>


              {/* Priority */}
              <div>
                <Label className="text-sm font-medium">Priority</Label>
                <Select value={filters.priority} onValueChange={(value) => updateFilter('priority', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="All Priorities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Status */}
              <div>
                <Label className="text-sm font-medium">Status</Label>
                <Select value={filters.status} onValueChange={(value) => updateFilter('status', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="not-started">Not Started</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Assigned To (Manager only) */}
              {userRole === 'manager' && (
                <div>
                  <Label className="text-sm font-medium">Assigned To</Label>
                  <Select value={filters.assignedTo} onValueChange={(value) => updateFilter('assignedTo', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="All Workers" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Workers</SelectItem>
                      {workers.map(worker => (
                        <SelectItem key={worker.id} value={worker.id}>
                          {worker.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4">
              <div className="h-16 bg-gray-100 rounded animate-pulse" />
              <div className="h-16 bg-gray-100 rounded animate-pulse" />
              <div className="h-16 bg-gray-100 rounded animate-pulse" />
              <div className="h-16 bg-gray-100 rounded animate-pulse" />
            </div>
          )}
        </div>
      </Card>

      {/* Legend */}
      <Card className="p-3">
        <h3 className="font-semibold mb-4">Status Legend</h3>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-blue-500"></div>
            <span className="text-sm">Upcoming</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-yellow-500"></div>
            <span className="text-sm">In Progress</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-green-500"></div>
            <span className="text-sm">Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-red-500"></div>
            <span className="text-sm">Overdue</span>
          </div>
        </div>
      </Card>
    </div>
  )
}