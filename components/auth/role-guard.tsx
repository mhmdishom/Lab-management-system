'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { hasPermission } from '@/lib/permissions'

interface RoleGuardProps {
  children: React.ReactNode
  action?: string
  resource?: string
  fallback?: React.ReactNode
}

export function RoleGuard({ children, action, resource, fallback }: RoleGuardProps) {
  const { user, isAuthenticated, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isLoading, isAuthenticated, router])

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Memuat...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return null
  }

  // If action and resource are specified, check permission
  if (action && resource && !hasPermission(user.role, action, resource)) {
    return fallback || (
      <div className="flex h-full w-full items-center justify-center p-8">
        <div className="text-center">
          <h2 className="text-lg font-semibold">Akses Ditolak</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Anda tidak memiliki izin untuk mengakses halaman ini.
          </p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
