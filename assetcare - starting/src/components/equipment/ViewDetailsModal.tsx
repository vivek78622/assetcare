'use client'

import { motion } from 'framer-motion'
import { X, Calendar, MapPin, Settings, User, Wrench } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface ViewDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  equipment: any
}

export default function ViewDetailsModal({ isOpen, onClose, equipment }: ViewDetailsModalProps) {
  if (!isOpen || !equipment) return null

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-end p-4">
      <motion.div
        initial={{ opacity: 0, x: 400 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 400 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl h-[90vh] flex flex-col"
      >
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold text-gray-900">Equipment Details</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <Label>Equipment Name *</Label>
              <Input value={equipment.name || ''} readOnly className="bg-gray-50" />
            </div>
            <div>
              <Label>Model</Label>
              <Input value={equipment.model || ''} readOnly className="bg-gray-50" placeholder="Equipment model" />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <Label>Location *</Label>
              <Input value={equipment.location || ''} readOnly className="bg-gray-50" placeholder="Equipment location" />
            </div>
            <div>
              <Label>Vendor</Label>
              <Input value={equipment.vendorName || 'No vendor assigned'} readOnly className="bg-gray-50" />
            </div>
          </div>

          <div>
            <Label>Notes</Label>
            <Textarea 
              value={equipment.notes || ''} 
              readOnly 
              className="bg-gray-50" 
              placeholder="Additional notes"
              rows={3}
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <Label>Category *</Label>
              <Select value={equipment.category || ''} disabled>
                <SelectTrigger className="bg-gray-50">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mechanical">Mechanical</SelectItem>
                  <SelectItem value="electrical">Electrical</SelectItem>
                  <SelectItem value="hvac">HVAC</SelectItem>
                  <SelectItem value="plumbing">Plumbing</SelectItem>
                  <SelectItem value="safety">Safety</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Serial Number</Label>
              <Input value={equipment.serialNumber || equipment.equipmentId || ''} readOnly className="bg-gray-50" placeholder="Serial number" />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <Label>PM Frequency</Label>
              <Select value={equipment.pmFrequency || 'monthly'} disabled>
                <SelectTrigger className="bg-gray-50">
                  <SelectValue placeholder="Monthly" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="annually">Annually</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Input value={equipment.status || ''} readOnly className="bg-gray-50" />
            </div>
          </div>

          <div>
            <Label>Condition</Label>
            <Input value={equipment.condition || equipment.status || 'Good'} readOnly className="bg-gray-50" />
          </div>
        </div>
        
        <div className="sticky bottom-0 bg-white border-t p-4 flex justify-end">
          <Button onClick={onClose} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
            Close
          </Button>
        </div>
      </motion.div>
    </div>
  )
}