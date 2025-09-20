import { useState, useCallback } from 'react'

interface Toast {
  id: string
  title: string
  description: string
  type: 'success' | 'error' | 'warning' | 'info'
}

export const useToast = () => {
  const [toasts, setToasts] = useState<Toast[]>([])

  const toast = useCallback(({ title, description, type = 'info' }: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9)
    const newToast = { id, title, description, type }
    
    setToasts(prev => [...prev, newToast])
    
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 5000)
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const success = useCallback((description: string, title = 'Success') => {
    toast({ title, description, type: 'success' })
  }, [toast])

  const error = useCallback((description: string, title = 'Error') => {
    toast({ title, description, type: 'error' })
  }, [toast])

  return {
    toast,
    toasts,
    removeToast,
    success,
    error
  }
}