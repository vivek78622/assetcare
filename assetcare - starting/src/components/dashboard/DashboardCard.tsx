'use client'

import { motion } from 'framer-motion'
import { LucideIcon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface DashboardCardProps {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  trend?: {
    value: number
    isPositive: boolean
  }
  className?: string
  onClick?: () => void
}

export function DashboardCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  className,
  onClick
}: DashboardCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -1 }}
      transition={{ duration: 0.2 }}
      className="h-full"
    >
      <Card 
        className={cn(
          "cursor-pointer transition-all duration-200 hover:shadow-md border-0 shadow-sm h-full flex flex-col",
          className
        )}
        onClick={onClick}
      >
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 flex-shrink-0">
          <CardTitle className="text-sm font-medium text-gray-600">
            {title}
          </CardTitle>
          <div className="w-8 h-8 bg-gradient-to-r from-indigo-100 to-emerald-100 rounded-lg flex items-center justify-center">
            <Icon className="h-4 w-4 text-indigo-600" />
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col justify-between pt-0">
          <div className="text-xl font-bold text-gray-900 mb-2">{value}</div>
          <div className="flex items-center justify-between">
            {description && (
              <p className="text-xs text-gray-500 flex-1">{description}</p>
            )}
            {trend && (
              <div className={cn(
                "text-xs font-medium ml-2",
                trend.isPositive ? "text-emerald-600" : "text-red-600"
              )}>
                {trend.isPositive ? '+' : ''}{trend.value}%
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}