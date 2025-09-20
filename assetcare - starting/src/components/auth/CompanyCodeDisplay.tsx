'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Copy, Check, Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CompanyService } from '@/lib/companyService'
import { toast } from '@/lib/utils'

interface CompanyCodeDisplayProps {
  companyId: string
}

export default function CompanyCodeDisplay({ companyId }: CompanyCodeDisplayProps) {
  const [joinCode, setJoinCode] = useState<string>('')
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCompanyCode = async () => {
      try {
        // In a real app, you'd fetch by company ID
        // For now, we'll generate a sample code
        const code = CompanyService.generateCompanyCode(companyId)
        setJoinCode(code)
      } catch (error) {
        console.error('Error fetching company code:', error)
        toast.error('Failed to load company code')
      } finally {
        setLoading(false)
      }
    }

    fetchCompanyCode()
  }, [companyId])

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(joinCode)
      setCopied(true)
      toast.success('Company code copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      toast.error('Failed to copy code')
    }
  }

  if (loading) {
    return (
      <Card className="p-6 bg-white/10 backdrop-blur-lg border-white/20">
        <div className="animate-pulse">
          <div className="h-4 bg-white/20 rounded w-1/3 mb-2"></div>
          <div className="h-8 bg-white/20 rounded w-2/3"></div>
        </div>
      </Card>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-6"
    >
      <Card className="p-6 bg-gradient-to-r from-blue-500/20 to-emerald-500/20 backdrop-blur-lg border-white/20">
        <div className="flex items-center space-x-3 mb-4">
          <Building2 className="w-6 h-6 text-blue-400" />
          <h3 className="text-lg font-semibold text-white">Your Company Code</h3>
        </div>
        
        <p className="text-slate-300 text-sm mb-4">
          Share this code with workers to let them join your company:
        </p>
        
        <div className="flex items-center space-x-3">
          <div className="flex-1 p-3 bg-white/10 rounded-lg border border-white/20">
            <code className="text-white font-mono text-lg">{joinCode}</code>
          </div>
          
          <Button
            onClick={copyToClipboard}
            variant="outline"
            size="sm"
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            {copied ? (
              <Check className="w-4 h-4" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </Button>
        </div>
      </Card>
    </motion.div>
  )
}