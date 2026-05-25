'use client'

import { useState } from 'react'
import type { Computer } from '@/lib/types'
import { Header } from '@/components/layout/header'
import { PCGridMap } from '@/components/inventory/pc-grid-map'
import { DeviceDetailCard } from '@/components/inventory/device-detail-card'
import { SoftwareTracker } from '@/components/inventory/software-tracker'
import { DeviceForm } from '@/components/inventory/device-form'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Monitor, Package, Plus } from 'lucide-react'

export default function InventarisPage() {
  const [selectedPC, setSelectedPC] = useState<Computer | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const handleDeviceAdded = () => {
    setRefreshKey(prev => prev + 1)
  }

  return (
    <div className="flex flex-col">
      <Header
        title="Inventaris"
        description="Kelola perangkat dan lisensi software laboratorium"
      />
      <div className="flex-1 p-6">
        <Tabs defaultValue="devices" className="space-y-6">
          <TabsList>
            <TabsTrigger value="devices" className="gap-2">
              <Monitor className="h-4 w-4" />
              Perangkat
            </TabsTrigger>
            <TabsTrigger value="add-device" className="gap-2">
              <Plus className="h-4 w-4" />
              Tambah Perangkat
            </TabsTrigger>
            <TabsTrigger value="software" className="gap-2">
              <Package className="h-4 w-4" />
              Lisensi Software
            </TabsTrigger>
          </TabsList>

          <TabsContent value="devices" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <PCGridMap
                  key={refreshKey}
                  onSelectPC={setSelectedPC}
                  selectedPCId={selectedPC?.id}
                />
              </div>
              <div>
                {selectedPC ? (
                  <DeviceDetailCard
                    computer={selectedPC}
                    onClose={() => setSelectedPC(null)}
                  />
                ) : (
                  <div className="flex h-full min-h-[400px] items-center justify-center rounded-lg border-2 border-dashed bg-muted/30 p-6 text-center">
                    <div>
                      <Monitor className="mx-auto h-12 w-12 text-muted-foreground/50" />
                      <p className="mt-4 text-sm text-muted-foreground">
                        Klik salah satu komputer di peta untuk melihat detail
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="add-device">
            <DeviceForm onSuccess={handleDeviceAdded} />
          </TabsContent>

          <TabsContent value="software">
            <SoftwareTracker />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
