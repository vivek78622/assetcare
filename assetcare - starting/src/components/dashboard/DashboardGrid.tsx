'use client'

import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface DashboardGridProps {
  children: ReactNode
  className?: string
}

export function DashboardGrid({ children, className }: DashboardGridProps) {
  return (
    <div className={cn(
      "grid gap-4 lg:gap-6",
      "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
      "auto-rows-fr",
      className
    )}>
      {children}
    </div>
  )
}

interface DashboardSectionProps {
  children: ReactNode
  className?: string
  title?: string
  description?: string
}

export function DashboardSection({ children, className, title, description }: DashboardSectionProps) {
  return (
    <section className={cn("space-y-4", className)}>
      {(title || description) && (
        <div className="space-y-1">
          {title && <h2 className="text-lg font-semibold text-gray-900">{title}</h2>}
          {description && <p className="text-sm text-gray-600">{description}</p>}
        </div>
      )}
      {children}
    </section>
  )
}

interface DashboardRowProps {
  children: ReactNode
  className?: string
}

export function DashboardRow({ children, className }: DashboardRowProps) {
  return (
    <div className={cn(
      "grid gap-4 lg:gap-6",
      "grid-cols-1 lg:grid-cols-2 xl:grid-cols-3",
      className
    )}>
      {children}
    </div>
  )
}