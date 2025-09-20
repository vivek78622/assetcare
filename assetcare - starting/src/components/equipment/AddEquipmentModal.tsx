'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { X, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/context/FirebaseAuthContext'
import { vendorsAPI } from '@/lib/api'
import { EQUIPMENT_CATEGORIES } from '@/lib/categoryUtils'

interface AddEquipmentModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (data: any) => Promise<void>
}


const frequencies = ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Half-Yearly', 'Yearly']

export default function AddEquipmentModal({ isOpen, onClose, onAdd }: AddEquipmentModalProps) {
  const { userProfile } = useAuth()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isOpen && userProfile?.companyId) {
      loadVendors()
    }
  }, [isOpen, userProfile?.companyId])

  const loadVendors = async () => {
    if (!userProfile?.companyId) return
    try {
      const data = await vendorsAPI.getVendors(userProfile.companyId)
      setVendors(data)
    } catch (error) {
      console.error('Failed to load vendors:', error)
    }
  }
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    model: '',
    serialNumber: '',
    location: '',
    pmFrequency: 'monthly',
    vendorId: '',
    notes: ''
  })
  const [vendors, setVendors] = useState<any[]>([])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.category || !formData.location) return

    try {
      setLoading(true)
      
      // Ensure we have a companyId
      let companyId = userProfile?.companyId
      if (!companyId) {
        // For demo purposes, use a default companyId
        console.warn('No companyId found, cannot create equipment')
        return
      }
      
      const equipmentData = {
        ...formData,
        companyId,
        vendorId: formData.vendorId === 'none' ? null : formData.vendorId
      }
      
      await onAdd(equipmentData)
      setFormData({
        name: '',
        category: '',
        model: '',
        serialNumber: '',
        location: '',
        pmFrequency: 'monthly',
        vendorId: '',
        notes: ''
      })
      onClose()
    } catch (error) {
      console.error('Failed to add equipment:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Add New Equipment</h2>
            <Button variant="ghost" size="icon" onClick={onClose} disabled={loading}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="name">Equipment Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter equipment name"
                required
                disabled={loading}
              />
            </div>
            <div>
              <Label htmlFor="category">Category *</Label>
              <Select 
                value={formData.category} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {EQUIPMENT_CATEGORIES.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="model">Model</Label>
              <Input
                id="model"
                value={formData.model}
                onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
                placeholder="Equipment model"
                disabled={loading}
              />
            </div>
            <div>
              <Label htmlFor="serialNumber">Serial Number</Label>
              <Input
                id="serialNumber"
                value={formData.serialNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, serialNumber: e.target.value }))}
                placeholder="Serial number"
                disabled={loading}
              />
            </div>
            <div>
              <Label htmlFor="location">Location *</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                placeholder="Equipment location"
                required
                disabled={loading}
              />
            </div>
            <div>
              <Label htmlFor="pmFrequency">PM Frequency</Label>
              <Select 
                value={formData.pmFrequency} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, pmFrequency: value }))}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {frequencies.map(freq => (
                    <SelectItem key={freq} value={freq.toLowerCase()}>{freq}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="vendorId">Vendor</Label>
            <Select 
              value={formData.vendorId} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, vendorId: value }))}
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select vendor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No vendor</SelectItem>
                {vendors.map(vendor => (
                  <SelectItem key={vendor.id} value={vendor.id}>
                    {vendor.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Additional notes"
              className="w-full p-3 border border-gray-300 rounded-lg resize-none h-20"
              disabled={loading}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="bg-gradient-to-r from-indigo-600 to-emerald-500 hover:from-indigo-700 hover:to-emerald-600"
              disabled={loading || !formData.name || !formData.category || !formData.location}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Add Equipment
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}