'use client'

import { useAuth } from '@/context/FirebaseAuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function RoleBasedRedirect() {
  const { userProfile, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && userProfile) {
      switch (userProfile.role) {
        case 'admin':
          router.push('/admin-dashboard')
          break
        case 'manager':
          router.push('/manager')
          break
        case 'worker':
          router.push('/worker')
          break
        default:
          router.push('/login')
      }
    } else if (!loading && !userProfile) {
      router.push('/login')
    }
  }, [userProfile, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return null
}