'use client'

import { useEffect, useRef, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'

import { Card } from '@/components/ui/card'
import { usePMTasks } from '@/hooks/usePMTasks'
import { useAuth } from '@/context/FirebaseAuthContext'
import { TaskService } from '@/lib/services/taskService'

interface PMSchedulerProps {
  view: string
  filters: any
  onTaskClick: (task: any) => void
  userRole?: string
}

export function PMScheduler({ view, filters, onTaskClick, userRole }: PMSchedulerProps) {
  const calendarRef = useRef<FullCalendar>(null)
  const { userProfile } = useAuth()
  const { tasks, loading: tasksLoading } = usePMTasks()
  const [filteredTasks, setFilteredTasks] = useState<any[]>([])
  
  useEffect(() => {
    if (!tasks?.length) {
      setFilteredTasks([])
      return
    }
    
    const filtered = tasks.filter(task => {
      const matchesEquipment = !filters.equipment || filters.equipment === 'all' || task.equipment?.toLowerCase() === filters.equipment?.toLowerCase()
      const matchesPriority = !filters.priority || filters.priority === 'all' || task.priority === filters.priority
      const matchesStatus = !filters.status || filters.status === 'all' || task.status === filters.status
      const matchesAssignedTo = !filters.assignedTo || filters.assignedTo === 'all' || task.assignedTo === filters.assignedTo
      return matchesEquipment && matchesPriority && matchesStatus && matchesAssignedTo
    })
    setFilteredTasks(filtered)
  }, [tasks?.length, filters.equipment, filters.priority, filters.status, filters.assignedTo])

  // Force calendar re-render when view changes
  useEffect(() => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi()
      calendarApi.changeView(view)
    }
  }, [view])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Convert tasks to calendar events
  const events = (filteredTasks || []).map(task => {
    const dueDate = task.dueDate?.toDate ? task.dueDate.toDate() : new Date(task.dueDate || Date.now())
    return {
      id: task.id,
      title: task.title || task.taskName || 'Untitled Task',
      start: dueDate.toISOString(),
      backgroundColor: getStatusColor(task.status),
      borderColor: getStatusColor(task.status),
      textColor: '#ffffff',
      extendedProps: {
        ...task,
        equipment: task.equipment || task.equipmentName,
        equipmentId: task.equipmentId,
        assignedTo: task.assignedTo,
        priority: task.priority,
        status: task.status,
        remarks: task.remarks
      }
    }
  })

  function getStatusColor(status: string) {
    switch (status) {
      case 'completed': return '#10b981'
      case 'in-progress': return '#eab308'
      case 'overdue': return '#ef4444'
      default: return '#3b82f6'
    }
  }

  const handleEventClick = (clickInfo: any) => {
    onTaskClick({
      id: clickInfo.event.id,
      title: clickInfo.event.title,
      start: clickInfo.event.start,
      end: clickInfo.event.end,
      ...clickInfo.event.extendedProps
    })
  }

  const handleEventDrop = async (dropInfo: any) => {
    if (userRole !== 'manager') {
      dropInfo.revert()
      return
    }
    
    setIsLoading(true)
    setError(null)
    
    try {
      const { Timestamp } = await import('firebase/firestore')
      await TaskService.updateTask(
        dropInfo.event.id,
        { dueDate: Timestamp.fromDate(dropInfo.event.start) },
        userProfile?.uid || ''
      )
    } catch (err) {
      dropInfo.revert()
      setError('Failed to reschedule task')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDateSelect = (selectInfo: any) => {
    if (userRole === 'manager') {
      // Trigger add task modal with pre-selected date
      onTaskClick({
        isNew: true,
        selectedDate: selectInfo.start.toISOString().split('T')[0]
      })
    }
  }

  return (
    <Card className="p-6">
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}
      
      <div className="calendar-container relative">
        {(isLoading || tasksLoading) && (
          <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-10">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
          </div>
        )}
        
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView={view}

          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: ''
          }}
          events={events}
          eventClick={handleEventClick}
          eventDrop={handleEventDrop}
          select={handleDateSelect}
          selectable={userRole === 'manager'}
          editable={userRole === 'manager'}
          droppable={userRole === 'manager'}
          height="auto"
          contentHeight="auto"
          eventDisplay="block"
          dayMaxEvents={3}
          moreLinkClick="popover"
          moreLinkText={(num) => `+${num} more`}
          eventTimeFormat={{
            hour: 'numeric',
            minute: '2-digit',
            meridiem: 'short'
          }}
          allDaySlot={true}
          nowIndicator={true}
          eventClassNames="cursor-pointer hover:opacity-80 transition-opacity"
        />
      </div>

      <style jsx global>{`
        /* Calendar Container */
        .fc {
          background: white !important;
          border-radius: 12px !important;
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1) !important;
          overflow: visible !important;
        }
        
        .fc-scroller {
          overflow: visible !important;
          height: auto !important;
        }
        
        .fc-daygrid-body {
          overflow: visible !important;
          height: auto !important;
        }
        
        .fc-scrollgrid-sync-table {
          height: auto !important;
        }
        
        /* Week View Columns */
        .fc-dayGridWeek-view .fc-col-header-cell {
          width: 14.28% !important;
          background: #f8fafc !important;
          border-color: #e2e8f0 !important;
          padding: 16px 8px !important;
        }
        
        .fc-dayGridWeek-view .fc-daygrid-day {
          width: 14.28% !important;
          background: white !important;
          border-color: #e2e8f0 !important;
          min-height: 80px !important;
        }
        
        .fc-dayGridMonth-view .fc-daygrid-day {
          min-height: 120px !important;
          height: auto !important;
        }
        
        .fc-dayGridMonth-view .fc-daygrid-day-frame {
          min-height: 120px !important;
          height: auto !important;
        }
        
        .fc-dayGridMonth-view .fc-scrollgrid {
          height: auto !important;
        }
        
        .fc-dayGridWeek-view .fc-scrollgrid-sync-table {
          width: 100% !important;
        }
        
        /* Day Headers */
        .fc-col-header-cell-cushion {
          font-size: 14px !important;
          font-weight: 600 !important;
          color: #475569 !important;
          text-transform: uppercase !important;
          letter-spacing: 0.05em !important;
        }
        
        /* Date Numbers */
        .fc-daygrid-day-number {
          font-size: 14px !important;
          font-weight: 600 !important;
          color: #1e293b !important;
          padding: 4px 8px !important;
          text-decoration: none !important;
        }
        
        .fc-day-today .fc-daygrid-day-number {
          background: #3b82f6 !important;
          color: white !important;
          border-radius: 6px !important;
          width: 24px !important;
          height: 24px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
        }
        
        /* Today Highlight */
        .fc-day-today {
          background: #eff6ff !important;
        }
        
        /* Events */
        .fc-event {
          border-radius: 4px !important;
          padding: 2px 6px !important;
          font-size: 11px !important;
          font-weight: 500 !important;
          color: white !important;
          border: none !important;
          margin: 1px 2px !important;
          box-shadow: 0 1px 2px rgba(0,0,0,0.1) !important;
        }
        
        .fc-event-title {
          font-weight: 600 !important;
          color: white !important;
        }
        
        .fc-daygrid-event {
          margin: 2px 4px !important;
        }
        
        .fc-event-main {
          padding: 6px 10px !important;
          color: white !important;
        }
        
        /* Toolbar */
        .fc-toolbar {
          background: white !important;
          padding: 16px 20px !important;
          border-bottom: 1px solid #e2e8f0 !important;
        }
        
        .fc-toolbar-title {
          font-size: 24px !important;
          font-weight: 700 !important;
          color: #1e293b !important;
        }
        
        /* Buttons */
        .fc-button {
          background: #3b82f6 !important;
          border-color: #3b82f6 !important;
          font-weight: 500 !important;
          border-radius: 8px !important;
          padding: 8px 16px !important;
          font-size: 14px !important;
        }
        
        .fc-button:hover {
          background: #2563eb !important;
          border-color: #2563eb !important;
        }
        
        .fc-today-button {
          background: #10b981 !important;
          border-color: #10b981 !important;
        }
        
        .fc-today-button:hover {
          background: #059669 !important;
          border-color: #059669 !important;
        }
        
        /* Grid Lines */
        .fc-theme-standard td, .fc-theme-standard th {
          border-color: #e2e8f0 !important;
        }
        
        /* Weekend styling */
        .fc-day-sun, .fc-day-sat {
          background: #fafafa !important;
        }
        
        /* Hover effects */
        .fc-daygrid-day:hover {
          background: #f1f5f9 !important;
        }
        
        .fc-event:hover {
          transform: translateY(-1px) !important;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15) !important;
          transition: all 0.2s ease !important;
        }
      `}</style>
    </Card>
  )
}