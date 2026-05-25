'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useData } from '@/lib/data-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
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
import { AlertTriangle, Monitor, Send } from 'lucide-react'
import type { TicketCategory, TicketPriority } from '@/lib/types'

const CATEGORIES: { value: TicketCategory; label: string }[] = [
  { value: 'hardware', label: 'Hardware' },
  { value: 'software', label: 'Software' },
  { value: 'jaringan', label: 'Jaringan' },
  { value: 'lainnya', label: 'Lainnya' },
]

const PRIORITIES: { value: TicketPriority; label: string; description: string }[] = [
  { value: 'rendah', label: 'Rendah', description: 'Tidak mengganggu penggunaan' },
  { value: 'sedang', label: 'Sedang', description: 'Mengganggu sebagian fungsi' },
  { value: 'tinggi', label: 'Tinggi', description: 'Tidak dapat digunakan' },
  { value: 'kritis', label: 'Kritis', description: 'Bahaya keamanan/keselamatan' },
]

interface TicketFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultPCId?: string
}

export function TicketForm({ open, onOpenChange, defaultPCId }: TicketFormProps) {
  const { user } = useAuth()
  const { computers, createTicket, addActivityLog } = useData()
  
  const [formData, setFormData] = useState({
    pcId: defaultPCId || '',
    category: '' as TicketCategory | '',
    priority: '' as TicketPriority | '',
    title: '',
    description: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.pcId) newErrors.pcId = 'Pilih PC yang bermasalah'
    if (!formData.category) newErrors.category = 'Pilih kategori masalah'
    if (!formData.priority) newErrors.priority = 'Pilih tingkat prioritas'
    if (!formData.title.trim()) newErrors.title = 'Judul laporan wajib diisi'
    if (!formData.description.trim()) newErrors.description = 'Deskripsi masalah wajib diisi'
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) return
    if (!validateForm()) return

    createTicket({
      reporterId: user.id,
      reporterName: user.name,
      pcId: formData.pcId,
      category: formData.category as TicketCategory,
      priority: formData.priority as TicketPriority,
      title: formData.title,
      description: formData.description,
    })

    addActivityLog({
      userId: user.id,
      userName: user.name,
      action: 'create',
      resource: 'ticket',
      details: `Melaporkan masalah: ${formData.title}`,
    })

    toast.success('Laporan berhasil dikirim', {
      description: 'Tim teknisi akan segera menindaklanjuti',
    })

    setFormData({
      pcId: '',
      category: '',
      priority: '',
      title: '',
      description: '',
    })
    onOpenChange(false)
  }

  const selectedPC = computers.find(c => c.id === formData.pcId)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Lapor Kerusakan / Masalah
          </DialogTitle>
          <DialogDescription>
            Laporkan masalah pada perangkat laboratorium. Teknisi akan segera menindaklanjuti.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* PC Selection */}
          <div className="space-y-2">
            <Label htmlFor="pcId">Perangkat yang Bermasalah</Label>
            <Select
              value={formData.pcId}
              onValueChange={(value) => setFormData(prev => ({ ...prev, pcId: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih PC" />
              </SelectTrigger>
              <SelectContent>
                {computers.map(pc => (
                  <SelectItem key={pc.id} value={pc.id}>
                    <div className="flex items-center gap-2">
                      <Monitor className="h-4 w-4" />
                      {pc.assetId} - Baris {pc.position.row}, Kolom {pc.position.col}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.pcId && <p className="text-xs text-destructive">{errors.pcId}</p>}
          </div>

          {/* Selected PC Info */}
          {selectedPC && (
            <div className="rounded-lg border bg-muted/30 p-3 text-sm">
              <p className="font-medium">{selectedPC.assetId}</p>
              <p className="text-muted-foreground">
                {selectedPC.specs.processor} | {selectedPC.specs.ram} | {selectedPC.specs.os}
              </p>
            </div>
          )}

          {/* Category & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Kategori</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData(prev => ({ ...prev, category: value as TicketCategory }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(cat => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && <p className="text-xs text-destructive">{errors.category}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="priority">Prioritas</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) => setFormData(prev => ({ ...prev, priority: value as TicketPriority }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih prioritas" />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map(pri => (
                    <SelectItem key={pri.value} value={pri.value}>
                      <div>
                        <span className="font-medium">{pri.label}</span>
                        <span className="text-muted-foreground text-xs ml-2">
                          - {pri.description}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.priority && <p className="text-xs text-destructive">{errors.priority}</p>}
            </div>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Judul Laporan</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Contoh: Keyboard tidak berfungsi"
            />
            {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Deskripsi Masalah</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Jelaskan masalah secara detail. Sertakan langkah-langkah yang sudah dilakukan jika ada..."
              rows={4}
            />
            {errors.description && <p className="text-xs text-destructive">{errors.description}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit">
              <Send className="mr-2 h-4 w-4" />
              Kirim Laporan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
