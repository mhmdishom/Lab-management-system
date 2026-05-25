'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { hasPermission } from '@/lib/permissions'
import { Header } from '@/components/layout/header'
import { TicketList } from '@/components/tickets/ticket-list'
import { TicketKanban } from '@/components/tickets/ticket-kanban'
import { TicketDetail } from '@/components/tickets/ticket-detail'
import { TicketForm } from '@/components/tickets/ticket-form'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { List, LayoutGrid, Plus } from 'lucide-react'
import type { Ticket } from '@/lib/types'

export default function TiketPage() {
  const { user } = useAuth()
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)
  const [showTicketDetail, setShowTicketDetail] = useState(false)
  const [showTicketForm, setShowTicketForm] = useState(false)

  if (!user) return null

  const canCreateTicket = hasPermission(user.role, 'create', 'tickets')

  const handleSelectTicket = (ticket: Ticket) => {
    setSelectedTicket(ticket)
    setShowTicketDetail(true)
  }

  return (
    <div className="flex flex-col">
      <Header
        title="Tiket Laporan"
        description="Kelola laporan kerusakan dan pemeliharaan perangkat"
        action={
          canCreateTicket && (
            <Button onClick={() => setShowTicketForm(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Buat Laporan
            </Button>
          )
        }
      />
      <div className="flex-1 p-6">
        <Tabs defaultValue="kanban" className="space-y-6">
          <TabsList>
            <TabsTrigger value="kanban" className="gap-2">
              <LayoutGrid className="h-4 w-4" />
              Kanban
            </TabsTrigger>
            <TabsTrigger value="list" className="gap-2">
              <List className="h-4 w-4" />
              Daftar
            </TabsTrigger>
          </TabsList>

          <TabsContent value="kanban">
            <TicketKanban onSelectTicket={handleSelectTicket} />
          </TabsContent>

          <TabsContent value="list">
            <TicketList onSelectTicket={handleSelectTicket} />
          </TabsContent>
        </Tabs>
      </div>

      {/* Ticket Detail Dialog */}
      <TicketDetail
        ticket={selectedTicket}
        open={showTicketDetail}
        onOpenChange={setShowTicketDetail}
      />

      {/* Ticket Form Dialog */}
      <TicketForm
        open={showTicketForm}
        onOpenChange={setShowTicketForm}
      />
    </div>
  )
}
