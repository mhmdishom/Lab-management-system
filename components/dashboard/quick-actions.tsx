'use client'

import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'
import { hasPermission } from '@/lib/permissions'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Monitor,
  Calendar,
  UserCheck,
  Ticket,
  Plus,
  Eye,
  ClipboardCheck,
  Settings,
} from 'lucide-react'

interface QuickAction {
  title: string
  description: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  action: string
  resource: string
  variant?: 'default' | 'secondary' | 'outline'
}

const allActions: QuickAction[] = [
  {
    title: 'Lihat Inventaris',
    description: 'Cek status komputer lab',
    href: '/dashboard/inventaris',
    icon: Monitor,
    action: 'view',
    resource: 'inventory',
    variant: 'outline',
  },
  {
    title: 'Buat Pemesanan',
    description: 'Pesan jadwal penggunaan lab',
    href: '/dashboard/jadwal?action=create',
    icon: Plus,
    action: 'create',
    resource: 'booking',
    variant: 'default',
  },
  {
    title: 'Lihat Jadwal',
    description: 'Cek jadwal lab minggu ini',
    href: '/dashboard/jadwal',
    icon: Calendar,
    action: 'view',
    resource: 'booking',
    variant: 'outline',
  },
  {
    title: 'Check-in',
    description: 'Daftar kehadiran di lab',
    href: '/dashboard/kehadiran?action=checkin',
    icon: UserCheck,
    action: 'checkin',
    resource: 'attendance',
    variant: 'default',
  },
  {
    title: 'Lapor Kerusakan',
    description: 'Buat tiket laporan masalah',
    href: '/dashboard/tiket?action=create',
    icon: Ticket,
    action: 'create',
    resource: 'tickets',
    variant: 'secondary',
  },
  {
    title: 'Verifikasi Pemesanan',
    description: 'Proses permintaan pemesanan',
    href: '/dashboard/jadwal?filter=pending',
    icon: ClipboardCheck,
    action: 'verify',
    resource: 'booking',
    variant: 'secondary',
  },
  {
    title: 'Kelola Tiket',
    description: 'Tangani laporan kerusakan',
    href: '/dashboard/tiket',
    icon: Eye,
    action: 'verify',
    resource: 'tickets',
    variant: 'outline',
  },
  {
    title: 'Pengaturan Lab',
    description: 'Konfigurasi sistem',
    href: '/dashboard/pengaturan',
    icon: Settings,
    action: 'view',
    resource: 'settings',
    variant: 'outline',
  },
]

export function QuickActions() {
  const { user } = useAuth()

  if (!user) return null

  const availableActions = allActions.filter((action) =>
    hasPermission(user.role, action.action, action.resource)
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Aksi Cepat</CardTitle>
        <CardDescription>Akses fitur yang sering digunakan</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2">
          {availableActions.slice(0, 6).map((action) => (
            <Button
              key={action.href}
              variant={action.variant}
              className="h-auto justify-start gap-3 px-4 py-3"
              asChild
            >
              <Link href={action.href}>
                <action.icon className="h-5 w-5 shrink-0" />
                <div className="flex flex-col items-start gap-0.5 text-left">
                  <span className="font-medium">{action.title}</span>
                  <span className="text-xs opacity-70">{action.description}</span>
                </div>
              </Link>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
