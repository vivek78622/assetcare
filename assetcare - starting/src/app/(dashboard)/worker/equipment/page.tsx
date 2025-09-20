'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Wrench, Calendar, MapPin, User, CheckCircle, Clock, AlertTriangle, Eye, FileText } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/FirebaseAuthContext'
import { equipmentAPI } from '@/lib/api'
import { ReportIssueModal } from '@/components/worker/ReportIssueModal'
import { EquipmentReportService } from '@/lib/services/equipmentReportService'
import { toast } from '@/lib/utils'

export default function WorkerEquipmentPage() {
  const { userProfile } = useAuth()
  const [equipment, setEquipment] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedEquipment, setSelectedEquipment] = useState<any>(null)
  const [showReportModal, setShowReportModal] = useState(false)
  const [viewDetailsId, setViewDetailsId] = useState<string | null>(null)

  useEffect(() => {
    if (userProfile?.uid) {
      loadAssignedEquipment()
    }
  }, [userProfile?.uid])

  const loadAssignedEquipment = async () => {
    if (!userProfile?.companyId) {
      setLoading(false)
      return
    }
    
    try {
      setLoading(true)
      const data = await equipmentAPI.getEquipment(userProfile.companyId)
      // Filter equipment assigned to this worker
      const assignedEquipment = data.filter(eq => eq.assignedWorkerId === userProfile.uid)
      setEquipment(assignedEquipment)
    } catch (error) {
      console.error('Failed to load equipment:', error)
      toast.error('Failed to load equipment')
    } finally {
      setLoading(false)
    }
  }

  const handleReportIssue = (equipment: any) => {
    setSelectedEquipment(equipment)
    setShowReportModal(true)
  }

  const handleSubmitReport = async (reportData: any) => {
    if (!userProfile?.uid || !userProfile?.companyId) return

    const result = await EquipmentReportService.createReport({
      ...reportData,
      companyId: userProfile.companyId,
      reportedBy: userProfile.uid,
      reportedByName: `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim() || 'Worker'
    })

    if (!result.success) {
      throw new Error(result.error)
    }
  }

  const getStatusColor = (status: string) => {
    const colors = {
      'Active': 'bg-emerald-100 text-emerald-700 border-emerald-200',
      'In Maintenance': 'bg-orange-100 text-orange-700 border-orange-200',
      'Out of Service': 'bg-red-100 text-red-700 border-red-200'
    }
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-700 border-gray-200'
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Active': return <CheckCircle className="h-4 w-4" />
      case 'In Maintenance': return <Clock className="h-4 w-4" />
      case 'Out of Service': return <AlertTriangle className="h-4 w-4" />
      default: return <Wrench className="h-4 w-4" />
    }
  }

  const filteredEquipment = equipment.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (item.equipmentId && item.equipmentId.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter
    return matchesSearch && matchesStatus
  })

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-blue-600">Equipment</h1>
          <p className="text-gray-600 mt-1">View all company equipment and assignments</p>
        </div>
      </div>

      {/* Search and Filters */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search equipment by name, ID, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="In Maintenance">In Maintenance</SelectItem>
                <SelectItem value="Out of Service">Out of Service</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Equipment Grid */}
      {filteredEquipment.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-12 text-center">
            <Wrench className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Equipment Found</h3>
            <p className="text-gray-500">No equipment matches your search criteria.</p>
          </CardContent>
        </Card>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredEquipment.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300 h-full">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-gray-900 mb-1">{item.name}</h3>
                      <p className="text-sm text-gray-500 capitalize">{item.category}</p>
                    </div>
                    <Badge className={`${getStatusColor(item.status)} border`}>
                      {getStatusIcon(item.status)}
                      <span className="ml-1">{item.status}</span>
                    </Badge>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <User className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">Assigned to:</span>
                      <span className={`font-medium ${item.assignedWorkerId === userProfile?.uid ? 'text-green-600' : item.assignedWorkerId ? 'text-blue-600' : 'text-gray-500'}`}>
                        {item.assignedWorkerId === userProfile?.uid ? 'You' : item.assignedWorkerId ? 'Other Worker' : 'Available'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">Location:</span>
                      <span className="font-medium">{item.location}</span>
                    </div>
                    
                    {item.equipmentId && (
                      <div className="flex items-center gap-2 text-sm">
                        <Wrench className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">ID:</span>
                        <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                          {item.equipmentId}
                        </span>
                      </div>
                    )}

                    {item.nextPMDue && (
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">Next PM:</span>
                        <span className="font-medium">
                          {new Date(item.nextPMDue).toLocaleDateString()}
                        </span>
                      </div>
                    )}

                    {item.model && (
                      <div className="pt-2 border-t border-gray-100">
                        <p className="text-xs text-gray-600">Model: {item.model}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => setViewDetailsId(viewDetailsId === item.id ? null : item.id)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      {viewDetailsId === item.id ? 'Hide' : 'Details'}
                    </Button>
                    <Button 
                      size="sm" 
                      className="flex-1 bg-red-600 hover:bg-red-700"
                      onClick={() => handleReportIssue(item)}
                    >
                      <AlertTriangle className="h-4 w-4 mr-1" />
                      Report Issue
                    </Button>
                  </div>

                  {/* Expanded Details */}
                  {viewDetailsId === item.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 pt-4 border-t border-gray-200"
                    >
                      <div className="space-y-2 text-sm">
                        {item.serialNumber && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">Serial Number:</span>
                            <span className="font-medium">{item.serialNumber}</span>
                          </div>
                        )}
                        {item.pmFrequency && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">PM Frequency:</span>
                            <span className="font-medium capitalize">{item.pmFrequency}</span>
                          </div>
                        )}
                        {item.vendorName && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">Vendor:</span>
                            <span className="font-medium">{item.vendorName}</span>
                          </div>
                        )}
                        {item.condition && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">Condition:</span>
                            <span className="font-medium">{item.condition}</span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Summary Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-emerald-700">
                  {equipment.filter(e => e.status === 'Active').length}
                </p>
                <p className="text-sm font-medium text-emerald-600">Active</p>
              </div>
              <CheckCircle className="h-8 w-8 text-emerald-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-orange-700">
                  {equipment.filter(e => e.status === 'In Maintenance').length}
                </p>
                <p className="text-sm font-medium text-orange-600">Maintenance</p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-red-700">
                  {equipment.filter(e => e.status === 'Out of Service').length}
                </p>
                <p className="text-sm font-medium text-red-600">Out of Service</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-blue-700">
                  {equipment.filter(e => e.assignedWorkerId === userProfile?.uid).length}
                </p>
                <p className="text-sm font-medium text-blue-600">Assigned to Me</p>
              </div>
              <User className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Report Issue Modal */}
      <ReportIssueModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        equipment={selectedEquipment}
        onSubmit={handleSubmitReport}
      />
    </div>
  )
}