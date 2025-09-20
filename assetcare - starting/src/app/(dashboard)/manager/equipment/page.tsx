'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { equipmentAPI } from '@/lib/api'
import { useToast } from '@/hooks/useToast'
import { useEquipment } from '@/hooks/useEquipment'
import { useEquipmentStats } from '@/hooks/useEquipmentStats'
import { useAuth } from '@/context/FirebaseAuthContext'
import { useConfirmDialog } from '@/hooks/useConfirmDialog'
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog'
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, query, where } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { 
  Plus, 
  Search, 
  FileText, 
  Wrench,
  User,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  XCircle,
  Edit,
  Trash2,
  Settings,
  MapPin,
  Building,
  Zap
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import AddEquipmentModal from '@/components/equipment/AddEquipmentModal'
import EditEquipmentModal from '@/components/equipment/EditEquipmentModal'
import AssignWorkerModal from '@/components/equipment/AssignWorkerModal'
import ViewDetailsModal from '@/components/equipment/ViewDetailsModal'

const categories = ['All', 'mechanical', 'electrical', 'hvac', 'plumbing', 'safety', 'other']
const statuses = ['All', 'Active', 'In Maintenance', 'Out of Service']

interface Equipment {
  id: string
  name: string
  category: string
  status: string
  condition?: string
  assignedTo?: string | null
  assignedWorkerId?: string | null
  nextMaintenance?: string
  nextPMDue?: string
  location: string
  notes?: string
  equipmentId?: string
  model?: string
  _id?: string
}

export default function EquipmentManagement() {
  const { userProfile } = useAuth()
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null)
  const { success, error } = useToast()
  const { stats, loading: statsLoading } = useEquipmentStats()
  const { refresh, assignWorker, unassignWorker } = useEquipment()
  const { isOpen, config, isLoading, showConfirmDialog, closeDialog, handleConfirm } = useConfirmDialog()
  
  useEffect(() => {
    loadEquipment()
  }, [userProfile?.companyId])
  
  useEffect(() => {
    console.log('showAssignModal changed:', showAssignModal)
    console.log('selectedEquipment:', selectedEquipment)
  }, [showAssignModal, selectedEquipment])
  
  useEffect(() => {
    console.log('showDetailsModal changed:', showDetailsModal)
  }, [showDetailsModal])
  
  const loadEquipment = async () => {
    if (!userProfile?.companyId) {
      setLoading(false)
      return
    }
    
    try {
      const data = await equipmentAPI.getEquipment(userProfile.companyId)
      // Ensure all equipment items have required properties
      const normalizedData = data.map((item: any) => ({
        id: item.id,
        name: item.name || 'Unknown',
        category: item.category || 'other',
        status: item.status || 'Active',
        location: item.location || 'Unknown',
        condition: item.condition,
        assignedTo: item.assignedTo,
        assignedWorkerId: item.assignedWorkerId,
        nextMaintenance: item.nextMaintenance,
        nextPMDue: item.nextPMDue,
        notes: item.notes,
        equipmentId: item.equipmentId,
        model: item.model,
        _id: item._id,
        vendorName: item.vendorName
      }))
      setEquipment(normalizedData)
    } catch (err) {
      console.error('Failed to load equipment:', err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      'Active': 'bg-emerald-100 text-emerald-700',
      'In Maintenance': 'bg-orange-100 text-orange-700',
      'Out of Service': 'bg-red-100 text-red-700',
      'available': 'bg-emerald-100 text-emerald-700',
      'in-use': 'bg-blue-100 text-blue-700',
      'maintenance': 'bg-orange-100 text-orange-700',
      'retired': 'bg-gray-100 text-gray-700'
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-700'
  }

  const getConditionBadge = (condition: string) => {
    const styles = {
      'new': 'bg-green-100 text-green-700',
      'good': 'bg-emerald-100 text-emerald-700',
      'needs-repair': 'bg-yellow-100 text-yellow-700',
      'damaged': 'bg-red-100 text-red-700'
    }
    return styles[condition as keyof typeof styles] || 'bg-gray-100 text-gray-700'
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Active':
      case 'available': return <CheckCircle className="h-4 w-4" />
      case 'in-use': return <User className="h-4 w-4" />
      case 'In Maintenance':
      case 'maintenance': return <Wrench className="h-4 w-4" />
      case 'Out of Service':
      case 'retired': return <XCircle className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  const handleAddEquipment = async (equipmentData: any) => {
    try {
      const response = await equipmentAPI.createEquipment(equipmentData)
      if (response.success) {
        await loadEquipment()
        success('Equipment added successfully!')
      }
    } catch (err) {
      console.error('Failed to add equipment:', err)
      error('Failed to add equipment. Please try again.')
      throw err
    }
  }

  const handleUpdateEquipment = async (id: string, equipmentData: any) => {
    try {
      const response = await equipmentAPI.updateEquipment(id, equipmentData)
      if (response.success) {
        await loadEquipment()
        success('Equipment updated successfully!')
      }
    } catch (err) {
      console.error('Failed to update equipment:', err)
      error('Failed to update equipment. Please try again.')
      throw err
    }
  }

  const handleDeleteEquipment = async (id: string, equipmentName: string) => {
    showConfirmDialog({
      title: 'Delete Equipment',
      message: `Are you sure you want to delete "${equipmentName}"? This action cannot be undone and will remove all associated data.`,
      confirmText: 'Delete Equipment',
      cancelText: 'Cancel',
      type: 'danger',
      onConfirm: async () => {
        try {
          const response = await equipmentAPI.deleteEquipment(id)
          if (response.success) {
            await refresh()
            success('Equipment deleted successfully!')
          }
        } catch (err) {
          console.error('Failed to delete equipment:', err)
          error('Failed to delete equipment. Please try again.')
          throw err
        }
      }
    })
  }

  const handleAssignWorker = async (workerId: string, workerName: string) => {
    if (selectedEquipment) {
      try {
        const response = await equipmentAPI.assignWorker(selectedEquipment.id, workerId)
        if (response.success) {
          success(`Worker assigned to ${selectedEquipment.name} successfully!`)
          await loadEquipment()
          setShowAssignModal(false)
          setSelectedEquipment(null)
        } else {
          error('Failed to assign worker')
        }
      } catch (err) {
        error('Failed to assign worker')
      }
    }
  }

  const handleGenerateReport = () => {
    const reportData = {
      totalEquipment: equipment.length,
      available: equipment.filter(e => e.status === 'available').length,
      inUse: equipment.filter(e => e.status === 'in-use').length,
      maintenance: equipment.filter(e => e.status === 'maintenance').length,
      needsAttention: equipment.filter(e => e.condition === 'needs-repair' || e.condition === 'damaged').length
    }
    
    const csvContent = [
      'Equipment Report',
      `Generated on: ${new Date().toLocaleDateString()}`,
      '',
      'Summary:',
      `Total Equipment: ${reportData.totalEquipment}`,
      `Available: ${reportData.available}`,
      `In Use: ${reportData.inUse}`,
      `Under Maintenance: ${reportData.maintenance}`,
      `Needs Attention: ${reportData.needsAttention}`,
      '',
      'Equipment Details:',
      'ID,Name,Category,Status,Condition,Assigned To,Location',
      ...equipment.map(item => 
        `${item.id},${item.name},${item.category},${item.status},${item.condition},${item.assignedTo || 'N/A'},${item.location}`
      )
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `equipment-report-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const filteredEquipment = useMemo(() => {
    return equipment.filter(item => {
      if (!item) return false
      const matchesSearch = (item.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (item.equipmentId || item.id || '').toLowerCase().includes(searchTerm.toLowerCase())
      const matchesCategory = selectedCategory === 'All' || (item.category || '').toLowerCase() === selectedCategory.toLowerCase()
      const matchesStatus = selectedStatus === 'All' || (item.status || '').toLowerCase() === selectedStatus.toLowerCase()
      return matchesSearch && matchesCategory && matchesStatus
    })
  }, [equipment, searchTerm, selectedCategory, selectedStatus])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6"
        >
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
              Equipment Management
            </h1>
            <p className="text-gray-600 text-lg">Manage and track all equipment across your facilities</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button 
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 px-6 py-3"
              onClick={() => setShowAddModal(true)}
            >
              <Plus className="mr-2 h-5 w-5" />
              Add Equipment
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col lg:flex-row gap-6 p-8 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border-0"
        >
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Search equipment by name or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(category => (
                  <SelectItem key={category} value={category}>
                    {category === 'All' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {statuses.map(status => (
                  <SelectItem key={status} value={status}>
                    {status === 'All' ? 'All Status' : status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid gap-8 md:grid-cols-2 lg:grid-cols-3"
        >
          {filteredEquipment.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <Wrench className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No equipment found</h3>
              <p className="text-gray-600 mb-4">Get started by adding your first equipment.</p>
              <Button 
                onClick={() => setShowAddModal(true)}
                className="bg-gradient-to-r from-indigo-600 to-emerald-500 hover:from-indigo-700 hover:to-emerald-600"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Equipment
              </Button>
            </div>
          ) : (
            filteredEquipment.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(0.3 + index * 0.05, 1) }}
              >
                <Card className="group relative overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 h-full">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-white/20 to-indigo-50/30 pointer-events-none" />
                  <CardHeader className="relative pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                          {item.name}
                        </CardTitle>
                        <p className="text-sm text-gray-500 font-mono bg-gray-50 px-2 py-1 rounded">{item.equipmentId || item.id}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={() => {
                            setSelectedEquipment(item)
                            setShowEditModal(true)
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-red-600"
                          onClick={() => handleDeleteEquipment(item._id || item.id, item.name)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(item.status || 'unknown')}`}>
                        {getStatusIcon(item.status || 'unknown')}
                        {(item.status || 'unknown').replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getConditionBadge(item.condition || 'unknown')}`}>
                        {item.condition?.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Unknown'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">Assigned to:</span>
                        <span className={`font-medium ${item.assignedWorkerId ? 'text-blue-600' : 'text-gray-500'}`}>
                          {item.assignedWorkerId ? 'Worker Assigned' : 'Available'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">Next PM Due:</span>
                        <span className="font-medium">
                          {item.nextPMDue ? new Date(item.nextPMDue).toLocaleDateString() : 'N/A'}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-gray-100 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Category:</span>
                        <span className="font-medium">{item.category}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Equipment ID:</span>
                        <span className="font-mono text-xs">{item.equipmentId || item.id}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Location:</span>
                        <span className="text-xs">{item.location}</span>
                      </div>
                    </div>

                    {item.model && (
                      <div className="pt-2 border-t border-gray-100">
                        <p className="text-xs text-gray-600 italic">Model: {item.model}</p>
                      </div>
                    )}

                    <div className="flex gap-2 pt-3">
                      {!item.assignedWorkerId && (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="flex-1 text-xs hover:bg-blue-50 hover:border-blue-300"
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            // Assign worker action
                            setSelectedEquipment(item)
                            setShowAssignModal(true)
                          }}
                        >
                          Assign Worker
                        </Button>
                      )}
                      {item.assignedWorkerId && (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="flex-1 text-xs hover:bg-orange-50 hover:border-orange-300"
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            // Reassign worker action
                            setSelectedEquipment(item)
                            setShowAssignModal(true)
                          }}
                        >
                          Reassign
                        </Button>
                      )}
                      {item.assignedWorkerId && (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="flex-1 text-xs hover:bg-red-50 hover:border-red-300 text-red-600"
                          onClick={async (e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            showConfirmDialog({
                              title: 'Unassign Worker',
                              message: `Are you sure you want to unassign the worker from "${item.name}"? The equipment will become available for reassignment.`,
                              confirmText: 'Unassign Worker',
                              cancelText: 'Cancel',
                              type: 'warning',
                              onConfirm: async () => {
                                try {
                                  const response = await equipmentAPI.updateEquipment(item.id, { assignedWorkerId: null, status: 'Active' })
                                  if (response.success) {
                                    success('Worker unassigned successfully!')
                                    await loadEquipment()
                                  } else {
                                    error('Failed to unassign worker')
                                    throw new Error('Failed to unassign worker')
                                  }
                                } catch (err) {
                                  error('Failed to unassign worker')
                                  throw err
                                }
                              }
                            })
                          }}
                        >
                          Unassign
                        </Button>
                      )}
                      <Button 
                        size="sm" 
                        className="flex-1 text-xs bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-300"
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          // View details action
                          setSelectedEquipment(item)
                          setShowDetailsModal(true)
                        }}
                      >
                        <Settings className="h-3 w-3 mr-1" />
                        Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-emerald-700">
                    {statsLoading ? '...' : stats.available}
                  </p>
                  <p className="text-sm font-medium text-emerald-600">Available</p>
                  <p className="text-xs text-emerald-500 mt-1">Ready for assignment</p>
                </div>
                <div className="p-3 bg-emerald-200 rounded-xl">
                  <CheckCircle className="h-8 w-8 text-emerald-700" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-blue-700">
                    {statsLoading ? '...' : stats.assigned}
                  </p>
                  <p className="text-sm font-medium text-blue-600">Assigned</p>
                  <p className="text-xs text-blue-500 mt-1">Currently in use</p>
                </div>
                <div className="p-3 bg-blue-200 rounded-xl">
                  <User className="h-8 w-8 text-blue-700" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-orange-700">
                    {statsLoading ? '...' : stats.maintenance}
                  </p>
                  <p className="text-sm font-medium text-orange-600">Maintenance</p>
                  <p className="text-xs text-orange-500 mt-1">Under service</p>
                </div>
                <div className="p-3 bg-orange-200 rounded-xl">
                  <Wrench className="h-8 w-8 text-orange-700" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-red-700">
                    {statsLoading ? '...' : stats.outOfService}
                  </p>
                  <p className="text-sm font-medium text-red-600">Out of Service</p>
                  <p className="text-xs text-red-500 mt-1">Needs attention</p>
                </div>
                <div className="p-3 bg-red-200 rounded-xl">
                  <AlertTriangle className="h-8 w-8 text-red-700" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <AddEquipmentModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddEquipment}
        />
        
        <EditEquipmentModal
          isOpen={showEditModal}
          onClose={() => {
            setShowEditModal(false)
            setSelectedEquipment(null)
          }}
          onUpdate={async (equipmentData) => {
            if (selectedEquipment) {
              await handleUpdateEquipment(selectedEquipment._id || selectedEquipment.id, equipmentData)
            }
          }}
          equipment={selectedEquipment}
        />
        
        <AssignWorkerModal
          isOpen={showAssignModal}
          onClose={() => {
            // Closing assign modal
            setShowAssignModal(false)
            setSelectedEquipment(null)
          }}
          onAssign={handleAssignWorker}
          equipment={selectedEquipment}
        />
        
        <ViewDetailsModal
          isOpen={showDetailsModal}
          onClose={() => {
            // Closing details modal
            setShowDetailsModal(false)
            setSelectedEquipment(null)
          }}
          equipment={selectedEquipment}
        />
        
        <ConfirmationDialog
          isOpen={isOpen}
          onClose={closeDialog}
          onConfirm={handleConfirm}
          title={config?.title || ''}
          message={config?.message || ''}
          confirmText={config?.confirmText}
          cancelText={config?.cancelText}
          type={config?.type}
          isLoading={isLoading}
        />
    </div>
  )
}