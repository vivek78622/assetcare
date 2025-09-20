'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Users, Key, Activity, Plus } from 'lucide-react'
import { DashboardCard } from '@/components/dashboard/DashboardCard'
import { WorkerCodeGenerator } from '@/components/manager/WorkerCodeGenerator'
import { CodeManagementTable } from '@/components/manager/CodeManagementTable'
import { WorkerManagementTable } from '@/components/manager/WorkerManagementTable'
import { ActivityLogs } from '@/components/manager/ActivityLogs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/context/FirebaseAuthContext'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '@/lib/firebase'

export default function ManagerPanelPage() {
  const { userProfile } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')
  const [stats, setStats] = useState({
    totalWorkers: 0,
    activeCodes: 0,
    usedCodes: 0,
    pendingCodes: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (userProfile?.companyId) {
      loadStats()
    }
  }, [userProfile?.companyId])

  const loadStats = async () => {
    try {
      setLoading(true)
      const [workersSnap, codesSnap] = await Promise.all([
        getDocs(query(collection(db, 'users'), where('companyId', '==', userProfile!.companyId!), where('role', '==', 'worker'))),
        getDocs(query(collection(db, 'workerCodes'), where('companyId', '==', userProfile!.companyId!)))
      ])
      
      const codesData = codesSnap.docs.map(doc => doc.data())
      
      setStats({
        totalWorkers: workersSnap.docs.length,
        activeCodes: codesData.filter(c => c.status === 'active').length,
        usedCodes: codesData.filter(c => c.status === 'used').length,
        pendingCodes: codesData.filter(c => c.status === 'pending').length
      })
    } catch (error) {
      console.error('Failed to load stats:', error)
    } finally {
      setLoading(false)
    }
  }



  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manager Panel</h1>
          <p className="text-gray-600">Manage workers and access codes for your company</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            View Reports
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard
          title="Total Workers"
          value={loading ? 0 : stats.totalWorkers}
          description="Active team members"
          icon={Users}
          onClick={() => setActiveTab('workers')}
        />
        <DashboardCard
          title="Active Codes"
          value={loading ? 0 : stats.activeCodes}
          description="Available for use"
          icon={Key}
          className="bg-gradient-to-br from-green-50 to-emerald-50"
          onClick={() => setActiveTab('codes')}
        />
        <DashboardCard
          title="Used Codes"
          value={loading ? 0 : stats.usedCodes}
          description="Successfully redeemed"
          icon={Key}
          className="bg-gradient-to-br from-blue-50 to-indigo-50"
          onClick={() => setActiveTab('codes')}
        />
        <DashboardCard
          title="Pending Codes"
          value={loading ? 0 : stats.pendingCodes}
          description="Awaiting activation"
          icon={Key}
          className="bg-gradient-to-br from-orange-50 to-amber-50"
          onClick={() => setActiveTab('codes')}
        />
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6" id="manager-panel-tabs">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="codes">Code Management</TabsTrigger>
          <TabsTrigger value="workers">Worker Management</TabsTrigger>
          <TabsTrigger value="activity">Activity Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <WorkerCodeGenerator />
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Plus className="mr-2 h-4 w-4" />
                  Generate Worker Code
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Users className="mr-2 h-4 w-4" />
                  View All Workers
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Activity className="mr-2 h-4 w-4" />
                  Export Activity Report
                </Button>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <ActivityLogs preview={true} />
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Company Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Company ID</p>
                  <p className="font-mono text-sm">{userProfile?.companyId || 'Loading...'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Manager</p>
                  <p className="font-medium">{userProfile?.firstName} {userProfile?.lastName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="text-sm">{userProfile?.email}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="codes" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Code Management</h2>
            <WorkerCodeGenerator />
          </div>
          <CodeManagementTable />
        </TabsContent>

        <TabsContent value="workers" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Worker Management</h2>
            <div className="flex gap-3">
              <Button variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                Generate Code for New Worker
              </Button>

            </div>
          </div>
          <WorkerManagementTable />
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Activity Logs</h2>
            <Button variant="outline">Export Logs</Button>
          </div>
          <Card>
            <CardContent className="p-6">
              <ActivityLogs />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}