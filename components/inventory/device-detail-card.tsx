'use client'

import type { Computer } from '@/lib/types'
import { useAuth } from '@/lib/auth-context'
import { useData } from '@/lib/data-context'
import { hasPermission } from '@/lib/permissions'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Monitor,
  Cpu,
  HardDrive,
  MemoryStick,
  MonitorSmartphone,
  Package,
  Calendar,
  Wrench,
  AlertTriangle,
  CheckCircle,
  X,
} from 'lucide-react'
import { toast } from 'sonner'

const statusConfig = {
  normal: {
    label: 'Normal',
    color: 'bg-emerald-500/10 text-emerald-600 border-emerald-500',
    icon: CheckCircle,
  },
  maintenance: {
    label: 'Pemeliharaan',
    color: 'bg-amber-500/10 text-amber-600 border-amber-500',
    icon: Wrench,
  },
  rusak: {
    label: 'Rusak',
    color: 'bg-rose-500/10 text-rose-600 border-rose-500',
    icon: AlertTriangle,
  },
}

interface DeviceDetailCardProps {
  computer: Computer
  onClose?: () => void
}

export function DeviceDetailCard({ computer, onClose }: DeviceDetailCardProps) {
  const { user } = useAuth()
  const { updateComputerStatus, addActivityLog } = useData()

  const canEdit = user && hasPermission(user.role, 'edit', 'inventory')
  const status = statusConfig[computer.status]

  const handleStatusChange = (newStatus: Computer['status']) => {
    updateComputerStatus(computer.id, newStatus)
    addActivityLog({
      userId: user!.id,
      userName: user!.name,
      action: 'update_status',
      resource: 'inventory',
      resourceId: computer.id,
      details: `Mengubah status ${computer.assetId} menjadi ${statusConfig[newStatus].label}`,
    })
    toast.success(`Status ${computer.assetId} diubah menjadi ${statusConfig[newStatus].label}`)
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <Monitor className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">{computer.assetId}</CardTitle>
              <CardDescription>
                Posisi: Baris {computer.position.row}, Kolom {computer.position.col}
              </CardDescription>
            </div>
          </div>
          {onClose && (
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Status */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Status</span>
          {canEdit ? (
            <Select value={computer.status} onValueChange={(v) => handleStatusChange(v as Computer['status'])}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="normal">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-600" />
                    Normal
                  </div>
                </SelectItem>
                <SelectItem value="maintenance">
                  <div className="flex items-center gap-2">
                    <Wrench className="h-4 w-4 text-amber-600" />
                    Pemeliharaan
                  </div>
                </SelectItem>
                <SelectItem value="rusak">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-rose-600" />
                    Rusak
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          ) : (
            <Badge variant="outline" className={cn('gap-1.5', status.color)}>
              <status.icon className="h-3 w-3" />
              {status.label}
            </Badge>
          )}
        </div>

        {computer.notes && (
          <div className="rounded-lg bg-muted/50 p-3 text-sm">
            <p className="font-medium text-muted-foreground">Catatan:</p>
            <p>{computer.notes}</p>
          </div>
        )}

        <Separator />

        {/* Specifications */}
        <div>
          <h4 className="mb-3 font-medium">Spesifikasi</h4>
          <div className="grid gap-3">
            <div className="flex items-center gap-3 text-sm">
              <Cpu className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Prosesor:</span>
              <span className="font-medium">{computer.specs.processor}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <MemoryStick className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">RAM:</span>
              <span className="font-medium">{computer.specs.ram}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <HardDrive className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Penyimpanan:</span>
              <span className="font-medium">{computer.specs.storage}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <MonitorSmartphone className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Monitor:</span>
              <span className="font-medium">{computer.specs.monitor}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Package className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">OS:</span>
              <span className="font-medium">{computer.specs.os}</span>
            </div>
          </div>
        </div>

        <Separator />

        {/* Installed Software */}
        <div>
          <h4 className="mb-3 font-medium">Software Terinstall</h4>
          <div className="flex flex-wrap gap-2">
            {computer.installedSoftware.map((software) => (
              <Badge key={software} variant="secondary">
                {software}
              </Badge>
            ))}
          </div>
        </div>

        <Separator />

        {/* Maintenance History */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h4 className="font-medium">Riwayat Pemeliharaan</h4>
            {computer.lastMaintenance && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                Terakhir: {new Date(computer.lastMaintenance).toLocaleDateString('id-ID')}
              </span>
            )}
          </div>
          <ScrollArea className="h-32">
            {computer.maintenanceHistory.length === 0 ? (
              <p className="text-sm text-muted-foreground">Belum ada riwayat pemeliharaan</p>
            ) : (
              <div className="space-y-3">
                {computer.maintenanceHistory.map((record) => (
                  <div key={record.id} className="rounded-lg bg-muted/50 p-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="capitalize">
                        {record.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(record.date).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                    <p className="mt-2 text-sm">{record.description}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Teknisi: {record.technician}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  )
}
