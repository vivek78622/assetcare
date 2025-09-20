'use client'

import { useState } from 'react'
import { Plus, Copy, Check, Calendar, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/context/FirebaseAuthContext'
import { WorkerCodeService } from '@/lib/services/workerCodeService'
import { toast } from '@/lib/utils'

export function WorkerCodeGenerator() {
  const { userProfile } = useAuth()
  const [loading, setLoading] = useState(false)
  const [generatedCode, setGeneratedCode] = useState('')
  const [copied, setCopied] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    role: 'worker',
    expiryDate: ''
  })

  const generateCode = async () => {
    if (!userProfile?.companyId) {
      toast.error('Company ID not found')
      return
    }

    setLoading(true)
    try {
      const result = await WorkerCodeService.createWorkerCode(
        userProfile.companyId,
        formData.role,
        formData.expiryDate || undefined,
        userProfile.uid
      )
      
      if (result.success && result.code) {
        setGeneratedCode(result.code)
        setShowModal(false)
        toast.success('Worker code generated successfully!')
      } else {
        toast.error(result.error || 'Failed to generate code')
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to generate code')
    } finally {
      setLoading(false)
    }
  }

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode)
      setCopied(true)
      toast.success('Code copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      toast.error('Failed to copy code')
    }
  }

  const resetForm = () => {
    setFormData({ role: 'worker', expiryDate: '' })
    setGeneratedCode('')
    setShowModal(false)
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-indigo-600" />
            Worker Code Generator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!generatedCode ? (
            <Button 
              onClick={() => setShowModal(true)}
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-600 to-emerald-500 hover:from-indigo-700 hover:to-emerald-600"
            >
              <Plus className="mr-2 h-4 w-4" />
              Generate New Worker Code
            </Button>
          ) : (
            <div className="space-y-3">
              <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                <p className="text-sm text-green-700 mb-2 font-medium">✅ Worker Code Generated:</p>
                <p className="font-mono text-lg font-bold text-green-800 bg-white px-3 py-2 rounded border">{generatedCode}</p>
              </div>
              <div className="flex gap-2">
                <Button onClick={copyCode} variant="outline" className="flex-1">
                  {copied ? <Check className="h-4 w-4 mr-1" /> : <Copy className="h-4 w-4 mr-1" />}
                  {copied ? 'Copied!' : 'Copy Code'}
                </Button>
                <Button 
                  onClick={resetForm}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                >
                  Generate Another
                </Button>
              </div>
              <p className="text-xs text-gray-500 text-center">
                Share this code with workers to let them join your company
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Generation Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Generate Worker Code</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="role">Worker Role</Label>
                <Select value={formData.role} onValueChange={(value) => setFormData(prev => ({ ...prev, role: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="worker">Worker</SelectItem>
                    <SelectItem value="technician">Technician</SelectItem>
                    <SelectItem value="supervisor">Supervisor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="expiryDate">Expiry Date (Optional)</Label>
                <Input
                  id="expiryDate"
                  type="date"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, expiryDate: e.target.value }))}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              
              <div className="flex gap-3 pt-4">
                <Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={generateCode} disabled={loading} className="flex-1">
                  {loading ? 'Generating...' : 'Generate Code'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}