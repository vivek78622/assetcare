'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react'

interface Toast {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  description?: string
}

let toastQueue: Toast[] = []
let setToasts: ((toasts: Toast[]) => void) | null = null

export const toast = {
  success: (title: string, description?: string) => {
    addToast({ type: 'success', title, description })
  },
  error: (title: string, description?: string) => {
    addToast({ type: 'error', title, description })
  },
  warning: (title: string, description?: string) => {
    addToast({ type: 'warning', title, description })
  },
  info: (title: string, description?: string) => {
    addToast({ type: 'info', title, description })
  }
}

const addToast = (toast: Omit<Toast, 'id'>) => {
  const id = Math.random().toString(36).substr(2, 9)
  const newToast = { ...toast, id }
  
  toastQueue = [...toastQueue, newToast]
  if (setToasts) {
    setToasts([...toastQueue])
  }
  
  setTimeout(() => {
    toastQueue = toastQueue.filter(t => t.id !== id)
    if (setToasts) {
      setToasts([...toastQueue])
    }
  }, 5000)
}

const removeToast = (id: string) => {
  toastQueue = toastQueue.filter(t => t.id !== id)
  if (setToasts) {
    setToasts([...toastQueue])
  }
}

export function ToastContainer() {
  const [toasts, setToastsState] = useState<Toast[]>([])
  
  useEffect(() => {
    setToasts = setToastsState
    return () => {
      setToasts = null
    }
  }, [])

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="h-5 w-5 text-green-600" />
      case 'error': return <XCircle className="h-5 w-5 text-red-600" />
      case 'warning': return <AlertCircle className="h-5 w-5 text-yellow-600" />
      default: return <Info className="h-5 w-5 text-blue-600" />
    }
  }

  const getStyles = (type: string) => {
    switch (type) {
      case 'success': return 'bg-green-50 border-green-200'
      case 'error': return 'bg-red-50 border-red-200'
      case 'warning': return 'bg-yellow-50 border-yellow-200'
      default: return 'bg-blue-50 border-blue-200'
    }
  }

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 300, scale: 0.3 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 300, scale: 0.5 }}
            className={`p-4 rounded-lg border shadow-lg max-w-sm ${getStyles(toast.type)}`}
          >
            <div className="flex items-start gap-3">
              {getIcon(toast.type)}
              <div className="flex-1">
                <p className="font-medium text-gray-900">{toast.title}</p>
                {toast.description && (
                  <p className="text-sm text-gray-600 mt-1">{toast.description}</p>
                )}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}