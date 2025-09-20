'use client'

import { useEffect } from 'react'

export function PerformanceMonitor() {
  useEffect(() => {
    if (typeof window !== 'undefined' && 'performance' in window) {
      // Monitor page load performance
      window.addEventListener('load', () => {
        setTimeout(() => {
          const perfData = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
          if (perfData) {
            const loadTime = perfData.loadEventEnd - perfData.loadEventStart
            if (loadTime > 3000) {
              console.warn('Slow page load detected:', loadTime + 'ms')
            }
          }
        }, 0)
      })
    }
  }, [])

  return null
}