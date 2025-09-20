'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Search, 
  Bell, 
  User, 
  LogOut, 
  Settings,
  ChevronDown,
  Menu,
  X,
  CheckCircle,
  AlertTriangle,
  Clock,
  Wrench,
  Building2,
  Filter
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

import { NotificationBell } from '@/components/notifications/NotificationBell'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/FirebaseAuthContext'
import { sanitizeForDisplay, safeLog } from '@/lib/security'

export function Topbar() {
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [showSearchResults, setShowSearchResults] = useState(false)
  const router = useRouter()
  const { logout, userProfile } = useAuth()

  // Use actual user data from auth context or fallback to mock
  const user = userProfile ? {
    name: `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim() || 'User',
    email: userProfile.email,
    role: userProfile.role
  } : {
    name: 'Manager User',
    email: 'user@company.com',
    role: 'manager'
  }

  const handleLogout = async () => {
    try {
      await logout()
      router.push('/login')
    } catch (error) {
      safeLog('error', 'Logout error', error)
    }
  }

  const notifications = [
    { 
      id: 1, 
      type: 'task_assigned',
      title: 'New PM task assigned to John Smith', 
      message: 'HVAC Filter Change - Building A',
      time: '2 min ago', 
      unread: true,
      priority: 'medium'
    },
    { 
      id: 2, 
      type: 'overdue',
      title: 'Equipment HVAC-001 maintenance overdue', 
      message: 'Scheduled maintenance is 2 days overdue',
      time: '15 min ago', 
      unread: true,
      priority: 'high'
    },
    { 
      id: 3, 
      type: 'reschedule',
      title: 'Reschedule request from Sarah Johnson', 
      message: 'Electrical Panel Check - Floor 3',
      time: '1 hour ago', 
      unread: true,
      priority: 'medium'
    },
    { 
      id: 4, 
      type: 'completion',
      title: 'Task completed by Mike Wilson', 
      message: 'Water System Flush - Basement',
      time: '2 hours ago', 
      unread: false,
      priority: 'low'
    }
  ]

  const mockSearchResults: any[] = []

  const unreadCount = notifications.filter(n => n.unread).length

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    if (query.length > 0) {
      const filtered: any[] = []
      setSearchResults(filtered)
      setShowSearchResults(true)
    } else {
      setShowSearchResults(false)
    }
  }

  const markNotificationAsRead = (id: number) => {
    // Mark notification as read logic
    safeLog('info', 'Marking notification as read', { id })
  }

  const markAllAsRead = () => {
    // Mark all notifications as read
    safeLog('info', 'Marking all notifications as read')
  }

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      if (!target.closest('.profile-menu') && !target.closest('.profile-button')) {
        setShowProfileMenu(false)
      }
      if (!target.closest('.notifications-menu') && !target.closest('.notifications-button')) {
        setShowNotifications(false)
      }
      if (!target.closest('.search-results') && !target.closest('.search-input')) {
        setShowSearchResults(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/60 bg-white/80 backdrop-blur-md px-4 lg:px-6 shadow-sm">
      <div className="flex items-center gap-4 flex-1">
        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden h-9 w-9 hover:bg-slate-100"
          onClick={() => {
            const event = new CustomEvent('toggleMobileSidebar')
            window.dispatchEvent(event)
          }}
        >
          <Menu className="h-4 w-4" />
        </Button>



        {/* Enhanced Search */}
        <div className="flex-1 max-w-2xl relative">
          <div className="relative search-input">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search tasks, workers, equipment, vendors..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-12 pr-12 py-3 bg-slate-50/80 border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300 rounded-xl transition-all duration-200 text-sm h-11"
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setSearchQuery('')
                  setShowSearchResults(false)
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 hover:bg-slate-200"
              >
                <X className="h-3 w-3" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-10 top-1/2 -translate-y-1/2 h-7 w-7 hover:bg-slate-200"
            >
              <Filter className="h-3 w-3" />
            </Button>
          </div>

          {/* Search Results Dropdown */}
          <AnimatePresence>
            {showSearchResults && searchResults.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="absolute top-14 left-0 right-0 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 search-results"
              >
                {searchResults.map((result, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 cursor-pointer transition-colors"
                    onClick={() => {
                      setShowSearchResults(false)
                      setSearchQuery('')
                      // Navigate based on result type
                    }}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      result.type === 'equipment' ? 'bg-blue-100 text-blue-600' :
                      result.type === 'task' ? 'bg-orange-100 text-orange-600' :
                      result.type === 'worker' ? 'bg-green-100 text-green-600' :
                      'bg-purple-100 text-purple-600'
                    }`}>
                      {result.type === 'equipment' && <Wrench className="h-4 w-4" />}
                      {result.type === 'task' && <CheckCircle className="h-4 w-4" />}
                      {result.type === 'worker' && <User className="h-4 w-4" />}
                      {result.type === 'vendor' && <Building2 className="h-4 w-4" />}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-slate-900">{sanitizeForDisplay(result.name)}</p>
                      <p className="text-sm text-slate-500">{sanitizeForDisplay(result.description)}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs capitalize">
                      {result.type}
                    </Badge>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right Side Actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* Real-time Notifications */}
        <NotificationBell />

        {/* Profile Menu */}
        <div className="relative">
          <Button
            variant="ghost"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-3 px-3 py-2 h-11 hover:bg-slate-100 transition-colors rounded-xl profile-button"
          >
            <div className="w-9 h-9 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-sm">
              <User className="h-4 w-4 text-white" />
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-semibold text-slate-900">{user.name}</p>
              <p className="text-xs text-slate-500 capitalize">{user.role}</p>
            </div>
            <ChevronDown className="h-3 w-3 text-slate-400" />
          </Button>

          <AnimatePresence>
            {showProfileMenu && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="absolute right-0 top-14 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 profile-menu"
              >
                <div className="px-4 py-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-sm">
                      <User className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{sanitizeForDisplay(user.name)}</p>
                      <p className="text-sm text-slate-500">{sanitizeForDisplay(user.email)}</p>
                      <Badge variant="secondary" className="text-xs mt-1 capitalize">
                        {user.role}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="py-2">
                  <a
                    href="/profile"
                    className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <User className="h-4 w-4" />
                    Profile Settings
                  </a>
                  <a
                    href="/settings"
                    className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <Settings className="h-4 w-4" />
                    Preferences
                  </a>
                </div>
                <div className="border-t border-slate-100 py-2">
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 w-full text-left transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}