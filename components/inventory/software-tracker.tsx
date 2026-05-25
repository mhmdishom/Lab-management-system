'use client'

import { useData } from '@/lib/data-context'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Package, AlertTriangle, CheckCircle, Clock } from 'lucide-react'

const statusConfig = {
  active: {
    label: 'Aktif',
    color: 'bg-emerald-500/10 text-emerald-600 border-emerald-500',
    icon: CheckCircle,
  },
  expiring_soon: {
    label: 'Segera Berakhir',
    color: 'bg-amber-500/10 text-amber-600 border-amber-500',
    icon: Clock,
  },
  expired: {
    label: 'Kadaluarsa',
    color: 'bg-rose-500/10 text-rose-600 border-rose-500',
    icon: AlertTriangle,
  },
}

const licenseTypeLabels = {
  perpetual: 'Permanen',
  subscription: 'Berlangganan',
  open_source: 'Open Source',
}

export function SoftwareTracker() {
  const { licenses } = useData()

  const expiringCount = licenses.filter((l) => l.status === 'expiring_soon').length
  const expiredCount = licenses.filter((l) => l.status === 'expired').length

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Lisensi Software
            </CardTitle>
            <CardDescription>
              Pelacakan lisensi dan masa berlaku
            </CardDescription>
          </div>
          <div className="flex gap-2">
            {expiringCount > 0 && (
              <Badge variant="outline" className="gap-1 border-amber-500 text-amber-600">
                <Clock className="h-3 w-3" />
                {expiringCount} segera berakhir
              </Badge>
            )}
            {expiredCount > 0 && (
              <Badge variant="outline" className="gap-1 border-rose-500 text-rose-600">
                <AlertTriangle className="h-3 w-3" />
                {expiredCount} kadaluarsa
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-4">
            {licenses.map((license) => {
              const status = statusConfig[license.status]
              const usagePercent = (license.usedSeats / license.totalSeats) * 100

              return (
                <div
                  key={license.id}
                  className="rounded-lg border p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{license.name}</h4>
                        <Badge variant="outline" className={cn('text-xs', status.color)}>
                          <status.icon className="mr-1 h-3 w-3" />
                          {status.label}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {license.vendor} • {licenseTypeLabels[license.licenseType]}
                      </p>
                    </div>
                    {license.expiryDate && (
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Berakhir</p>
                        <p className="text-sm font-medium">
                          {new Date(license.expiryDate).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Penggunaan Kursi</span>
                      <span className="font-medium">
                        {license.usedSeats} / {license.totalSeats}
                      </span>
                    </div>
                    <Progress
                      value={usagePercent}
                      className={cn(
                        'h-2',
                        usagePercent > 90 && 'bg-rose-100 [&>div]:bg-rose-500',
                        usagePercent > 75 && usagePercent <= 90 && 'bg-amber-100 [&>div]:bg-amber-500'
                      )}
                    />
                    {usagePercent > 90 && (
                      <p className="mt-1 text-xs text-rose-600">
                        Mendekati batas kapasitas lisensi
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
