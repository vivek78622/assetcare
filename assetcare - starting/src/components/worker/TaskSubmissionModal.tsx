'use client'

import { useState } from 'react'
import { X, Camera, Upload, CheckCircle } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { TaskSubmissionService } from '@/lib/services/taskSubmissionService'
import { toast } from '@/lib/utils'

interface TaskSubmissionModalProps {
  open: boolean
  onClose: () => void
  task: any
  onSubmit: () => void
}

export function TaskSubmissionModal({ open, onClose, task, onSubmit }: TaskSubmissionModalProps) {
  const [checklist, setChecklist] = useState<Array<{ id: string; completed: boolean; notes?: string }>>([])
  const [photos, setPhotos] = useState<string[]>([])
  const [remark, setRemark] = useState('')
  const [attachments, setAttachments] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  if (!task) return null

  const handleChecklistChange = (itemId: string, completed: boolean, notes?: string) => {
    setChecklist(prev => {
      const existing = prev.find(item => item.id === itemId)
      if (existing) {
        return prev.map(item => 
          item.id === itemId ? { ...item, completed, notes } : item
        )
      } else {
        return [...prev, { id: itemId, completed, notes }]
      }
    })
  }

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files) {
      // Mock photo URLs for demo
      const newPhotos = Array.from(files).map((_, index) => 
        `https://images.unsplash.com/photo-${Date.now() + index}?w=400`
      )
      setPhotos(prev => [...prev, ...newPhotos])
    }
  }

  const handleSubmit = async () => {
    if (!task.id) return

    try {
      setLoading(true)
      
      const result = await TaskSubmissionService.submitTask(task.id, task.assignedTo, {
        checklistCompleted: checklist,
        photos,
        remark,
        attachments
      })

      if (result.success) {
        toast.success('Task submitted for manager review')
        onSubmit()
        onClose()
      } else {
        toast.error(result.error || 'Failed to submit task')
      }
    } catch (error) {
      toast.error('Failed to submit task')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Submit Task: {task.taskName}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Checklist */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-3">Task Checklist</h3>
              <div className="space-y-3">
                {(task.checklist || []).map((item: any, index: number) => (
                  <div key={item.id || index} className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      onChange={(e) => handleChecklistChange(
                        item.id || index.toString(), 
                        e.target.checked
                      )}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <p className="text-sm">{item.description}</p>
                      <input
                        type="text"
                        placeholder="Notes (optional)"
                        className="mt-1 w-full text-xs p-1 border rounded"
                        onChange={(e) => handleChecklistChange(
                          item.id || index.toString(),
                          checklist.find(c => c.id === (item.id || index.toString()))?.completed || false,
                          e.target.value
                        )}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Photo Upload */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-3">Photo Evidence</h3>
              <div className="space-y-3">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  id="photo-upload"
                />
                <label
                  htmlFor="photo-upload"
                  className="flex items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50"
                >
                  <div className="text-center">
                    <Camera className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Click to upload photos</p>
                  </div>
                </label>
                {photos.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {photos.map((photo, index) => (
                      <img
                        key={index}
                        src={photo}
                        alt={`Evidence ${index + 1}`}
                        className="w-full h-20 object-cover rounded border"
                      />
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Remarks */}
          <div>
            <Label htmlFor="remarks">Remarks</Label>
            <Textarea
              id="remarks"
              placeholder="Add any additional notes about the task completion..."
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              rows={3}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? 'Submitting...' : 'Submit Task'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}