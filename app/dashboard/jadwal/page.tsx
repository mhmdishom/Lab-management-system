'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { hasPermission } from '@/lib/permissions'
import { Header } from '@/components/layout/header'
import { BookingCalendar } from '@/components/booking/booking-calendar'
import { BookingList } from '@/components/booking/booking-list'
import { BookingDetail } from '@/components/booking/booking-detail'
import { BookingForm } from '@/components/booking/booking-form'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CalendarDays, List, Plus } from 'lucide-react'
import type { Booking } from '@/lib/types'

export default function JadwalPage() {
  const { user } = useAuth()
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  )
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [showBookingDetail, setShowBookingDetail] = useState(false)
  const [showBookingForm, setShowBookingForm] = useState(false)

  if (!user) return null

  const canCreateBooking = hasPermission(user.role, 'create', 'booking')

  const handleSelectBooking = (booking: Booking) => {
    setSelectedBooking(booking)
    setShowBookingDetail(true)
  }

  return (
    <div className="flex flex-col">
      <Header
        title="Jadwal & Pemesanan"
        description="Kelola jadwal penggunaan laboratorium"
        action={
          canCreateBooking && (
            <Button onClick={() => setShowBookingForm(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Buat Pemesanan
            </Button>
          )
        }
      />
      <div className="flex-1 p-6">
        <Tabs defaultValue="calendar" className="space-y-6">
          <TabsList>
            <TabsTrigger value="calendar" className="gap-2">
              <CalendarDays className="h-4 w-4" />
              Kalender
            </TabsTrigger>
            <TabsTrigger value="list" className="gap-2">
              <List className="h-4 w-4" />
              Daftar
            </TabsTrigger>
          </TabsList>

          <TabsContent value="calendar">
            <BookingCalendar
              onSelectBooking={handleSelectBooking}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />
          </TabsContent>

          <TabsContent value="list">
            <BookingList onSelectBooking={handleSelectBooking} />
          </TabsContent>
        </Tabs>
      </div>

      {/* Booking Detail Dialog */}
      <BookingDetail
        booking={selectedBooking}
        open={showBookingDetail}
        onOpenChange={setShowBookingDetail}
      />

      {/* Booking Form Dialog */}
      <BookingForm
        open={showBookingForm}
        onOpenChange={setShowBookingForm}
        defaultDate={selectedDate}
      />
    </div>
  )
}
