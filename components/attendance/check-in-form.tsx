'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useData } from '@/lib/data-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { UserCheck, Monitor, Clock, AlertTriangle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

const SESSION_TYPES = [
  { value: 'praktikum', label: 'Praktikum' },
  { value: 'tugas', label: 'Mengerjakan Tugas' },
  { value: 'penelitian', label: 'Penelitian' },
  { value: 'lainnya', label: 'Lainnya' },
]

interface CheckInFormProps {
  onSuccess?: () => void
}

export function CheckInForm({ onSuccess }: CheckInFormProps) {
  const { user } = useAuth()
  const { computers, attendance, checkIn, addActivityLog } = useData()
  
  const [formData, setFormData] = useState({
    pcId: '',
    sessionType: '' as 'praktikum' | 'tugas' | 'penelitian' | 'lainnya' | '',
    notes: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Get available PCs (normal status and not currently in use)
  const today = new Date().toISOString().split('T')[0]
  const currentlyInUse = attendance
    .filter(a => a.date === today && !a.checkOutTime)
    .map(a => a.pcId)
  
  const availablePCs = computers.filter(
    pc => pc.status === 'normal' && !currentlyInUse.includes(pc.id)
  )

  // Check if user already has an active session
  const activeSession = attendance.find(
    a => a.date === today && !a.checkOutTime && a.visitorId === user?.id
  )

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.pcId) newErrors.pcId = 'Pilih PC yang akan digunakan'
    if (!formData.sessionType) newErrors.sessionType = 'Pilih jenis sesi'
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) return
    if (!validateForm()) return

    const now = new Date()
    const checkInTime = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })

    checkIn({
      visitorId: user.id,
      visitorName: user.name,
      nim: user.nim,
      pcId: formData.pcId,
      checkInTime,
      date: today,
      sessionType: formData.sessionType as 'praktikum' | 'tugas' | 'penelitian' | 'lainnya',
      notes: formData.notes || undefined,
    })

    addActivityLog({
      userId: user.id,
      userName: user.name,
      action: 'check_in',
      resource: 'attendance',
      details: `Check-in di ${formData.pcId.toUpperCase()}`,
    })

    toast.success('Check-in berhasil!', {
      description: `Anda tercatat menggunakan ${formData.pcId.toUpperCase()}`,
    })

    setFormData({ pcId: '', sessionType: '', notes: '' })
    onSuccess?.()
  }

  if (activeSession) {
    const pc = computers.find(c => c.id === activeSession.pcId)
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-emerald-600">
            <UserCheck className="h-5 w-5" />
            Sesi Aktif
          </CardTitle>
          <CardDescription>
            Anda sudah memiliki sesi aktif hari ini
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border bg-emerald-50 p-4 dark:bg-emerald-950/30">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Monitor className="h-6 w-6" />
              </div>
              <div>
                <p className="font-semibold">{pc?.assetId || activeSession.pcId.toUpperCase()}</p>
                <p className="text-sm text-muted-foreground">
                  Check-in: {activeSession.checkInTime}
                </p>
              </div>
            </div>
          </div>
          <Alert>
            <Clock className="h-4 w-4" />
            <AlertDescription>
              Jangan lupa untuk melakukan check-out sebelum meninggalkan laboratorium.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCheck className="h-5 w-5" />
          Check-In Laboratorium
        </CardTitle>
        <CardDescription>
          Daftarkan kehadiran Anda sebelum menggunakan fasilitas lab
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* User Info */}
          <div className="rounded-lg border bg-muted/30 p-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Nama</p>
                <p className="font-medium">{user?.name}</p>
              </div>
              <div>
                <p className="text-muted-foreground">NIM/NIP</p>
                <p className="font-medium font-mono">{user?.nim || user?.nip || '-'}</p>
              </div>
            </div>
          </div>

          {/* PC Selection */}
          <div className="space-y-2">
            <Label htmlFor="pcId">Pilih Komputer</Label>
            <Select
              value={formData.pcId}
              onValueChange={(value) => setFormData(prev => ({ ...prev, pcId: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih PC yang akan digunakan" />
              </SelectTrigger>
              <SelectContent>
                {availablePCs.length > 0 ? (
                  availablePCs.map(pc => (
                    <SelectItem key={pc.id} value={pc.id}>
                      {pc.assetId} - Baris {pc.position.row}, Kolom {pc.position.col}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="_none" disabled>
                    Tidak ada PC tersedia
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
            {errors.pcId && <p className="text-xs text-destructive">{errors.pcId}</p>}
            <p className="text-xs text-muted-foreground">
              {availablePCs.length} PC tersedia dari {computers.filter(c => c.status === 'normal').length} PC aktif
            </p>
          </div>

          {/* Session Type */}
          <div className="space-y-2">
            <Label htmlFor="sessionType">Jenis Kegiatan</Label>
            <Select
              value={formData.sessionType}
              onValueChange={(value) => setFormData(prev => ({ ...prev, sessionType: value as typeof formData.sessionType }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih jenis kegiatan" />
              </SelectTrigger>
              <SelectContent>
                {SESSION_TYPES.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.sessionType && <p className="text-xs text-destructive">{errors.sessionType}</p>}
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Catatan (Opsional)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Contoh: Praktikum Pemrograman Web, Tugas Akhir, dll."
              rows={2}
            />
          </div>

          {availablePCs.length === 0 && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Semua PC sedang digunakan atau dalam perbaikan. Silakan coba lagi nanti.
              </AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={availablePCs.length === 0}
          >
            <UserCheck className="mr-2 h-4 w-4" />
            Check-In Sekarang
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
