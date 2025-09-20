'use client'

import { motion } from 'framer-motion'
import { Users } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface Worker {
  id: number
  name: string
  avatar: string
  task: string
  progress: number
  status: 'active' | 'break' | 'offline'
}

interface TeamStatusProps {
  workers: Worker[]
}

export function TeamStatus({ workers }: TeamStatusProps) {
  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5 text-indigo-600" />
          Team Status
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {workers.map((worker, index) => (
            <motion.div
              key={worker.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 bg-gradient-to-r from-indigo-600 to-emerald-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                {worker.avatar}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-medium text-sm">{worker.name}</p>
                  <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                    worker.status === 'active' ? 'bg-emerald-100 text-emerald-700' :
                    worker.status === 'break' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {worker.status}
                  </span>
                </div>
                <p className="text-xs text-gray-600 mb-2">{worker.task}</p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${worker.progress}%` }}
                    transition={{ duration: 1, delay: index * 0.1 }}
                    className="bg-indigo-600 h-2 rounded-full"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">{worker.progress}% complete</p>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}