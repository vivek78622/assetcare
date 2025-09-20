'use client'

import { useState } from 'react'
import { X, AlertTriangle, Camera, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { toast } from '@/lib/utils'

interface ReportIssueModalProps {
  isOpen: boolean
  onClose: () => void
  equipment: any
  onSubmit: (report: any) => Promise<void>
}

export function ReportIssueModal({ isOpen, onClose, equipment, onSubmit }: ReportIssueModalProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    issueType: '',
    severity: 'medium',
    description: '',
    immediateAction: ''
  })

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.issueType || !formData.description) {
      toast.error('Please fill in all required fields')
      return
    }

    setLoading(true)
    try {
      await onSubmit({
        equipmentId: equipment.id,
        equipmentName: equipment.name,
        ...formData,
        reportedAt: new Date().toISOString()
      })
      
      setFormData({
        issueType: '',
        severity: 'medium',
        description: '',
        immediateAction: ''
      })
      onClose()
      toast.success('Issue reported successfully')
    } catch (error) {
      toast.error('Failed to report issue')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Report Equipment Issue</h2>
                <p className="text-sm text-gray-600">{equipment?.name}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="issueType">Issue Type *</Label>
                <Select value={formData.issueType} onValueChange={(value) => setFormData(prev => ({ ...prev, issueType: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select issue type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mechanical">Mechanical Failure</SelectItem>
                    <SelectItem value="electrical">Electrical Issue</SelectItem>
                    <SelectItem value="performance">Performance Issue</SelectItem>
                    <SelectItem value="safety">Safety Concern</SelectItem>
                    <SelectItem value="maintenance">Maintenance Required</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="severity">Severity *</Label>
                <Select value={formData.severity} onValueChange={(value) => setFormData(prev => ({ ...prev, severity: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low - Minor issue</SelectItem>
                    <SelectItem value="medium">Medium - Affects operation</SelectItem>
                    <SelectItem value="high">High - Major problem</SelectItem>
                    <SelectItem value="critical">Critical - Safety risk</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="description">Issue Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe the issue in detail..."
                rows={4}
                required
              />
            </div>

            <div>
              <Label htmlFor="immediateAction">Immediate Action Taken</Label>
              <Textarea
                id="immediateAction"
                value={formData.immediateAction}
                onChange={(e) => setFormData(prev => ({ ...prev, immediateAction: e.target.value }))}
                placeholder="What immediate actions did you take? (Optional)"
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" className="bg-red-600 hover:bg-red-700" disabled={loading}>
                {loading ? 'Reporting...' : 'Report Issue'}
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  )
}