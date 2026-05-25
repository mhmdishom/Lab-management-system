'use client'

import { useData } from '@/lib/data-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  UserCheck,
  Ticket,
  Calendar,
  Monitor,
  CheckCircle,
  Clock,
} from 'lucide-react'

const actionIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  check_in: UserCheck,
  check_out: UserCheck,
  create: Calendar,
  update_status: Ticket,
  approve: CheckCircle,
  verify: CheckCircle,
  assign: Monitor,
}

const actionColors: Record<string, string> = {
  check_in: 'bg-emerald-500/10 text-emerald-600',
  check_out: 'bg-slate-500/10 text-slate-600',
  create: 'bg-blue-500/10 text-blue-600',
  update_status: 'bg-amber-500/10 text-amber-600',
  approve: 'bg-green-500/10 text-green-600',
  verify: 'bg-violet-500/10 text-violet-600',
  assign: 'bg-orange-500/10 text-orange-600',
}

function formatRelativeTime(timestamp: string): string {
  const now = new Date()
  const then = new Date(timestamp)
  const diffMs = now.getTime() - then.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Baru saja'
  if (diffMins < 60) return `${diffMins} menit lalu`
  if (diffHours < 24) return `${diffHours} jam lalu`
  if (diffDays < 7) return `${diffDays} hari lalu`
  return then.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

export function RecentActivity() {
  const { activityLogs } = useData()

  const recentLogs = activityLogs.slice(0, 10)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Aktivitas Terbaru</CardTitle>
        <CardDescription>Riwayat aktivitas sistem</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] pr-4">
          {recentLogs.length === 0 ? (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <p>Belum ada aktivitas tercatat</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentLogs.map((log) => {
                const Icon = actionIcons[log.action] || Clock
                const colorClass = actionColors[log.action] || 'bg-slate-500/10 text-slate-600'

                return (
                  <div key={log.id} className="flex gap-3">
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${colorClass}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {log.userName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {log.details}
                      </p>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {log.resource}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatRelativeTime(log.timestamp)}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
