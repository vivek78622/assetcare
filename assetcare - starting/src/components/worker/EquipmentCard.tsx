'use client'

import { Calendar, Wrench, MapPin, Settings, AlertTriangle, CheckCircle, Clock } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Equipment, EquipmentStatus, Criticality } from '@/types/equipment'

interface EquipmentCardProps {
  equipment: Equipment
  onViewDetails: (equipment: Equipment) => void
}

export function EquipmentCard({ equipment, onViewDetails }: EquipmentCardProps) {
  const getStatusConfig = (status: EquipmentStatus) => {
    switch (status) {
      case 'Active': 
        return { 
          color: 'bg-emerald-50 text-emerald-700 border-emerald-200', 
          icon: CheckCircle,
          dot: 'bg-emerald-500'
        }
      case 'In Maintenance': 
        return { 
          color: 'bg-amber-50 text-amber-700 border-amber-200', 
          icon: Settings,
          dot: 'bg-amber-500'
        }
      case 'Out of Service': 
        return { 
          color: 'bg-red-50 text-red-700 border-red-200', 
          icon: AlertTriangle,
          dot: 'bg-red-500'
        }
      default:
        return { 
          color: 'bg-gray-50 text-gray-700 border-gray-200', 
          icon: Wrench,
          dot: 'bg-gray-500'
        }
    }
  }

  const getCriticalityConfig = (criticality: Criticality) => {
    switch (criticality) {
      case 'High': return { color: 'bg-red-500', text: 'text-white' }
      case 'Medium': return { color: 'bg-amber-500', text: 'text-white' }
      case 'Low': return { color: 'bg-emerald-500', text: 'text-white' }
      default: return { color: 'bg-gray-500', text: 'text-white' }
    }
  }

  const statusConfig = getStatusConfig(equipment.status)
  const criticalityConfig = getCriticalityConfig(equipment.criticality)
  const StatusIcon = statusConfig.icon

  return (
    <Card className="group relative overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      {/* Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-white/50 to-indigo-50/50" />
      
      {/* Content */}
      <CardContent className="relative p-6 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 text-lg truncate group-hover:text-blue-600 transition-colors">
              {equipment.name}
            </h3>
            <p className="text-sm text-gray-500 font-mono">{equipment.equipmentId}</p>
          </div>
          <Badge className={`${criticalityConfig.color} ${criticalityConfig.text} border-0 shadow-sm`}>
            {equipment.criticality}
          </Badge>
        </div>

        {/* Equipment Visual */}
        <div className="relative aspect-[4/3] bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5" />
          <Wrench className="h-12 w-12 text-gray-400 group-hover:text-blue-500 transition-colors" />
          
          {/* Status Indicator */}
          <div className="absolute top-3 right-3 flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${statusConfig.dot} animate-pulse`} />
          </div>
        </div>

        {/* Info Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 flex items-center gap-2">
              <StatusIcon className="h-4 w-4" />
              Status
            </span>
            <Badge className={`${statusConfig.color} border text-xs font-medium`}>
              {equipment.status}
            </Badge>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Location
            </span>
            <span className="text-sm font-medium text-gray-900 truncate max-w-[120px]" title={equipment.location}>
              {equipment.location}
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Next PM
            </span>
            <span className="text-sm font-medium text-gray-900 flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {equipment.nextPMDue}
            </span>
          </div>
        </div>

        {/* Action Button */}
        <Button 
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200" 
          onClick={() => onViewDetails(equipment)}
        >
          View Details
        </Button>
      </CardContent>
    </Card>
  )
}