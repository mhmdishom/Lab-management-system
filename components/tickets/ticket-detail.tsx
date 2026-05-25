'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useData } from '@/lib/data-context'
import { hasPermission } from '@/lib/permissions'
import { mockUsers } from '@/lib/mock-data'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import {
  Ticket,
  Monitor,
  User,
  Calendar,
  Clock,
  Tag,
  AlertTriangle,
  CheckCircle2,
  Wrench,
  UserPlus,
  FileText,
} from 'lucide-react'
import type { Ticket as TicketType, TicketStatus } from '@/lib/types'

const statusConfig: Record<string, { color: string; label: string; icon: React.ComponentType<{ className?: string }> }> = {
  dilaporkan: { color: 'bg-slate-500/10 text-slate-600 border-slate-200', label: 'Dilaporkan', icon: AlertTriangle },
  diverifikasi: { color: 'bg-blue-500/10 text-blue-600 border-blue-200', label: 'Diverifikasi', icon: CheckCircle2 },
  dalam_perbaikan: { color: 'bg-amber-500/10 text-amber-600 border-amber-200', label: 'Dalam Perbaikan', icon: Wrench },
  selesai: { color: 'bg-emerald-500/10 text-emerald-600 border-emerald-200', label: 'Selesai', icon: CheckCircle2 },
}

const priorityConfig: Record<string, { color: string; label: string }> = {
  rendah: { color: 'bg-slate-100 text-slate-600', label: 'Rendah' },
  sedang: { color: 'bg-blue-100 text-blue-600', label: 'Sedang' },
  tinggi: { color: 'bg-amber-100 text-amber-600', label: 'Tinggi' },
  kritis: { color: 'bg-rose-100 text-rose-600', label: 'Kritis' },
}

const categoryLabels: Record<string, string> = {
  hardware: 'Hardware',
  software: 'Software',
  jaringan: 'Jaringan',
  lainnya: 'Lainnya',
}

interface TicketDetailProps {
  ticket: TicketType | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TicketDetail({ ticket, open, onOpenChange }: TicketDetailProps) {
  const { user } = useAuth()
  const { computers, updateTicketStatus, assignTicket, updateComputerStatus, addActivityLog } = useData()
  const [resolutionNotes, setResolutionNotes] = useState('')
  const [assignTo, setAssignTo] = useState('')

  if (!ticket || !user) return null

  const pc = computers.find(c => c.id === ticket.pcId)
  const status = statusConfig[ticket.status]
  const StatusIcon = status.icon

  const canVerify = hasPermission(user.role, 'verify', 'tickets') && ticket.status === 'dilaporkan'
  const canAssign = hasPermission(user.role, 'assign', 'tickets') && (ticket.status === 'diverifikasi' || ticket.status === 'dalam_perbaikan')
  const canResolve = hasPermission(user.role, 'resolve', 'tickets') && ticket.status === 'dalam_perbaikan'

  const laboranUsers = mockUsers.filter(u => u.role === 'laboran' || u.role === 'kepala_lab')

  const handleVerify = () => {
    updateTicketStatus(ticket.id, 'diverifikasi', user.id)
    if (pc) {
      updateComputerStatus(pc.id, 'maintenance', `Tiket: ${ticket.title}`)
    }
    addActivityLog({
      userId: user.id,
      userName: user.name,
      action: 'verify',
      resource: 'ticket',
      resourceId: ticket.id,
      details: `Memverifikasi tiket: ${ticket.title}`,
    })
    toast.success('Tiket telah diverifikasi')
  }

  const handleStartRepair = () => {
    updateTicketStatus(ticket.id, 'dalam_perbaikan', user.id)
    addActivityLog({
      userId: user.id,
      userName: user.name,
      action: 'update_status',
      resource: 'ticket',
      resourceId: ticket.id,
      details: `Memulai perbaikan: ${ticket.title}`,
    })
    toast.success('Perbaikan dimulai')
  }

  const handleAssign = () => {
    if (!assignTo) {
      toast.error('Pilih teknisi yang akan ditugaskan')
      return
    }
    const assignedUser = laboranUsers.find(u => u.id === assignTo)
    if (assignedUser) {
      assignTicket(ticket.id, assignedUser.id, assignedUser.name)
      if (ticket.status === 'diverifikasi') {
        updateTicketStatus(ticket.id, 'dalam_perbaikan', user.id)
      }
      addActivityLog({
        userId: user.id,
        userName: user.name,
        action: 'assign',
        resource: 'ticket',
        resourceId: ticket.id,
        details: `Menugaskan ${assignedUser.name} untuk tiket: ${ticket.title}`,
      })
      toast.success(`Tiket ditugaskan ke ${assignedUser.name}`)
      setAssignTo('')
    }
  }

  const handleResolve = () => {
    if (!resolutionNotes.trim()) {
      toast.error('Catatan penyelesaian wajib diisi')
      return
    }
    updateTicketStatus(ticket.id, 'selesai', user.id, resolutionNotes)
    if (pc) {
      updateComputerStatus(pc.id, 'normal')
    }
    addActivityLog({
      userId: user.id,
      userName: user.name,
      action: 'resolve',
      resource: 'ticket',
      resourceId: ticket.id,
      details: `Menyelesaikan tiket: ${ticket.title}`,
    })
    toast.success('Tiket telah diselesaikan')
    setResolutionNotes('')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <Ticket className="h-5 w-5" />
              Detail Tiket
            </DialogTitle>
            <Badge variant="outline" className={status.color}>
              <StatusIcon className="mr-1 h-3 w-3" />
              {status.label}
            </Badge>
          </div>
          <DialogDescription>
            ID: {ticket.id}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Title & Description */}
          <div className="rounded-lg border bg-muted/30 p-4">
            <h4 className="font-semibold text-lg">{ticket.title}</h4>
            <div className="mt-2 flex items-center gap-3">
              <Badge className={priorityConfig[ticket.priority].color}>
                {priorityConfig[ticket.priority].label}
              </Badge>
              <Badge variant="outline">{categoryLabels[ticket.category]}</Badge>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Monitor className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Perangkat</p>
                <p className="font-medium">{pc?.assetId || ticket.pcId.toUpperCase()}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Pelapor</p>
                <p className="font-medium">{ticket.reporterName}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Tanggal Lapor</p>
                <p className="font-medium">
                  {new Date(ticket.createdAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>

            {ticket.assignedToName && (
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Wrench className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Ditugaskan ke</p>
                  <p className="font-medium">{ticket.assignedToName}</p>
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* Description */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Deskripsi Masalah</span>
            </div>
            <p className="text-sm text-muted-foreground bg-muted/30 rounded-lg p-3">
              {ticket.description}
            </p>
          </div>

          {/* Resolution Notes (if resolved) */}
          {ticket.status === 'selesai' && ticket.resolutionNotes && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 dark:bg-emerald-950/30">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span className="text-sm font-medium text-emerald-700">Catatan Penyelesaian</span>
              </div>
              <p className="text-sm text-muted-foreground">{ticket.resolutionNotes}</p>
              {ticket.resolvedAt && (
                <p className="text-xs text-muted-foreground mt-2">
                  Diselesaikan: {new Date(ticket.resolvedAt).toLocaleString('id-ID')}
                </p>
              )}
            </div>
          )}

          {/* Actions based on status */}
          {canVerify && (
            <div className="rounded-lg border p-4">
              <p className="text-sm font-medium mb-3">Tindakan Verifikasi</p>
              <Button onClick={handleVerify} className="w-full">
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Verifikasi Laporan
              </Button>
            </div>
          )}

          {canAssign && (
            <div className="rounded-lg border p-4 space-y-3">
              <p className="text-sm font-medium">Tugaskan Teknisi</p>
              <div className="flex gap-2">
                <Select value={assignTo} onValueChange={setAssignTo}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Pilih teknisi" />
                  </SelectTrigger>
                  <SelectContent>
                    {laboranUsers.map(u => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={handleAssign} disabled={!assignTo}>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Tugaskan
                </Button>
              </div>
              {ticket.status === 'diverifikasi' && !ticket.assignedTo && (
                <Button variant="outline" onClick={handleStartRepair} className="w-full">
                  <Wrench className="mr-2 h-4 w-4" />
                  Mulai Perbaikan Sendiri
                </Button>
              )}
            </div>
          )}

          {canResolve && (
            <div className="rounded-lg border p-4 space-y-3">
              <Label htmlFor="resolution">Catatan Penyelesaian</Label>
              <Textarea
                id="resolution"
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Jelaskan perbaikan yang dilakukan, komponen yang diganti, dll..."
                rows={3}
              />
              <Button onClick={handleResolve} className="w-full bg-emerald-600 hover:bg-emerald-700">
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Tandai Selesai
              </Button>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
