'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Plus, 
  Search, 
  Edit,
  Trash2,
  Eye,
  Phone,
  Mail,
  Building2,
  FileText,
  X,
  Upload,
  Download,
  Clock,
  CheckCircle,
  BarChart3,
  Users,
  Wrench,
  AlertTriangle
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { vendorsAPI } from '@/lib/api'
import { useAuth } from '@/context/FirebaseAuthContext'
import { toast } from '@/lib/utils'
import { Vendor, VendorAnalytics } from '@/types/vendor'
import { VendorEquipmentList } from '@/components/vendor/VendorEquipmentList'
import { useConfirmDialog } from '@/hooks/useConfirmDialog'
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog'

const serviceTypes = ['All', 'Electrical', 'HVAC', 'Mechanical', 'Plumbing', 'Spare Parts', 'General']
const statuses = ['All', 'active', 'inactive', 'blacklisted']

export default function VendorManagement() {
  const { userProfile } = useAuth()
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [analytics, setAnalytics] = useState<VendorAnalytics>({ totalVendors: 0, activeVendors: 0, inactiveVendors: 0, mostUsedVendor: 'N/A' })
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedServiceType, setSelectedServiceType] = useState('All')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showDetailDrawer, setShowDetailDrawer] = useState(false)
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null)
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const { isOpen, config, isLoading, showConfirmDialog, closeDialog, handleConfirm } = useConfirmDialog()

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    serviceType: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    status: 'active' as 'active' | 'inactive' | 'blacklisted',
    notes: ''
  })

  // Load vendors on component mount
  useEffect(() => {
    if (userProfile?.companyId) {
      loadVendors()
      loadAnalytics()
    }
  }, [userProfile?.companyId])

  const loadVendors = async () => {
    if (!userProfile?.companyId) return
    
    try {
      setLoading(true)
      const filters = {
        ...(selectedServiceType !== 'All' && { serviceType: selectedServiceType }),
        ...(selectedStatus !== 'All' && { status: selectedStatus }),
        ...(searchTerm && { searchTerm })
      }
      
      const vendors = await vendorsAPI.getVendors(userProfile.companyId, filters)
      setVendors(vendors)
    } catch (error) {
      toast.error('Failed to load vendors')
    } finally {
      setLoading(false)
    }
  }

  const loadAnalytics = async () => {
    if (!userProfile?.companyId) return
    
    try {
      const result = await vendorsAPI.getVendorAnalytics(userProfile.companyId)
      if (result.success && result.analytics) {
        setAnalytics(result.analytics)
      }
    } catch (error) {
      console.error('Failed to load analytics:', error)
    }
  }

  // Reload vendors when filters change
  useEffect(() => {
    if (userProfile?.companyId) {
      loadVendors()
    }
  }, [searchTerm, selectedServiceType, selectedStatus])

  const getStatusBadge = (status: string) => {
    const styles = {
      'active': 'bg-emerald-100 text-emerald-700',
      'inactive': 'bg-gray-100 text-gray-700',
      'blacklisted': 'bg-red-100 text-red-700'
    }
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-700'
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4" />
      case 'inactive': return <Clock className="h-4 w-4" />
      case 'blacklisted': return <AlertTriangle className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  const filteredVendors = vendors // Filtering is now done server-side

  const resetForm = () => {
    setFormData({
      name: '',
      serviceType: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      status: 'active',
      notes: ''
    })
    setEditingVendor(null)
  }

  const handleSubmit = async () => {
    if (!userProfile?.companyId || !formData.name || !formData.serviceType) {
      toast.error('Please fill in required fields')
      return
    }

    try {
      setSubmitting(true)
      
      if (editingVendor) {
        const result = await vendorsAPI.updateVendor(editingVendor.id, formData)
        if (result.success) {
          toast.success('Vendor updated successfully')
          loadVendors()
          loadAnalytics()
          setShowAddModal(false)
          resetForm()
        } else {
          toast.error(result.error || 'Failed to update vendor')
        }
      } else {
        const result = await vendorsAPI.createVendor(userProfile.companyId, formData)
        if (result.success) {
          toast.success('Vendor added successfully')
          loadVendors()
          loadAnalytics()
          setShowAddModal(false)
          resetForm()
        } else {
          toast.error(result.error || 'Failed to add vendor')
        }
      }
    } catch (error) {
      toast.error('An error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (vendorId: string, vendorName: string) => {
    showConfirmDialog({
      title: 'Delete Vendor',
      message: `Are you sure you want to delete "${vendorName}"? This will remove all vendor data and cannot be undone.`,
      confirmText: 'Delete Vendor',
      cancelText: 'Cancel',
      type: 'danger',
      onConfirm: async () => {
        try {
          const result = await vendorsAPI.deleteVendor(vendorId)
          if (result.success) {
            toast.success('Vendor deleted successfully')
            loadVendors()
            loadAnalytics()
          } else {
            toast.error(result.error || 'Failed to delete vendor')
            throw new Error(result.error || 'Failed to delete vendor')
          }
        } catch (error) {
          toast.error('Failed to delete vendor')
          throw error
        }
      }
    })
  }

  const handleEdit = (vendor: Vendor) => {
    setEditingVendor(vendor)
    setFormData({
      name: vendor.name,
      serviceType: vendor.serviceType,
      contactPerson: vendor.contactPerson,
      phone: vendor.phone,
      email: vendor.email,
      address: vendor.address,
      status: vendor.status,
      notes: vendor.notes
    })
    setShowAddModal(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Vendor Management</h1>
          <p className="text-gray-600">Manage vendor relationships and service providers</p>
        </div>
        <div className="flex gap-3">

          <Button 
            onClick={() => setShowAddModal(true)}
            className="bg-gradient-to-r from-indigo-600 to-emerald-500 hover:from-indigo-700 hover:to-emerald-600"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Vendor
          </Button>
        </div>
      </motion.div>

      {/* Analytics Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid gap-4 md:grid-cols-4"
      >
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Building2 className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{analytics.totalVendors}</p>
                <p className="text-sm text-gray-600">Total Vendors</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <CheckCircle className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{analytics.activeVendors}</p>
                <p className="text-sm text-gray-600">Active Vendors</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <Clock className="h-5 w-5 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{analytics.inactiveVendors}</p>
                <p className="text-sm text-gray-600">Inactive Vendors</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <BarChart3 className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900">{analytics.mostUsedVendor.split(' ')[0] || 'N/A'}</p>
                <p className="text-sm text-gray-600">Most Used</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Search and Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col lg:flex-row gap-4 p-6 bg-white rounded-xl shadow-sm border"
      >
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search by Vendor Name, Service Type, or Contact Person..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <div className="flex gap-3" suppressHydrationWarning>
          <Select value={selectedServiceType} onValueChange={setSelectedServiceType}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Service Type" />
            </SelectTrigger>
            <SelectContent>
              {serviceTypes.map(type => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {statuses.map(status => (
                <SelectItem key={status} value={status}>
                  {status === 'All' ? 'All Status' : status.charAt(0).toUpperCase() + status.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </motion.div>

      {/* Vendor Table/Cards */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {/* Desktop Table */}
        <div className="hidden lg:block bg-white rounded-xl shadow-sm border overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left p-4 font-semibold text-gray-900">Vendor Name</th>
                <th className="text-left p-4 font-semibold text-gray-900">Service Type</th>
                <th className="text-left p-4 font-semibold text-gray-900">Contact</th>
                <th className="text-left p-4 font-semibold text-gray-900">Status</th>
                <th className="text-left p-4 font-semibold text-gray-900">Equipment</th>
                <th className="text-left p-4 font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
                    <p className="text-gray-500">Loading vendors...</p>
                  </td>
                </tr>
              ) : filteredVendors.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center">
                    <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No vendors found</p>
                    <p className="text-sm text-gray-400">Add your first vendor to get started</p>
                  </td>
                </tr>
              ) : (
                filteredVendors.map((vendor, index) => (
                <motion.tr
                  key={vendor.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.05 }}
                  className="border-b hover:bg-gray-50 transition-colors"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-emerald-500 rounded-lg flex items-center justify-center text-white font-semibold text-sm">
                        {vendor.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{vendor.name}</p>
                        <p className="text-sm text-gray-500">{vendor.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                      {vendor.serviceType}
                    </span>
                  </td>
                  <td className="p-4">
                    <div>
                      <p className="font-medium text-gray-900">{vendor.contactPerson}</p>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Phone className="h-3 w-3" />
                        {vendor.phone}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Mail className="h-3 w-3" />
                        {vendor.email}
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(vendor.status)}`}>
                      {getStatusIcon(vendor.status)}
                      {vendor.status.charAt(0).toUpperCase() + vendor.status.slice(1)}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <Wrench className="h-4 w-4 text-gray-400" />
                      <span className="font-medium">{vendor.linkedEquipment}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8"
                        onClick={() => {
                          setSelectedVendor(vendor)
                          setShowDetailDrawer(true)
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8"
                        onClick={() => handleEdit(vendor)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-red-600"
                        onClick={() => handleDelete(vendor.id, vendor.name)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </motion.tr>
              ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="lg:hidden grid gap-4">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Loading vendors...</p>
            </div>
          ) : filteredVendors.length === 0 ? (
            <div className="text-center py-8">
              <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No vendors found</p>
              <p className="text-sm text-gray-400">Add your first vendor to get started</p>
            </div>
          ) : (
            filteredVendors.map((vendor, index) => (
            <motion.div
              key={vendor.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + index * 0.1 }}
            >
              <Card className="border-0 shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-emerald-500 rounded-lg flex items-center justify-center text-white font-semibold">
                        {vendor.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{vendor.name}</p>
                        <p className="text-sm text-gray-500">{vendor.serviceType}</p>
                      </div>
                    </div>
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(vendor.status)}`}>
                      {getStatusIcon(vendor.status)}
                      {vendor.status}
                    </span>
                  </div>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-gray-400" />
                      <span>{vendor.contactPerson}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span>{vendor.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Wrench className="h-4 w-4 text-gray-400" />
                      <span>{vendor.linkedEquipment} Equipment</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => {
                        setSelectedVendor(vendor)
                        setShowDetailDrawer(true)
                      }}
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => handleEdit(vendor)}
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
          )}
        </div>
      </motion.div>

      {/* Add/Edit Vendor Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingVendor ? 'Edit Vendor' : 'Add New Vendor'}
                </h2>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => {
                    setShowAddModal(false)
                    resetForm()
                  }}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Basic Info */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Vendor Name *
                    </label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter vendor name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Service Type *
                    </label>
                    <Select value={formData.serviceType} onValueChange={(value) => setFormData(prev => ({ ...prev, serviceType: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select service type" />
                      </SelectTrigger>
                      <SelectContent>
                        {serviceTypes.slice(1).map(type => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contact Person
                    </label>
                    <Input
                      value={formData.contactPerson}
                      onChange={(e) => setFormData(prev => ({ ...prev, contactPerson: e.target.value }))}
                      placeholder="Enter contact person name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <Input
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+1-555-0123"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="contact@vendor.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Status
                    </label>
                    <Select value={formData.status} onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="blacklisted">Blacklisted</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Address
                  </label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="Enter complete address"
                    className="w-full p-3 border border-gray-300 rounded-lg resize-none h-20"
                  />
                </div>
              </div>

              {/* Attachments */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Attachments</h3>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">
                    Upload contracts and documents
                  </p>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes/Remarks
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Additional notes about the vendor"
                  className="w-full p-3 border border-gray-300 rounded-lg resize-none h-20"
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button 
                variant="outline"
                onClick={() => {
                  setShowAddModal(false)
                  resetForm()
                }}
              >
                Cancel
              </Button>
              <Button 
                className="bg-gradient-to-r from-indigo-600 to-emerald-500 hover:from-indigo-700 hover:to-emerald-600"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? 'Saving...' : (editingVendor ? 'Update Vendor' : 'Add Vendor')}
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Vendor Detail Drawer */}
      {showDetailDrawer && selectedVendor && (
        <div className="fixed inset-0 bg-black/50 z-50 flex justify-end">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            className="bg-white w-full max-w-lg h-full overflow-y-auto shadow-2xl"
          >
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Vendor Details</h2>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => setShowDetailDrawer(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Vendor Profile */}
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-emerald-500 rounded-xl flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4">
                  {selectedVendor.name.charAt(0)}
                </div>
                <h3 className="text-xl font-bold text-gray-900">{selectedVendor.name}</h3>
                <p className="text-gray-600">{selectedVendor.serviceType}</p>
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium mt-2 ${getStatusBadge(selectedVendor.status)}`}>
                  {getStatusIcon(selectedVendor.status)}
                  {selectedVendor.status.charAt(0).toUpperCase() + selectedVendor.status.slice(1)}
                </span>
              </div>

              {/* Contact Info */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Contact Information</h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Users className="h-4 w-4 text-gray-400" />
                    <span className="text-sm">{selectedVendor.contactPerson}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <span className="text-sm">{selectedVendor.phone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <span className="text-sm">{selectedVendor.email}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Building2 className="h-4 w-4 text-gray-400 mt-0.5" />
                    <span className="text-sm">{selectedVendor.address}</span>
                  </div>
                </div>
              </div>

              {/* Performance Overview */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Performance Overview</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">{selectedVendor.avgResponseTime}h</p>
                    <p className="text-xs text-gray-600">Avg Response</p>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">{selectedVendor.tasksCompleted}</p>
                    <p className="text-xs text-gray-600">Tasks Done</p>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <p className="text-2xl font-bold text-purple-600">{selectedVendor.reliability}%</p>
                    <p className="text-xs text-gray-600">Reliability</p>
                  </div>
                </div>
              </div>

              {/* Linked Equipment */}
              <VendorEquipmentList 
                vendorId={selectedVendor.id} 
                vendorName={selectedVendor.name} 
              />

              {/* Contract Documents */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Contract Documents</h4>
                <div className="space-y-2">
                  {selectedVendor.contracts.map((doc: string) => (
                    <div key={doc} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">{doc}</span>
                      </div>
                      <Button variant="ghost" size="icon" className="h-6 w-6">
                        <Download className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                  {selectedVendor.contracts.length === 0 && (
                    <p className="text-sm text-gray-500 italic">No contracts uploaded</p>
                  )}
                </div>
              </div>

              {/* Notes */}
              {selectedVendor.notes && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Notes</h4>
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                    {selectedVendor.notes}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
      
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