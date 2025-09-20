'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Wrench } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { equipmentAPI } from '@/lib/api'

interface VendorEquipmentListProps {
  vendorId: string
  vendorName: string
}

export function VendorEquipmentList({ vendorId, vendorName }: VendorEquipmentListProps) {
  const [equipment, setEquipment] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (vendorId) {
      loadEquipment()
    }
  }, [vendorId])

  const loadEquipment = async () => {
    try {
      setLoading(true)
      const data = await equipmentAPI.getEquipmentByVendor(vendorId)
      setEquipment(data)
    } catch (error) {
      console.error('Failed to load vendor equipment:', error)
      setEquipment([])
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wrench className="h-5 w-5 text-indigo-600" />
          Linked Equipment ({equipment.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {equipment.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No equipment linked to {vendorName}</p>
        ) : (
          <div className="space-y-2">
            {equipment.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-3 p-2 bg-gray-50 rounded"
              >
                <Wrench className="h-4 w-4 text-gray-400" />
                <span className="text-sm font-medium">{item.name}</span>
                <span className="text-xs text-gray-500">({item.location})</span>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}