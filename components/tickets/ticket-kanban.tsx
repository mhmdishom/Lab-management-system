'use client'

import { useData } from '@/lib/data-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { AlertTriangle, CheckCircle2, Wrench, Clock, Monitor } from 'lucide-react'
import type { Ticket } from '@/lib/types'

const priorityConfig: Record<string, { color: string; label: string }> = {
  rendah: { color: 'bg-slate-100 text-slate-600', label: 'Rendah' },
  sedang: { color: 'bg-blue-100 text-blue-600', label: 'Sedang' },
  tinggi: { color: 'bg-amber-100 text-amber-600', label: 'Tinggi' },
  kritis: { color: 'bg-rose-100 text-rose-600', label: 'Kritis' },
}

const categoryLabels: Record<string, string> = {
  hardware: 'HW',
  software: 'SW',
  jaringan: 'NET',
  lainnya: 'Lain',
}

interface TicketKanbanProps {
  onSelectTicket: (ticket: Ticket) => void
}

const columns = [
  {
    id: 'dilaporkan',
    title: 'Dilaporkan',
    icon: AlertTriangle,
    color: 'text-slate-500',
    bgColor: 'bg-slate-50 dark:bg-slate-950/30',
  },
  {
    id: 'diverifikasi',
    title: 'Diverifikasi',
    icon: CheckCircle2,
    color: 'text-blue-500',
    bgColor: 'bg-blue-50 dark:bg-blue-950/30',
  },
  {
    id: 'dalam_perbaikan',
    title: 'Dalam Perbaikan',
    icon: Wrench,
    color: 'text-amber-500',
    bgColor: 'bg-amber-50 dark:bg-amber-950/30',
  },
  {
    id: 'selesai',
    title: 'Selesai',
    icon: CheckCircle2,
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950/30',
  },
]

export function TicketKanban({ onSelectTicket }: TicketKanbanProps) {
  const { tickets, computers } = useData()

  const getTicketsByStatus = (status: string) => {
    return tickets
      .filter(t => t.status === status)
      .sort((a, b) => {
        // Sort by priority first (kritis > tinggi > sedang > rendah)
        const priorityOrder = { kritis: 0, tinggi: 1, sedang: 2, rendah: 3 }
        const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority]
        if (priorityDiff !== 0) return priorityDiff
        // Then by date (newest first)
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })
  }

  const getPCInfo = (pcId: string) => {
    const pc = computers.find(c => c.id === pcId)
    return pc?.assetId || pcId.toUpperCase()
  }

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 1000 / 60)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffDays > 0) return `${diffDays} hari lalu`
    if (diffHours > 0) return `${diffHours} jam lalu`
    if (diffMins > 0) return `${diffMins} menit lalu`
    return 'Baru saja'
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      {columns.map(column => {
        const Icon = column.icon
        const columnTickets = getTicketsByStatus(column.id)

        return (
          <div key={column.id} className="flex flex-col">
            <div className={`rounded-t-lg ${column.bgColor} p-3`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${column.color}`} />
                  <span className="font-medium text-sm">{column.title}</span>
                </div>
                <Badge variant="secondary" className="h-6 w-6 justify-center rounded-full p-0">
                  {columnTickets.length}
                </Badge>
              </div>
            </div>
            <ScrollArea className="flex-1 rounded-b-lg border border-t-0 bg-muted/20">
              <div className="p-2 space-y-2 min-h-[300px]">
                {columnTickets.length > 0 ? (
                  columnTickets.map(ticket => (
                    <button
                      key={ticket.id}
                      onClick={() => onSelectTicket(ticket)}
                      className="w-full rounded-lg border bg-background p-3 text-left transition-all hover:shadow-md hover:border-primary/30"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="font-medium text-sm line-clamp-2">{ticket.title}</p>
                        <Badge className={`shrink-0 text-xs ${priorityConfig[ticket.priority].color}`}>
                          {priorityConfig[ticket.priority].label}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Monitor className="h-3 w-3" />
                          {getPCInfo(ticket.pcId)}
                        </span>
                        <span className="text-muted-foreground/50">|</span>
                        <span>{categoryLabels[ticket.category]}</span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                        <span>{ticket.reporterName.split(' ')[0]}</span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {getTimeAgo(ticket.createdAt)}
                        </span>
                      </div>
                      {ticket.assignedToName && (
                        <div className="mt-2 pt-2 border-t text-xs text-muted-foreground">
                          Ditugaskan: {ticket.assignedToName}
                        </div>
                      )}
                    </button>
                  ))
                ) : (
                  <div className="flex h-full min-h-[200px] items-center justify-center">
                    <p className="text-xs text-muted-foreground">Tidak ada tiket</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        )
      })}
    </div>
  )
}
