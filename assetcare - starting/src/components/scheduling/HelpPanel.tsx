'use client'

import { useState } from 'react'
import { HelpCircle, X, Keyboard, Mouse, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export function HelpPanel() {
  const [isOpen, setIsOpen] = useState(false)

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        variant="outline"
        size="sm"
        className="fixed bottom-4 right-4 z-40"
      >
        <HelpCircle className="h-4 w-4 mr-2" />
        Help
      </Button>
    )
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Card className="w-80 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Keyboard Shortcuts</h3>
          <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-3">
            <Keyboard className="h-4 w-4 text-gray-500" />
            <div>
              <p className="font-medium">Ctrl + N</p>
              <p className="text-gray-600">Add new task (Manager)</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Keyboard className="h-4 w-4 text-gray-500" />
            <div>
              <p className="font-medium">Ctrl + 1-4</p>
              <p className="text-gray-600">Switch calendar views</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Mouse className="h-4 w-4 text-gray-500" />
            <div>
              <p className="font-medium">Click & Drag</p>
              <p className="text-gray-600">Reschedule tasks (Manager)</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Calendar className="h-4 w-4 text-gray-500" />
            <div>
              <p className="font-medium">Click Date</p>
              <p className="text-gray-600">Create task on date</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}