'use client'

import { useData } from '@/lib/data-context'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Monitor, Users, Ticket, CalendarCheck, AlertCircle, CheckCircle, Wrench } from 'lucide-react'

export function StatsCards() {
  const { stats } = useData()

  const cards = [
    {
      title: 'Total Komputer',
      value: stats.totalPCs,
      description: `${stats.normalPCs} aktif`,
      icon: Monitor,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Status Normal',
      value: stats.normalPCs,
      description: 'Siap digunakan',
      icon: CheckCircle,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-500/10',
    },
    {
      title: 'Dalam Pemeliharaan',
      value: stats.maintenancePCs,
      description: 'Sedang diperbaiki',
      icon: Wrench,
      color: 'text-amber-600',
      bgColor: 'bg-amber-500/10',
    },
    {
      title: 'Rusak',
      value: stats.brokenPCs,
      description: 'Perlu penanganan',
      icon: AlertCircle,
      color: 'text-rose-600',
      bgColor: 'bg-rose-500/10',
    },
    {
      title: 'Pengguna Aktif',
      value: stats.activeUsers,
      description: 'Saat ini di lab',
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Pemesanan Pending',
      value: stats.pendingBookings,
      description: 'Menunggu persetujuan',
      icon: CalendarCheck,
      color: 'text-violet-600',
      bgColor: 'bg-violet-500/10',
    },
    {
      title: 'Tiket Terbuka',
      value: stats.openTickets,
      description: 'Belum diselesaikan',
      icon: Ticket,
      color: 'text-orange-600',
      bgColor: 'bg-orange-500/10',
    },
    {
      title: 'Kehadiran Hari Ini',
      value: stats.todayAttendance,
      description: 'Total check-in',
      icon: Users,
      color: 'text-teal-600',
      bgColor: 'bg-teal-500/10',
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <div className={`rounded-lg p-2 ${card.bgColor}`}>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            <p className="text-xs text-muted-foreground">{card.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
