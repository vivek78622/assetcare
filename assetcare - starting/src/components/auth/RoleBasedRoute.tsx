'use client'

import { useAuth } from '@/context/FirebaseAuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

interface RoleBasedRouteProps {
  allowedRoles: string[]
  children: React.ReactNode
}

export default function RoleBasedRoute({ allowedRoles, children }: RoleBasedRouteProps) {
  const { userProfile, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!userProfile || !allowedRoles.includes(userProfile.role))) {
      router.push('/login')
    }
  }, [userProfile, loading, router, allowedRoles])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!userProfile || !allowedRoles.includes(userProfile.role)) {
    return null
  }

  return <>{children}</>
}