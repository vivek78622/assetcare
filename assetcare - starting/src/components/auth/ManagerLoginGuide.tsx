'use client'

import { motion } from 'framer-motion'
import { Mail, Key, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface ManagerLoginGuideProps {
  onBackToLogin: () => void
}

export default function ManagerLoginGuide({ onBackToLogin }: ManagerLoginGuideProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="text-center space-y-2">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-white">Manager Account Approved!</h2>
        <p className="text-slate-300">Follow these steps to access your account</p>
      </div>

      <Card className="p-6 bg-white/10 backdrop-blur-lg border-white/20">
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
              <span className="text-sm font-bold text-blue-600">1</span>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-1">Check Your Email</h3>
              <p className="text-sm text-slate-300">
                A password reset email has been sent to your registered email address.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
              <span className="text-sm font-bold text-blue-600">2</span>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-1">Reset Your Password</h3>
              <p className="text-sm text-slate-300">
                Click the reset link in the email to set your new password.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
              <span className="text-sm font-bold text-blue-600">3</span>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-1">Login to Manager Dashboard</h3>
              <p className="text-sm text-slate-300">
                Use your email and new password to access the manager dashboard.
              </p>
            </div>
          </div>
        </div>
      </Card>

      <div className="text-center space-y-4">
        <p className="text-sm text-slate-400">
          Didn't receive the email? Check your spam folder or contact support.
        </p>
        
        <Button
          onClick={onBackToLogin}
          className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700"
        >
          Back to Login
        </Button>
      </div>
    </motion.div>
  )
}