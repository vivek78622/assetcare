'use client'

import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type { Equipment, PMTask } from '@/types/equipment'

interface EquipmentDetailModalProps {
  equipment: Equipment | null
  tasks: PMTask[]
  isOpen: boolean
  onClose: () => void
}

export function EquipmentDetailModal({ equipment, tasks, isOpen, onClose }: EquipmentDetailModalProps) {
  const [issueReport, setIssueReport] = useState({ reason: '', description: '' })

  if (!equipment) return null

  const handleSubmitIssue = () => {
    console.log('Issue reported:', { equipmentId: equipment.id, ...issueReport })
    setIssueReport({ reason: '', description: '' })
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-white/95 backdrop-blur-xl border-0 shadow-2xl max-w-6xl max-h-[95vh] overflow-y-auto">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-white/20 to-indigo-50/30 rounded-lg" />
        
        <DialogHeader className="relative pb-6 border-b border-gray-100">
          <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            🔧 {equipment.name}
          </DialogTitle>
          <p className="text-lg text-gray-600 font-mono">{equipment.equipmentId}</p>
        </DialogHeader>
        
        <Tabs defaultValue="info" className="w-full relative">
          <TabsList className="grid w-full grid-cols-3 bg-gray-100/80 backdrop-blur-sm rounded-xl p-2 mb-8">
            <TabsTrigger value="info" className="text-lg py-3 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-lg transition-all">
              📊 Equipment Info
            </TabsTrigger>
            <TabsTrigger value="tasks" className="text-lg py-3 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-lg transition-all">
              ✅ PM Tasks
            </TabsTrigger>
            <TabsTrigger value="report" className="text-lg py-3 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-lg transition-all">
              🚨 Report Issue
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="info" className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <Card className="group bg-gradient-to-br from-blue-50 to-indigo-50 border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105">
                <CardContent className="p-8">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="bg-blue-500 p-3 rounded-2xl shadow-lg group-hover:scale-110 transition-transform">
                      <span className="text-white text-2xl">🆔</span>
                    </div>
                    <Label className="text-lg font-bold text-gray-800">Equipment ID</Label>
                  </div>
                  <p className="text-2xl font-mono font-bold text-blue-600 bg-white/70 p-4 rounded-xl shadow-inner">
                    {equipment.equipmentId || 'EQ-001'}
                  </p>
                </CardContent>
              </Card>
              
              <Card className="group bg-gradient-to-br from-emerald-50 to-green-50 border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105">
                <CardContent className="p-8">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="bg-emerald-500 p-3 rounded-2xl shadow-lg group-hover:scale-110 transition-transform">
                      <span className="text-white text-2xl">🏢</span>
                    </div>
                    <Label className="text-lg font-bold text-gray-800">Vendor</Label>
                  </div>
                  <p className="text-2xl font-bold text-emerald-600 bg-white/70 p-4 rounded-xl shadow-inner">
                    {equipment.vendor || 'Siemens Corp'}
                  </p>
                </CardContent>
              </Card>
              
              <Card className="group bg-gradient-to-br from-amber-50 to-orange-50 border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105">
                <CardContent className="p-8">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="bg-amber-500 p-3 rounded-2xl shadow-lg group-hover:scale-110 transition-transform">
                      <span className="text-white text-2xl">🔧</span>
                    </div>
                    <Label className="text-lg font-bold text-gray-800">Model</Label>
                  </div>
                  <p className="text-2xl font-bold text-amber-600 bg-white/70 p-4 rounded-xl shadow-inner">
                    {equipment.model || 'Model X-2024'}
                  </p>
                </CardContent>
              </Card>
              
              <Card className="group bg-gradient-to-br from-purple-50 to-pink-50 border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105">
                <CardContent className="p-8">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="bg-purple-500 p-3 rounded-2xl shadow-lg group-hover:scale-110 transition-transform">
                      <span className="text-white text-2xl">📍</span>
                    </div>
                    <Label className="text-lg font-bold text-gray-800">Location</Label>
                  </div>
                  <p className="text-2xl font-bold text-purple-600 bg-white/70 p-4 rounded-xl shadow-inner">
                    {equipment.location || 'Building A - Floor 2'}
                  </p>
                </CardContent>
              </Card>
              
              <Card className="group bg-gradient-to-br from-cyan-50 to-blue-50 border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105">
                <CardContent className="p-8">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="bg-cyan-500 p-3 rounded-2xl shadow-lg group-hover:scale-110 transition-transform">
                      <span className="text-white text-2xl">⏰</span>
                    </div>
                    <Label className="text-lg font-bold text-gray-800">PM Frequency</Label>
                  </div>
                  <p className="text-2xl font-bold text-cyan-600 bg-white/70 p-4 rounded-xl shadow-inner">
                    {equipment.pmFrequency || 'Monthly'}
                  </p>
                </CardContent>
              </Card>
              
              <Card className="group bg-gradient-to-br from-rose-50 to-red-50 border-0 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105">
                <CardContent className="p-8">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="bg-rose-500 p-3 rounded-2xl shadow-lg group-hover:scale-110 transition-transform">
                      <span className="text-white text-2xl">🔧</span>
                    </div>
                    <Label className="text-lg font-bold text-gray-800">Last Maintenance</Label>
                  </div>
                  <p className="text-2xl font-bold text-rose-600 bg-white/70 p-4 rounded-xl shadow-inner">
                    {equipment.lastMaintenance || '2024-01-15'}
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="tasks" className="space-y-6">
            {tasks.length > 0 ? (
              tasks.map((task) => (
                <Card key={task.id} className="bg-white/80 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                  <CardContent className="p-8">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h4 className="text-2xl font-bold text-gray-900 mb-2">{task.title}</h4>
                        <p className="text-lg text-gray-600">{task.description}</p>
                      </div>
                      <Badge className={
                        task.status === 'Completed' ? 'bg-emerald-500 text-white text-lg px-4 py-2' :
                        task.status === 'In Progress' ? 'bg-blue-500 text-white text-lg px-4 py-2' :
                        'bg-gray-500 text-white text-lg px-4 py-2'
                      }>
                        {task.status === 'Completed' ? '✅ Completed' :
                         task.status === 'In Progress' ? '🔄 In Progress' :
                         '⏳ Pending'}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center pt-6 border-t border-gray-100">
                      <div className="flex items-center gap-2 text-lg text-gray-600">
                        <span className="text-2xl">📅</span>
                        <span>Due: {task.dueDate}</span>
                      </div>
                      <div className="flex gap-3">
                        {task.status === 'Pending' && (
                          <Button className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white px-6 py-3 text-lg">
                            ▶️ Start Task
                          </Button>
                        )}
                        {task.status === 'In Progress' && (
                          <Button className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white px-6 py-3 text-lg">
                            ✅ Complete
                          </Button>
                        )}
                        <Button variant="outline" className="border-2 border-gray-300 hover:border-blue-500 px-6 py-3 text-lg">
                          📅 Reschedule
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-20">
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-12 max-w-md mx-auto">
                  <span className="text-6xl mb-6 block">📋</span>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">No Tasks Assigned</h3>
                  <p className="text-lg text-gray-600">No maintenance tasks are currently assigned to this equipment</p>
                </div>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="report" className="space-y-8">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
              <CardContent className="p-8 space-y-8">
                <div className="text-center mb-8">
                  <span className="text-6xl mb-4 block">🚨</span>
                  <h3 className="text-3xl font-bold text-gray-900 mb-2">Report Equipment Issue</h3>
                  <p className="text-lg text-gray-600">Help us maintain equipment by reporting any issues you encounter</p>
                </div>
                
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="reason" className="text-lg font-bold text-gray-800 mb-3 block">📊 Issue Type</Label>
                    <Select value={issueReport.reason} onValueChange={(value) => setIssueReport({...issueReport, reason: value})}>
                      <SelectTrigger className="h-14 text-lg bg-gray-50/50 border-0 rounded-xl">
                        <SelectValue placeholder="🔍 Select the type of issue" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="breakdown">🔴 Equipment Breakdown</SelectItem>
                        <SelectItem value="performance">📉 Performance Issue</SelectItem>
                        <SelectItem value="safety">⚠️ Safety Concern</SelectItem>
                        <SelectItem value="parts">🔧 Missing Spare Parts</SelectItem>
                        <SelectItem value="other">📝 Other Issue</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="description" className="text-lg font-bold text-gray-800 mb-3 block">📝 Detailed Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Please describe the issue in detail. Include what happened, when it occurred, and any other relevant information..."
                      value={issueReport.description}
                      onChange={(e) => setIssueReport({...issueReport, description: e.target.value})}
                      rows={6}
                      className="text-lg bg-gray-50/50 border-0 rounded-xl resize-none"
                    />
                  </div>
                  
                  <Button 
                    className="w-full h-16 text-xl bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300" 
                    onClick={handleSubmitIssue}
                    disabled={!issueReport.reason || !issueReport.description}
                  >
                    <AlertTriangle className="h-6 w-6 mr-3" />
                    📤 Submit Issue Report
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}