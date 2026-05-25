'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useData } from '@/lib/data-context'
import { labConfig } from '@/lib/mock-data'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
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
import { Alert, AlertDescription } from '@/components/ui/alert'
import { toast } from 'sonner'
import { AlertTriangle, Calendar, Clock, Users, BookOpen } from 'lucide-react'

const TIME_SLOTS = [
  '07:00', '08:00', '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00'
]

const EQUIPMENT_OPTIONS = [
  { id: 'proyektor', label: 'Proyektor' },
  { id: 'speaker', label: 'Speaker' },
  { id: 'webcam', label: 'Webcam/Kamera' },
  { id: 'usb', label: 'Kabel USB-C' },
  { id: 'hdmi', label: 'Kabel HDMI' },
  { id: 'whiteboard', label: 'Papan Tulis' },
]

interface BookingFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultDate?: string
}

export function BookingForm({ open, onOpenChange, defaultDate }: BookingFormProps) {
  const { user } = useAuth()
  const { bookings, computers, createBooking, addActivityLog } = useData()
  
  const [formData, setFormData] = useState({
    date: defaultDate || '',
    startTime: '',
    endTime: '',
    subject: '',
    className: '',
    studentCount: '',
    purpose: '',
    equipment: [] as string[],
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [conflict, setConflict] = useState<string | null>(null)

  const availablePCs = computers.filter(c => c.status === 'normal').length

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.date) newErrors.date = 'Tanggal wajib diisi'
    if (!formData.startTime) newErrors.startTime = 'Jam mulai wajib diisi'
    if (!formData.endTime) newErrors.endTime = 'Jam selesai wajib diisi'
    if (!formData.subject) newErrors.subject = 'Mata kuliah wajib diisi'
    if (!formData.className) newErrors.className = 'Nama kelas wajib diisi'
    if (!formData.studentCount) newErrors.studentCount = 'Jumlah mahasiswa wajib diisi'
    if (!formData.purpose) newErrors.purpose = 'Keterangan tujuan wajib diisi'

    if (formData.startTime && formData.endTime) {
      if (formData.startTime >= formData.endTime) {
        newErrors.endTime = 'Jam selesai harus lebih besar dari jam mulai'
      }
    }

    const studentNum = parseInt(formData.studentCount)
    if (studentNum > availablePCs) {
      newErrors.studentCount = `Jumlah mahasiswa melebihi kapasitas PC yang tersedia (${availablePCs} unit)`
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const checkConflict = () => {
    if (!formData.date || !formData.startTime || !formData.endTime) {
      setConflict(null)
      return false
    }

    const conflictingBooking = bookings.find(booking => {
      if (booking.date !== formData.date) return false
      if (booking.status === 'rejected' || booking.status === 'cancelled') return false

      const existingStart = booking.startTime
      const existingEnd = booking.endTime
      const newStart = formData.startTime
      const newEnd = formData.endTime

      return (
        (newStart >= existingStart && newStart < existingEnd) ||
        (newEnd > existingStart && newEnd <= existingEnd) ||
        (newStart <= existingStart && newEnd >= existingEnd)
      )
    })

    if (conflictingBooking) {
      setConflict(
        `Terdapat jadwal yang bertabrakan: ${conflictingBooking.subject} (${conflictingBooking.className}) pukul ${conflictingBooking.startTime} - ${conflictingBooking.endTime}`
      )
      return true
    }

    setConflict(null)
    return false
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return
    if (checkConflict()) {
      toast.error('Tidak dapat membuat pemesanan karena jadwal bertabrakan')
      return
    }

    createBooking({
      requesterId: user!.id,
      requesterName: user!.name,
      date: formData.date,
      startTime: formData.startTime,
      endTime: formData.endTime,
      subject: formData.subject,
      className: formData.className,
      studentCount: parseInt(formData.studentCount),
      equipmentNeeded: formData.equipment,
      purpose: formData.purpose,
    })

    addActivityLog({
      userId: user!.id,
      userName: user!.name,
      action: 'create',
      resource: 'booking',
      details: `Membuat pemesanan baru untuk ${formData.className}`,
    })

    toast.success('Pemesanan berhasil dibuat', {
      description: 'Menunggu verifikasi dari laboran',
    })

    setFormData({
      date: '',
      startTime: '',
      endTime: '',
      subject: '',
      className: '',
      studentCount: '',
      purpose: '',
      equipment: [],
    })
    onOpenChange(false)
  }

  const handleEquipmentChange = (equipmentId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      equipment: checked
        ? [...prev.equipment, equipmentId]
        : prev.equipment.filter(e => e !== equipmentId),
    }))
  }

  // Check conflict when time changes
  const handleTimeChange = (field: 'startTime' | 'endTime', value: string) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value }
      return updated
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Buat Pemesanan Laboratorium
          </DialogTitle>
          <DialogDescription>
            Isi formulir berikut untuk mengajukan pemesanan jadwal laboratorium.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Date */}
          <div className="space-y-2">
            <Label htmlFor="date">Tanggal</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              min={new Date().toISOString().split('T')[0]}
            />
            {errors.date && <p className="text-xs text-destructive">{errors.date}</p>}
          </div>

          {/* Time Slots */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">Jam Mulai</Label>
              <Select
                value={formData.startTime}
                onValueChange={(value) => handleTimeChange('startTime', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih jam" />
                </SelectTrigger>
                <SelectContent>
                  {TIME_SLOTS.map(time => (
                    <SelectItem key={time} value={time}>
                      {time}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.startTime && <p className="text-xs text-destructive">{errors.startTime}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime">Jam Selesai</Label>
              <Select
                value={formData.endTime}
                onValueChange={(value) => handleTimeChange('endTime', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih jam" />
                </SelectTrigger>
                <SelectContent>
                  {TIME_SLOTS.map(time => (
                    <SelectItem key={time} value={time}>
                      {time}
                    </SelectItem>
                  ))}
                  <SelectItem value="17:00">17:00</SelectItem>
                </SelectContent>
              </Select>
              {errors.endTime && <p className="text-xs text-destructive">{errors.endTime}</p>}
            </div>
          </div>

          {/* Conflict Warning */}
          {conflict && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{conflict}</AlertDescription>
            </Alert>
          )}

          {/* Subject & Class */}
          <div className="space-y-2">
            <Label htmlFor="subject">Mata Kuliah / Mata Pelajaran</Label>
            <Input
              id="subject"
              value={formData.subject}
              onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
              placeholder="Contoh: Praktikum Pemrograman Web"
            />
            {errors.subject && <p className="text-xs text-destructive">{errors.subject}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="className">Nama Kelas</Label>
              <Input
                id="className"
                value={formData.className}
                onChange={(e) => setFormData(prev => ({ ...prev, className: e.target.value }))}
                placeholder="Contoh: TI-2A"
              />
              {errors.className && <p className="text-xs text-destructive">{errors.className}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="studentCount">Jumlah Mahasiswa</Label>
              <Input
                id="studentCount"
                type="number"
                min="1"
                max={labConfig.capacity}
                value={formData.studentCount}
                onChange={(e) => setFormData(prev => ({ ...prev, studentCount: e.target.value }))}
                placeholder={`Maks. ${availablePCs}`}
              />
              {errors.studentCount && <p className="text-xs text-destructive">{errors.studentCount}</p>}
            </div>
          </div>

          {/* Purpose */}
          <div className="space-y-2">
            <Label htmlFor="purpose">Keterangan / Tujuan</Label>
            <Textarea
              id="purpose"
              value={formData.purpose}
              onChange={(e) => setFormData(prev => ({ ...prev, purpose: e.target.value }))}
              placeholder="Jelaskan kegiatan yang akan dilakukan..."
              rows={3}
            />
            {errors.purpose && <p className="text-xs text-destructive">{errors.purpose}</p>}
          </div>

          {/* Equipment */}
          <div className="space-y-2">
            <Label>Peralatan Tambahan yang Dibutuhkan</Label>
            <div className="grid grid-cols-2 gap-2">
              {EQUIPMENT_OPTIONS.map(equipment => (
                <div key={equipment.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={equipment.id}
                    checked={formData.equipment.includes(equipment.label)}
                    onCheckedChange={(checked) =>
                      handleEquipmentChange(equipment.label, checked === true)
                    }
                  />
                  <label
                    htmlFor={equipment.id}
                    className="text-sm leading-none cursor-pointer"
                  >
                    {equipment.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Capacity Info */}
          <div className="rounded-lg bg-muted/50 p-3 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>Kapasitas tersedia: <strong className="text-foreground">{availablePCs}</strong> unit PC dari total {labConfig.capacity}</span>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" onClick={checkConflict}>
              <BookOpen className="mr-2 h-4 w-4" />
              Ajukan Pemesanan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
