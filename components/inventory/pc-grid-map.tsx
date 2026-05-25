'use client'

import { useState } from 'react'
import type { Computer } from '@/lib/types'
import { labConfig } from '@/lib/mock-data'
import { useData } from '@/lib/data-context'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Monitor, CheckCircle, Wrench, AlertCircle, Plus } from 'lucide-react'
import { DeviceForm } from './device-form'

const statusConfig = {
  normal: {
    label: 'Tersedia',
    color: 'bg-emerald-500 hover:bg-emerald-600',
    borderColor: 'border-emerald-500',
    icon: CheckCircle,
    textColor: 'text-emerald-600',
  },
  maintenance: {
    label: 'Pemeliharaan',
    color: 'bg-amber-500 hover:bg-amber-600',
    borderColor: 'border-amber-500',
    icon: Wrench,
    textColor: 'text-amber-600',
  },
  rusak: {
    label: 'Rusak',
    color: 'bg-rose-500 hover:bg-rose-600',
    borderColor: 'border-rose-500',
    icon: AlertCircle,
    textColor: 'text-rose-600',
  },
}

interface PCGridMapProps {
  onSelectPC?: (device: Computer) => void
  selectedPCId?: string
}

export function PCGridMap({ onSelectPC, selectedPCId }: PCGridMapProps) {
  const { computers } = useData()
  const [hoveredPC, setHoveredPC] = useState<string | null>(null)
  const [showDeviceForm, setShowDeviceForm] = useState(false)
  const [editingDevice, setEditingDevice] = useState<Computer | null>(null)

  const grid: (Computer | null)[][] = Array.from({ length: labConfig.gridRows }, () =>
    Array.from({ length: labConfig.gridCols }, () => null)
  )

  computers.forEach((device) => {
    const row = device.position.row
    const col = device.position.col

    if (row > 0 && row <= labConfig.gridRows && col > 0 && col <= labConfig.gridCols) {
      grid[row - 1][col - 1] = device
    }
  })

  const statusCounts = {
    normal: computers.filter((d) => d.status === 'normal').length,
    maintenance: computers.filter((d) => d.status === 'maintenance').length,
    rusak: computers.filter((d) => d.status === 'rusak').length,
  }

  const handleAddDevice = () => {
    setEditingDevice(null)
    setShowDeviceForm(true)
  }

  const handleEditDevice = (device: Computer) => {
    setEditingDevice(device)
    setShowDeviceForm(true)
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Peta Laboratorium</CardTitle>
              <CardDescription>
                {labConfig.name} - {labConfig.location}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={handleAddDevice} className="gap-2">
                <Plus className="h-4 w-4" />
                Tambah PC
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            {Object.entries(statusConfig).map(([status, config]) => (
              <Badge
                key={status}
                variant="outline"
                className={cn('gap-1.5', config.borderColor)}
              >
                <config.icon className={cn('h-3 w-3', config.textColor)} />
                <span>{config.label}</span>
                <span className="ml-1 font-bold">
                  {statusCounts[status as keyof typeof statusCounts]}
                </span>
              </Badge>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {/* Lab Layout Indicator */}
          <div className="mb-4 flex items-center justify-between rounded-lg bg-muted/50 px-4 py-2 text-sm">
            <span className="text-muted-foreground">Pintu Masuk</span>
            <span className="text-muted-foreground">Papan Tulis / Proyektor</span>
          </div>

          {/* PC Grid */}
          <TooltipProvider>
            <div className="overflow-x-auto">
              <div
                className="mx-auto grid gap-3"
                style={{
                  gridTemplateColumns: `repeat(${labConfig.gridCols}, minmax(0, 1fr))`,
                  maxWidth: `${labConfig.gridCols * 80}px`,
                }}
              >
                {grid.map((row, rowIndex) =>
                  row.map((device, colIndex) => {
                    if (!device) {
                      return (
                        <Tooltip key={`empty-${rowIndex}-${colIndex}`}>
                          <TooltipTrigger asChild>
                            <button
                              type="button"
                              onClick={handleAddDevice}
                              className="aspect-square rounded-lg border-2 border-dashed border-muted bg-muted/20 transition-colors hover:border-primary hover:bg-primary/10"
                            />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Klik untuk menambah PC di posisi {rowIndex + 1},{colIndex + 1}</p>
                          </TooltipContent>
                        </Tooltip>
                      )
                    }

                    const status = statusConfig[device.status] || statusConfig.normal
                    const isSelected = selectedPCId === device.id
                    const isHovered = hoveredPC === device.id

                    return (
                      <Tooltip key={device.id}>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            className={cn(
                              'aspect-square h-auto w-full flex-col gap-1 p-2 transition-all',
                              status.color,
                              'text-white',
                              isSelected && 'ring-2 ring-primary ring-offset-2',
                              isHovered && 'scale-105'
                            )}
                            onClick={() => {
                              onSelectPC?.(device)
                              handleEditDevice(device)
                            }}
                            onMouseEnter={() => setHoveredPC(device.id)}
                            onMouseLeave={() => setHoveredPC(null)}
                          >
                            <Monitor className="h-5 w-5" />
                            <span className="text-xs font-medium">
                              {device.assetId}
                            </span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-xs">
                          <div className="space-y-1">
                            <p className="font-semibold">{device.assetId}</p>
                            <p className="text-xs">
                              Status: <span className={status.textColor}>{status.label}</span>
                            </p>
                            {device.specs?.processor && <p className="text-xs">{device.specs.processor}</p>}
                            {device.specs?.ram && <p className="text-xs">{device.specs.ram}</p>}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    )
                  })
                )}
              </div>
            </div>
          </TooltipProvider>

          {/* Row Labels */}
          <div className="mt-4 flex justify-center gap-4 text-xs text-muted-foreground">
            <span>Baris 1 (Depan)</span>
            <span>-</span>
            <span>Baris {labConfig.gridRows} (Belakang)</span>
          </div>

          {/* Total Info */}
          <div className="mt-4 rounded-lg bg-muted/50 p-3 text-center text-sm">
            <span className="text-muted-foreground">Total Perangkat: </span>
            <span className="font-semibold">{computers.length}</span>
            <span className="text-muted-foreground"> dari </span>
            <span className="font-semibold">{labConfig.gridRows * labConfig.gridCols}</span>
            <span className="text-muted-foreground"> slot</span>
          </div>
        </CardContent>
      </Card>

      <DeviceForm
        open={showDeviceForm}
        onOpenChange={setShowDeviceForm}
        device={editingDevice}
        labConfig={{ gridRows: labConfig.gridRows, gridCols: labConfig.gridCols }}
        onSuccess={() => {}}
      />
    </>
  )
}
