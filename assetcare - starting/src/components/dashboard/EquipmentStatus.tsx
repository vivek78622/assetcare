'use client'

import { motion } from 'framer-motion'
import { Wrench, AlertCircle, CheckCircle, Clock, MoreHorizontal } from 'lucide-react'

// Equipment data will be loaded from API

const getStatusColor = (status: string) => {
  switch (status) {
    case 'active': return 'bg-emerald-100 text-emerald-700'
    case 'maintenance': return 'bg-blue-100 text-blue-700'
    case 'warning': return 'bg-red-100 text-red-700'
    default: return 'bg-gray-100 text-gray-700'
  }
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'active': return <CheckCircle className="h-4 w-4" />
    case 'maintenance': return <Clock className="h-4 w-4" />
    case 'warning': return <AlertCircle className="h-4 w-4" />
    default: return <Wrench className="h-4 w-4" />
  }
}

const getHealthColor = (health: number) => {
  if (health >= 90) return 'bg-emerald-500'
  if (health >= 75) return 'bg-amber-500'
  return 'bg-red-500'
}

export default function EquipmentStatus() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="p-6 pb-4 border-b border-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-50 rounded-lg">
              <Wrench className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Equipment Status</h3>
              <p className="text-sm text-gray-500">Real-time equipment monitoring</p>
            </div>
          </div>
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <MoreHorizontal className="h-4 w-4 text-gray-500" />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {/* Equipment data will be loaded from API */}
        {[].map((equipment, index) => (
          <motion.div
            key={equipment.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-4 flex-1">
              <div className={`p-2 rounded-lg ${getStatusColor(equipment.status)}`}>
                {getStatusIcon(equipment.status)}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{equipment.name}</h4>
                  <span className="text-xs text-gray-500">{equipment.id}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-600">Health:</span>
                    <div className="flex items-center gap-1">
                      <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${getHealthColor(equipment.health)} transition-all duration-500`}
                          style={{ width: `${equipment.health}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-700">{equipment.health}%</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-gray-600">Next PM:</span>
                    <span className={`text-xs font-medium ${
                      equipment.nextPM === 'Overdue' ? 'text-red-600' :
                      equipment.nextPM === 'In progress' ? 'text-blue-600' :
                      'text-gray-700'
                    }`}>
                      {equipment.nextPM}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        <div className="text-center py-8 text-slate-500">
          <p>Equipment data will be loaded from API</p>
        </div>
      </div>

      <div className="p-6 pt-0">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors"
        >
          View All Equipment
        </motion.button>
      </div>
    </div>
  )
}