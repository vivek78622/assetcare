'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, Building2, User, Loader2 } from 'lucide-react'
import { AuthService } from '@/lib/authService'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import toast from 'react-hot-toast'
import CompanyCodeDisplay from './CompanyCodeDisplay'
import ManagerRequestForm from './ManagerRequestForm'
import { ManagerRequestService } from '@/lib/managerRequestService'

interface SignupFormData {
  email: string
  password: string
  confirmPassword: string
  firstName: string
  lastName: string
  role: 'admin' | 'manager' | 'worker' | ''
  companyCode: string
}

interface SignupFormErrors {
  email?: string
  password?: string
  confirmPassword?: string
  firstName?: string
  lastName?: string
  role?: string
  companyCode?: string
}

interface SignupFormProps {
  onBackToLogin: () => void
}

export default function SignupForm({ onBackToLogin }: SignupFormProps) {
  const router = useRouter()
  const [formData, setFormData] = useState<SignupFormData>({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    role: '',
    companyCode: ''
  })
  const [errors, setErrors] = useState<SignupFormErrors>({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showCompanyCode, setShowCompanyCode] = useState(false)
  const [newCompanyId, setNewCompanyId] = useState<string>('')
  const [showManagerRequest, setShowManagerRequest] = useState(false)

  const validateForm = (): boolean => {
    const newErrors: SignupFormErrors = {}
    const EMAIL_REGEX = /\S+@\S+\.\S+/
    
    if (!formData.email) {
      newErrors.email = 'Email is required'
    } else if (!EMAIL_REGEX.test(formData.email)) {
      newErrors.email = 'Please enter a valid email'
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required'
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters'
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password'
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }
    
    if (!formData.firstName) {
      newErrors.firstName = 'First name is required'
    }
    
    if (!formData.lastName) {
      newErrors.lastName = 'Last name is required'
    }
    
    if (!formData.role) {
      newErrors.role = 'Please select a role'
    }
    
    if (formData.role === 'worker' && !formData.companyCode) {
      newErrors.companyCode = 'Worker code is required for workers'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setIsLoading(true)
    
    try {
      const userProfile = await AuthService.register(
        formData.email,
        formData.password,
        formData.role as 'admin' | 'manager' | 'worker',
        formData.companyCode || undefined,
        formData.firstName,
        formData.lastName
      )
      
      toast.success('Account created successfully!')
      
      // If manager, show company code first
      if (userProfile.role === 'manager' && userProfile.companyId) {
        setNewCompanyId(userProfile.companyId)
        setShowCompanyCode(true)
        return
      }
      
      // Role-based redirect
      switch (userProfile.role) {
        case 'admin':
          router.push('/admin-dashboard')
          break
        case 'worker':
          router.push('/worker')
          break
        default:
          break
      }
      
    } catch (error: any) {
      console.error('Signup error:', error)
      
      // Show specific error messages for worker code issues
      if (error.message.includes('Code not found')) {
        toast.error('Worker code not found. Please check with your manager.')
      } else if (error.message.includes('already been used')) {
        toast.error('This code has already been used by another worker.')
      } else if (error.message.includes('expired')) {
        toast.error('This worker code has expired. Please request a new one.')
      } else if (error.message.includes('revoked')) {
        toast.error('This code was revoked by your manager. Please request a new one.')
      } else {
        toast.error(error.message || 'Signup failed. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: keyof SignupFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  const handleRoleChange = (value: string) => {
    setFormData(prev => ({ ...prev, role: value as 'admin' | 'manager' | 'worker' }))
    if (errors.role) {
      setErrors(prev => ({ ...prev, role: undefined }))
    }
  }

  const isFormValid = useMemo(() => {
    const EMAIL_REGEX = /\S+@\S+\.\S+/
    return formData.email && 
           formData.password && 
           formData.confirmPassword && 
           formData.firstName && 
           formData.lastName && 
           formData.role &&
           formData.password === formData.confirmPassword &&
           formData.password.length >= 8 &&
           EMAIL_REGEX.test(formData.email) &&
           (formData.role === 'worker' ? formData.companyCode : true)
  }, [formData])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      
      {showManagerRequest ? (
        <ManagerRequestForm onBackToLogin={() => setShowManagerRequest(false)} />
      ) : showCompanyCode ? (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-white">Welcome, Manager!</h2>
            <p className="text-slate-300">Your company has been created successfully</p>
          </div>
          
          <CompanyCodeDisplay companyId={newCompanyId} />
          
          <Button
            onClick={() => router.push('/manager-dashboard')}
            className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white font-semibold py-3"
          >
            Continue to Dashboard
          </Button>
          
          <div className="text-center">
            <button
              type="button"
              onClick={onBackToLogin}
              className="text-blue-400 hover:text-blue-300 text-sm transition-colors"
            >
              Back to Login
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Header */}
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-white">Create Account</h2>
            <p className="text-slate-300">Join AssetCare PM today</p>
          </div>

      {/* Signup Form */}
      <form onSubmit={handleSignup} className="space-y-4">
        
        {/* Name Fields */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="firstName" className="text-white">First Name</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input
                id="firstName"
                type="text"
                value={formData.firstName}
                onChange={handleInputChange('firstName')}
                className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus:border-blue-400 focus:ring-blue-400/20"
                placeholder="First name"
              />
            </div>
            {errors.firstName && (
              <motion.p 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-400 text-sm"
              >
                {errors.firstName}
              </motion.p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="lastName" className="text-white">Last Name</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input
                id="lastName"
                type="text"
                value={formData.lastName}
                onChange={handleInputChange('lastName')}
                className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus:border-blue-400 focus:ring-blue-400/20"
                placeholder="Last name"
              />
            </div>
            {errors.lastName && (
              <motion.p 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-400 text-sm"
              >
                {errors.lastName}
              </motion.p>
            )}
          </div>
        </div>

        {/* Email Field */}
        <div className="space-y-2">
          <Label htmlFor="email" className="text-white">Email Address</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange('email')}
              className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus:border-blue-400 focus:ring-blue-400/20"
              placeholder="Enter your email"
              autoComplete="email"
            />
          </div>
          {errors.email && (
            <motion.p 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-400 text-sm"
            >
              {errors.email}
            </motion.p>
          )}
        </div>

        {/* Role Selection */}
        <div className="space-y-2">
          <Label className="text-white">Role</Label>
          <Select value={formData.role} onValueChange={handleRoleChange}>
            <SelectTrigger className="bg-white/10 border-white/20 text-white">
              <SelectValue placeholder="Select your role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="worker">Worker</SelectItem>
            </SelectContent>
          </Select>
          {errors.role && (
            <motion.p 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-400 text-sm"
            >
              {errors.role}
            </motion.p>
          )}
          <p className="text-xs text-slate-400">
            Want to be a manager? 
            <button
              type="button"
              onClick={() => setShowManagerRequest(true)}
              className="text-blue-400 hover:text-blue-300 underline"
            >
              Request manager access
            </button>
          </p>
        </div>

        {/* Company Code Field (for workers) */}
        {formData.role === 'worker' && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="space-y-2"
          >
            <Label htmlFor="companyCode" className="text-white">Worker Code</Label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input
                id="companyCode"
                type="text"
                value={formData.companyCode}
                onChange={handleInputChange('companyCode')}
                className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus:border-blue-400 focus:ring-blue-400/20"
                placeholder="Enter worker code (e.g., C001-ABC123)"
                disabled={isLoading}
              />
            </div>
            <p className="text-xs text-slate-400">Get this worker code from your manager to join your company.</p>
            {errors.companyCode && (
              <motion.p 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-400 text-sm"
              >
                {errors.companyCode}
              </motion.p>
            )}
          </motion.div>
        )}

        {/* Password Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="password" className="text-white">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleInputChange('password')}
                className="pl-10 pr-10 bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus:border-blue-400 focus:ring-blue-400/20"
                placeholder="Create password"
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.password && (
              <motion.p 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-400 text-sm"
              >
                {errors.password}
              </motion.p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-white">Confirm Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={handleInputChange('confirmPassword')}
                className="pl-10 pr-10 bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus:border-blue-400 focus:ring-blue-400/20"
                placeholder="Confirm password"
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <motion.p 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-400 text-sm"
              >
                {errors.confirmPassword}
              </motion.p>
            )}
          </div>
        </div>

        {/* Signup Button */}
        <Button
          type="submit"
          disabled={!isFormValid || isLoading}
          className="w-full bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white font-semibold py-3 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {formData.role === 'worker' ? 'Validating Code...' : 'Creating Account...'}
            </>
          ) : (
            'Create Account'
          )}
        </Button>

      </form>

      {/* Back to Login */}
      <div className="text-center">
        <span className="text-slate-300 text-sm">Already have an account? </span>
        <button
          type="button"
          onClick={onBackToLogin}
          className="text-blue-400 hover:text-blue-300 text-sm font-semibold transition-colors"
        >
          Sign In
        </button>
          </div>
        </>
      )}

    </motion.div>
  )
}