'use client'

import { useAuth } from '@/lib/auth-context'
import { useData } from '@/lib/data-context'
import { hasPermission } from '@/lib/permissions'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import {
  Calendar,
  Clock,
  Users,
  BookOpen,
  User,
  Package,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
} from 'lucide-react'
import type { Booking } from '@/lib/types'
import { useState } from 'react'

const statusConfig: Record<string, { color: string; label: string; icon: React.ComponentType<{ className?: string }> }> = {
  pending: { color: 'bg-amber-500/10 text-amber-600 border-amber-200', label: 'Menunggu Verifikasi', icon: Clock },
  verified: { color: 'bg-blue-500/10 text-blue-600 border-blue-200', label: 'Terverifikasi', icon: CheckCircle2 },
  approved: { color: 'bg-emerald-500/10 text-emerald-600 border-emerald-200', label: 'Disetujui', icon: CheckCircle2 },
  rejected: { color: 'bg-rose-500/10 text-rose-600 border-rose-200', label: 'Ditolak', icon: XCircle },
  cancelled: { color: 'bg-slate-500/10 text-slate-600 border-slate-200', label: 'Dibatalkan', icon: XCircle },
}

interface BookingDetailProps {
  booking: Booking | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function BookingDetail({ booking, open, onOpenChange }: BookingDetailProps) {
  const { user } = useAuth()
  const { updateBookingStatus, addActivityLog } = useData()
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')

  if (!booking || !user) return null

  const status = statusConfig[booking.status]
  const StatusIcon = status.icon

  const canVerify = hasPermission(user.role, 'verify', 'booking') && booking.status === 'pending'
  const canApprove = hasPermission(user.role, 'approve', 'booking') && booking.status === 'verified'
  const canReject = (canVerify || canApprove)

  const handleVerify = () => {
    updateBookingStatus(booking.id, 'verified', user.id)
    addActivityLog({
      userId: user.id,
      userName: user.name,
      action: 'verify',
      resource: 'booking',
      resourceId: booking.id,
      details: `Memverifikasi pemesanan ${booking.className}`,
    })
    toast.success('Pemesanan telah diverifikasi')
  }

  const handleApprove = () => {
    updateBookingStatus(booking.id, 'approved', user.id)
    addActivityLog({
      userId: user.id,
      userName: user.name,
      action: 'approve',
      resource: 'booking',
      resourceId: booking.id,
      details: `Menyetujui pemesanan ${booking.className}`,
    })
    toast.success('Pemesanan telah disetujui')
    onOpenChange(false)
  }

  const handleReject = () => {
    if (!rejectionReason.trim()) {
      toast.error('Alasan penolakan wajib diisi')
      return
    }
    updateBookingStatus(booking.id, 'rejected', user.id, rejectionReason)
    addActivityLog({
      userId: user.id,
      userName: user.name,
      action: 'reject',
      resource: 'booking',
      resourceId: booking.id,
      details: `Menolak pemesanan ${booking.className}: ${rejectionReason}`,
    })
    toast.success('Pemesanan telah ditolak')
    setShowRejectDialog(false)
    setRejectionReason('')
    onOpenChange(false)
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Detail Pemesanan
              </DialogTitle>
              <Badge variant="outline" className={status.color}>
                <StatusIcon className="mr-1 h-3 w-3" />
                {status.label}
              </Badge>
            </div>
            <DialogDescription>
              ID: {booking.id}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Subject & Class */}
            <div className="rounded-lg border bg-muted/30 p-4">
              <h4 className="font-semibold text-lg">{booking.subject}</h4>
              <p className="text-sm text-muted-foreground">Kelas: {booking.className}</p>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Tanggal</p>
                  <p className="font-medium">
                    {new Date(booking.date).toLocaleDateString('id-ID', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Clock className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Waktu</p>
                  <p className="font-medium">{booking.startTime} - {booking.endTime}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Jumlah Peserta</p>
                  <p className="font-medium">{booking.studentCount} orang</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Pemohon</p>
                  <p className="font-medium">{booking.requesterName}</p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Purpose */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Tujuan Kegiatan</span>
              </div>
              <p className="text-sm text-muted-foreground bg-muted/30 rounded-lg p-3">
                {booking.purpose}
              </p>
            </div>

            {/* Equipment */}
            {booking.equipmentNeeded.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Peralatan Dibutuhkan</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {booking.equipmentNeeded.map((eq, idx) => (
                    <Badge key={idx} variant="secondary">
                      {eq}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Rejection Reason */}
            {booking.status === 'rejected' && booking.rejectionReason && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  <span className="text-sm font-medium text-destructive">Alasan Penolakan</span>
                </div>
                <p className="text-sm text-muted-foreground">{booking.rejectionReason}</p>
              </div>
            )}

            {/* Approval Timeline */}
            {(booking.verifiedAt || booking.approvedAt) && (
              <div className="rounded-lg bg-muted/30 p-4 space-y-2">
                <p className="text-sm font-medium">Riwayat Persetujuan</p>
                {booking.verifiedAt && (
                  <p className="text-xs text-muted-foreground">
                    Diverifikasi pada {new Date(booking.verifiedAt).toLocaleString('id-ID')}
                  </p>
                )}
                {booking.approvedAt && (
                  <p className="text-xs text-muted-foreground">
                    Disetujui pada {new Date(booking.approvedAt).toLocaleString('id-ID')}
                  </p>
                )}
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            {canReject && (
              <Button
                variant="outline"
                className="text-destructive hover:text-destructive"
                onClick={() => setShowRejectDialog(true)}
              >
                <XCircle className="mr-2 h-4 w-4" />
                Tolak
              </Button>
            )}
            {canVerify && (
              <Button onClick={handleVerify}>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Verifikasi
              </Button>
            )}
            {canApprove && (
              <Button onClick={handleApprove} className="bg-emerald-600 hover:bg-emerald-700">
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Setujui
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <AlertDialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tolak Pemesanan</AlertDialogTitle>
            <AlertDialogDescription>
              Berikan alasan penolakan pemesanan ini. Alasan akan dikirimkan kepada pemohon.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Masukkan alasan penolakan..."
            rows={3}
          />
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setRejectionReason('')}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleReject}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Tolak Pemesanan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
