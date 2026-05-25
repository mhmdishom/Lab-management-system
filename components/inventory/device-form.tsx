'use client'

import { useState, useEffect, type FormEvent } from 'react'
import { useData } from '@/lib/data-context'
import { labConfig as defaultLabConfig } from '@/lib/mock-data'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import { Monitor, Plus, Save } from 'lucide-react'

import type { Computer } from '@/lib/types'

interface DeviceFormProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  device?: Computer | null
  labConfig?: {
    gridRows: number
    gridCols: number
  }
  onSuccess?: () => void
}

export function DeviceForm({ open, onOpenChange, device, labConfig, onSuccess }: DeviceFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [name, setName] = useState('')
  const [positionRow, setPositionRow] = useState(1)
  const [positionCol, setPositionCol] = useState(1)
  const [status, setStatus] = useState<Computer['status']>('normal')
  const [cpu, setCpu] = useState('')
  const [ram, setRam] = useState('')
  const [storage, setStorage] = useState('')
  const [os, setOs] = useState('')
  const [monitor, setMonitor] = useState('')

  const { createComputer, updateComputer } = useData()
  const isEditing = !!device
  const effectiveLabConfig = labConfig ?? defaultLabConfig
  const isDialogMode = open !== undefined && onOpenChange !== undefined
  const handleCancel = () => onOpenChange?.(false)

  useEffect(() => {
    if (device) {
      setName(device.assetId)
      setPositionRow(device.position.row)
      setPositionCol(device.position.col)
      setStatus(device.status)
      setCpu(device.specs?.processor || '')
      setRam(device.specs?.ram || '')
      setStorage(device.specs?.storage || '')
      setOs(device.specs?.os || '')
      setMonitor(device.specs?.monitor || '')
    } else {
      // Reset form for new device
      setName('AST-PC-')
      setPositionRow(1)
      setPositionCol(1)
      setStatus('normal')
      setCpu('Intel Core i5-10400')
      setRam('16GB DDR4')
      setStorage('512GB SSD')
      setOs('Windows 11 Pro')
      setMonitor('24" Full HD')
    }
  }, [device, open])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const specs = {
        processor: cpu,
        ram,
        storage,
        os,
        monitor,
      }

      if (isEditing && device) {
        updateComputer(device.id, {
          assetId: name,
          position: { row: positionRow, col: positionCol },
          status,
          specs,
        })
        toast.success('Perangkat berhasil diperbarui')
      } else {
        createComputer({
          assetId: name,
          position: { row: positionRow, col: positionCol },
          status,
          specs,
          installedSoftware: ['Microsoft Office 365', 'Visual Studio Code'],
          notes: '',
        })
        toast.success('Perangkat berhasil ditambahkan')
      }

      onSuccess?.()
      handleCancel()
    } catch (error) {
      console.error('Error saving device:', error)
      toast.error('Gagal menyimpan perangkat')
    } finally {
      setIsLoading(false)
    }
  }

  const headerContent = (
    <>
      {isDialogMode ? (
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Monitor className="h-5 w-5" />
            {isEditing ? 'Edit Perangkat' : 'Tambah Perangkat Baru'}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Perbarui informasi perangkat'
              : 'Tambahkan perangkat baru ke inventaris laboratorium'
            }
          </DialogDescription>
        </DialogHeader>
      ) : (
        <div className="flex flex-col gap-2 text-center sm:text-left">
          <div className="flex items-center justify-center gap-2 text-lg font-semibold sm:justify-start">
            <Monitor className="h-5 w-5" />
            {isEditing ? 'Edit Perangkat' : 'Tambah Perangkat Baru'}
          </div>
          <p className="text-muted-foreground text-sm">
            {isEditing
              ? 'Perbarui informasi perangkat'
              : 'Tambahkan perangkat baru ke inventaris laboratorium'
            }
          </p>
        </div>
      )}
    </>
  )

  const footerContent = (
    <>
      {isDialogMode ? (
        <DialogFooter>
          <Button type="button" variant="outline" onClick={handleCancel}>
            Batal
          </Button>
          <Button type="submit" disabled={isLoading} className="gap-2">
            {isEditing ? (
              <>
                <Save className="h-4 w-4" />
                {isLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                {isLoading ? 'Menambahkan...' : 'Tambah Perangkat'}
              </>
            )}
          </Button>
        </DialogFooter>
      ) : (
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="submit" disabled={isLoading} className="gap-2">
            {isEditing ? (
              <>
                <Save className="h-4 w-4" />
                {isLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                {isLoading ? 'Menambahkan...' : 'Tambah Perangkat'}
              </>
            )}
          </Button>
        </div>
      )}
    </>
  )

  const formContent = (
    <div className={isDialogMode ? undefined : 'max-w-2xl mx-auto rounded-3xl border bg-background/80 p-6 shadow-sm ring-1 ring-border'}>
      {headerContent}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Nama/ID Perangkat</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="PC-01"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="normal">Tersedia</SelectItem>
                <SelectItem value="maintenance">Pemeliharaan</SelectItem>
                <SelectItem value="rusak">Rusak</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="positionRow">Posisi Baris (1-{effectiveLabConfig.gridRows})</Label>
            <Input
              id="positionRow"
              type="number"
              min={1}
              max={effectiveLabConfig.gridRows}
              value={positionRow}
              onChange={(e) => setPositionRow(parseInt(e.target.value) || 1)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="positionCol">Posisi Kolom (1-{effectiveLabConfig.gridCols})</Label>
            <Input
              id="positionCol"
              type="number"
              min={1}
              max={effectiveLabConfig.gridCols}
              value={positionCol}
              onChange={(e) => setPositionCol(parseInt(e.target.value) || 1)}
              required
            />
          </div>
        </div>

        <div className="border-t pt-4">
          <h4 className="mb-3 text-sm font-medium">Spesifikasi Perangkat</h4>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="cpu">Processor</Label>
              <Input
                id="cpu"
                value={cpu}
                onChange={(e) => setCpu(e.target.value)}
                placeholder="Intel Core i5-10400"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ram">RAM</Label>
              <Input
                id="ram"
                value={ram}
                onChange={(e) => setRam(e.target.value)}
                placeholder="16GB DDR4"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="storage">Storage</Label>
              <Input
                id="storage"
                value={storage}
                onChange={(e) => setStorage(e.target.value)}
                placeholder="512GB SSD"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="os">Sistem Operasi</Label>
              <Input
                id="os"
                value={os}
                onChange={(e) => setOs(e.target.value)}
                placeholder="Windows 11 Pro"
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="monitor">Monitor</Label>
              <Input
                id="monitor"
                value={monitor}
                onChange={(e) => setMonitor(e.target.value)}
                placeholder="24 inch Full HD"
              />
            </div>
          </div>
        </div>

        {footerContent}
      </form>
    </div>
  )

  if (isDialogMode) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl">{formContent}</DialogContent>
      </Dialog>
    )
  }

  return formContent
}
