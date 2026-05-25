'use client'

import { useAuth } from '@/lib/auth-context'
import { Header } from '@/components/layout/header'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { QuickActions } from '@/components/dashboard/quick-actions'
import { RecentActivity } from '@/components/dashboard/recent-activity'
import { roleDisplayNames } from '@/lib/permissions'

export default function DashboardPage() {
  const { user } = useAuth()

  if (!user) return null

  return (
    <div className="flex flex-col">
      <Header
        title="Dasbor"
        description={`Selamat datang kembali, ${user.name.split(' ')[0]}!`}
      />
      <div className="flex-1 space-y-6 p-6">
        {/* Stats Overview */}
        <StatsCards />

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          <QuickActions />
          <RecentActivity />
        </div>

        {/* Role Info */}
        <div className="rounded-lg border bg-muted/30 p-4">
          <p className="text-sm text-muted-foreground">
            Anda masuk sebagai <span className="font-medium text-foreground">{roleDisplayNames[user.role]}</span>.
            {user.role === 'mahasiswa' && user.nim && (
              <> NIM: <span className="font-mono">{user.nim}</span></>
            )}
            {user.role !== 'mahasiswa' && user.nip && (
              <> NIP: <span className="font-mono">{user.nip}</span></>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
