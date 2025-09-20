'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Copy, Trash2, Users, QrCode } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface JoinCode {
  id: string
  code: string
  workerName?: string
  createdAt: string
  used: boolean
}

export function WorkerJoinCodes() {
  const [joinCodes, setJoinCodes] = useState<JoinCode[]>([
    {
      id: '1',
      code: 'CMP-49215-WRK-7842',
      workerName: 'John Smith',
      createdAt: '2024-03-10',
      used: true
    },
    {
      id: '2', 
      code: 'CMP-49215-WRK-9123',
      createdAt: '2024-03-12',
      used: false
    }
  ])

  const generateJoinCode = () => {
    const newCode: JoinCode = {
      id: Date.now().toString(),
      code: `CMP-49215-WRK-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString().split('T')[0],
      used: false
    }
    setJoinCodes(prev => [newCode, ...prev])
  }

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code)
  }

  const deleteCode = (id: string) => {
    setJoinCodes(prev => prev.filter(code => code.id !== id))
  }

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-600" />
            Worker Join Codes
          </CardTitle>
          <Button onClick={generateJoinCode} size="sm" className="bg-indigo-600 hover:bg-indigo-700">
            <Plus className="h-4 w-4 mr-1" />
            Generate Code
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <QrCode className="h-4 w-4 text-blue-600" />
            <span className="font-medium text-blue-900">Company ID</span>
          </div>
          <div className="flex items-center gap-2">
            <Input value="CMP-49215" readOnly className="bg-white" />
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => copyToClipboard('CMP-49215')}
            >
              <Copy className="h-3 w-3" />
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          {joinCodes.map((joinCode, index) => (
            <motion.div
              key={joinCode.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-lg border ${
                joinCode.used ? 'bg-gray-50 border-gray-200' : 'bg-green-50 border-green-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-sm font-medium">{joinCode.code}</span>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      joinCode.used 
                        ? 'bg-gray-100 text-gray-700' 
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {joinCode.used ? 'Used' : 'Available'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    Created: {new Date(joinCode.createdAt).toLocaleDateString()}
                    {joinCode.workerName && ` • Used by: ${joinCode.workerName}`}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => copyToClipboard(joinCode.code)}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                  {!joinCode.used && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => deleteCode(joinCode.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}