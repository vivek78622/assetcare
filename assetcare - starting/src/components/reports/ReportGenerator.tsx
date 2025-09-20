'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { FileText, Download, Calendar, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from '@/lib/utils'
import { sanitizeUserInput, sanitizeForLog, safeLog } from '@/lib/security'

interface ReportGeneratorProps {
  onGenerate?: (config: any) => void
}

export function ReportGenerator({ onGenerate }: ReportGeneratorProps) {
  const [config, setConfig] = useState({
    type: 'summary',
    dateRange: '30',
    format: 'pdf',
    includeCharts: true,
    includeDetails: true
  })
  const [generating, setGenerating] = useState(false)

  const handleGenerate = async () => {
    try {
      setGenerating(true)
      
      if (onGenerate) {
        await onGenerate(config)
      } else {
        // Default generation logic - create a comprehensive report
        const reportContent = `
PREVENTIVE MAINTENANCE REPORT
==============================
Generated: ${new Date().toLocaleString()}
Report Type: ${config.type}
Date Range: Last ${config.dateRange} days
Format: ${config.format}

REPORT CONFIGURATION
-------------------
Include Charts: ${config.includeCharts ? 'Yes' : 'No'}
Include Details: ${config.includeDetails ? 'Yes' : 'No'}

Report will be generated based on your selected configuration.
In a production environment, this would contain actual data analysis,
charts, and detailed maintenance information.

END OF REPORT
`
        
        // Download the report
        const blob = new Blob([reportContent], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        const sanitizedType = sanitizeForLog(config.type);
        a.download = `PM_Report_${sanitizedType}_${new Date().toISOString().split('T')[0]}.txt`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        
        toast.success('Report generated and downloaded successfully')
      }
    } catch (error) {
      safeLog('error', 'Report generation failed', error)
      toast.error('Failed to generate report')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-indigo-600" />
            Generate Report
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="report-type">Report Type</Label>
              <Select value={config.type} onValueChange={(value) => setConfig({...config, type: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="summary">Summary Report</SelectItem>
                  <SelectItem value="detailed">Detailed Report</SelectItem>
                  <SelectItem value="performance">Performance Report</SelectItem>
                  <SelectItem value="maintenance">Maintenance Report</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="date-range">Date Range</Label>
              <Select value={config.dateRange} onValueChange={(value) => setConfig({...config, dateRange: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                  <SelectItem value="365">Last year</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="format">Format</Label>
              <Select value={config.format} onValueChange={(value) => setConfig({...config, format: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="excel">Excel</SelectItem>
                  <SelectItem value="csv">CSV</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="include-charts"
                  checked={config.includeCharts}
                  onChange={(e) => setConfig({...config, includeCharts: e.target.checked})}
                  className="rounded"
                />
                <Label htmlFor="include-charts">Include Charts</Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="include-details"
                  checked={config.includeDetails}
                  onChange={(e) => setConfig({...config, includeDetails: e.target.checked})}
                  className="rounded"
                />
                <Label htmlFor="include-details">Include Details</Label>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button 
              onClick={handleGenerate} 
              disabled={generating}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              {generating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Generating...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Generate Report
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}