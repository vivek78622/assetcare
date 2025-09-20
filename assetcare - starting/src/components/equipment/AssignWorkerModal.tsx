'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { X, Loader2, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { workersAPI } from '@/lib/api'
import { useAuth } from '@/context/FirebaseAuthContext'

interface AssignWorkerModalProps {
  isOpen: boolean
  onClose: () => void
  onAssign: (workerId: string, workerName: string) => Promise<void>
  equipment: any
}

export default function AssignWorkerModal({ isOpen, onClose, onAssign, equipment }: AssignWorkerModalProps) {
  const { userProfile } = useAuth()
  const [loading, setLoading] = useState(false)
  const [workers, setWorkers] = useState<any[]>([])
  const [selectedWorker, setSelectedWorker] = useState('')

  useEffect(() => {
    if (isOpen && userProfile?.companyId) {
      loadWorkers()
    }
  }, [isOpen, userProfile?.companyId])

  const loadWorkers = async () => {
    if (!userProfile?.companyId) return
    try {
      const data = await workersAPI.getWorkers(userProfile.companyId)
      setWorkers(data)
    } catch (error) {
      console.error('Failed to load workers:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedWorker) return

    const worker = workers.find(w => w.id === selectedWorker)
    if (!worker) return

    try {
      setLoading(true)
      await onAssign(selectedWorker, worker.name)
      setSelectedWorker('')
      onClose()
    } catch (error) {
      console.error('Failed to assign worker:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen || !equipment) return null

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-xl shadow-2xl w-full max-w-md"
      >
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Assign Worker</h2>
            <Button variant="ghost" size="icon" onClick={onClose} disabled={loading}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <User className="h-8 w-8 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900">{equipment.name}</h3>
            <p className="text-sm text-gray-500">{equipment.location}</p>
          </div>

          <div>
            <Label htmlFor="worker">Select Worker *</Label>
            <Select 
              value={selectedWorker} 
              onValueChange={setSelectedWorker}
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose a worker" />
              </SelectTrigger>
              <SelectContent>
                {workers.map(worker => (
                  <SelectItem key={worker.id} value={worker.id}>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600">
                        {worker.name.charAt(0)}
                      </div>
                      {worker.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="bg-gradient-to-r from-indigo-600 to-emerald-500 hover:from-indigo-700 hover:to-emerald-600"
              disabled={loading || !selectedWorker}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Assign Worker
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}