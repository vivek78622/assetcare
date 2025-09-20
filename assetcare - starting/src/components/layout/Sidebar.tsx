'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { 
  Calendar, 
  CheckSquare, 
  Clock, 
  Home, 
  Menu, 
  Settings, 
  Users, 
  BarChart3,
  FileText,
  Bell,
  UserCheck,
  RotateCcw,
  Shield,
  LogOut,
  Wrench,
  Building2,
  ClipboardList,
  CalendarDays,
  History
} from 'lucide-react'
import { Button } from '@/components/ui/button'

import { cn } from '@/lib/utils'
import { useAuth } from '@/context/FirebaseAuthContext'
import { useRouter } from 'next/navigation'

interface SidebarProps {
  className?: string
}

const workerNavItems = [
  { icon: Home, label: 'Dashboard', href: '/worker', group: 'main' },
  { icon: CheckSquare, label: 'My Tasks', href: '/worker/tasks', group: 'work' },
  { icon: CalendarDays, label: 'Schedule', href: '/worker/schedule', group: 'work' },
  { icon: Wrench, label: 'Equipment (Assigned)', href: '/worker/equipment', group: 'work' },
  { icon: RotateCcw, label: 'Reschedule Requests', href: '/worker/reschedule', group: 'requests' },
  { icon: History, label: 'History', href: '/worker/history', group: 'requests' },
  { icon: Bell, label: 'Notifications', href: '/worker/notifications', group: 'alerts' },
]

const managerNavItems = [
  { icon: Home, label: 'Dashboard', href: '/manager', group: 'main' },
  { icon: Wrench, label: 'Equipment Management', href: '/manager/equipment', group: 'management' },
  { icon: Building2, label: 'Vendor Management', href: '/manager/vendors', group: 'management' },
  { icon: ClipboardList, label: 'PM Template Builder', href: '/manager/templates', group: 'management' },
  { icon: CalendarDays, label: 'PM Scheduling / Calendar', href: '/manager/scheduling', group: 'scheduling' },
  { icon: UserCheck, label: 'Worker Task List', href: '/manager/worker-tasks', group: 'scheduling' },
  { icon: RotateCcw, label: 'Reschedule Requests', href: '/manager/reschedule', group: 'scheduling' },
  { icon: BarChart3, label: 'Reports & History', href: '/manager/reports', group: 'reports' },
  { icon: Bell, label: 'Notifications', href: '/manager/notifications', group: 'alerts' },
  { icon: Shield, label: 'Manager Panel', href: '/manager/panel', group: 'settings' },
]

const groupLabels = {
  main: '',
  work: 'Daily Work',
  management: 'Asset Management',
  scheduling: 'Task Scheduling',
  reports: 'Analytics & Logs',
  requests: 'Requests',
  alerts: 'Notifications',
  settings: 'Management'
}

export function Sidebar({ className }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [currentPath, setCurrentPath] = useState('')
  const [mounted, setMounted] = useState(false)
  const { logout, userProfile, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  
  // Select navigation items based on user role - show empty during loading
  const navItems = loading ? [] : (userProfile?.role === 'worker' ? workerNavItems : managerNavItems)

  useEffect(() => {
    setCurrentPath(pathname)
    setMounted(true)
  }, [pathname])

  const handleLogout = async () => {
    try {
      await logout()
      router.push('/login')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const handleToggle = () => {
    setIsCollapsed(!isCollapsed)
  }

  return (
    <motion.aside
      animate={{ 
        width: mounted && isCollapsed ? 80 : 250
      }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className={cn(
        "h-screen bg-white border-r border-gray-200 shadow-xl transition-all",
        className
      )}
      suppressHydrationWarning
    >
      <div className="flex h-full flex-col" suppressHydrationWarning>
        <div className="flex h-16 items-center justify-between px-4 border-b" suppressHydrationWarning>
          <div
            className={cn(
              "flex items-center space-x-3 overflow-hidden transition-all duration-300",
              mounted && isCollapsed ? "opacity-0 w-0" : "opacity-100 w-auto"
            )}
          >
            <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-bold text-white">AC</span>
            </div>
            <span className="font-semibold text-gray-900 whitespace-nowrap">AssetCare PM</span>
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handleToggle}
            className="h-9 w-9 hover:bg-gray-100 transition-all duration-200 flex-shrink-0 ml-2"
          >
            <motion.div
              animate={{ rotate: isCollapsed ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <Menu className="h-4 w-4" />
            </motion.div>
          </Button>
        </div>

        <nav className="flex-1 space-y-1 p-4" suppressHydrationWarning>
          {Object.entries(
            navItems.reduce((groups, item) => {
              const group = item.group || 'main'
              if (!groups[group]) groups[group] = []
              groups[group].push(item)
              return groups
            }, {} as Record<string, typeof navItems>)
          ).map(([groupKey, items], groupIndex) => (
            <div key={groupKey} className="mb-6">
              {groupLabels[groupKey as keyof typeof groupLabels] && !(mounted && isCollapsed) && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: groupIndex * 0.1 }}
                  className="px-3 mb-2"
                >
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    {groupLabels[groupKey as keyof typeof groupLabels]}
                  </h3>
                </motion.div>
              )}
              <div className="space-y-1">
                {items.map((item, index) => {
                  const Icon = item.icon
                  const isActive = currentPath === item.href
                  return (
                    <Link key={item.href} href={item.href} prefetch={true}>
                      <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: (groupIndex * 0.1) + (index * 0.05) }}
                      whileHover={{ scale: 1.02, x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      className={cn(
                        "group flex items-center rounded-xl px-3 py-2.5 transition-all duration-200 relative",
                        mounted && isCollapsed ? "justify-center" : "space-x-3",
                        isActive 
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25" 
                          : "text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 hover:text-blue-700"
                      )}
                    >
                      <Icon className={cn(
                        "h-5 w-5 flex-shrink-0 transition-colors",
                        isActive ? "text-white" : ""
                      )} />
                      <motion.span
                        animate={{ 
                          opacity: mounted && isCollapsed ? 0 : 1,
                          width: mounted && isCollapsed ? 0 : 'auto'
                        }}
                        className="font-medium whitespace-nowrap overflow-hidden"
                      >
                        {item.label}
                      </motion.span>
                      
                      {/* Tooltip for collapsed state */}
                      {mounted && isCollapsed && (
                        <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap shadow-lg">
                          {item.label}
                        </div>
                      )}
                      </motion.div>
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t p-4 space-y-1">
          <motion.button
            onClick={handleLogout}
            whileHover={{ scale: 1.02, x: 4 }}
            className={cn(
              "group flex items-center rounded-xl px-3 py-2.5 text-red-600 transition-all duration-200 hover:bg-gradient-to-r hover:from-red-50 hover:to-red-100 hover:text-red-700 relative w-full",
              mounted && isCollapsed ? "justify-center" : "space-x-3"
            )}
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            <motion.span
              animate={{ 
                opacity: mounted && isCollapsed ? 0 : 1,
                width: mounted && isCollapsed ? 0 : 'auto'
              }}
              className="font-medium whitespace-nowrap overflow-hidden"
            >
              Sign Out
            </motion.span>
            
            {mounted && isCollapsed && (
              <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap shadow-lg">
                Sign Out
              </div>
            )}
          </motion.button>

        </div>
      </div>
    </motion.aside>
  )
}