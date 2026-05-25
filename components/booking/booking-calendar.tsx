'use client'

import { useState, useMemo } from 'react'
import { useData } from '@/lib/data-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { ChevronLeft, ChevronRight, Clock, Users } from 'lucide-react'
import type { Booking } from '@/lib/types'

const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]

const statusColors: Record<string, string> = {
  pending: 'bg-amber-500/10 text-amber-600 border-amber-200',
  verified: 'bg-blue-500/10 text-blue-600 border-blue-200',
  approved: 'bg-emerald-500/10 text-emerald-600 border-emerald-200',
  rejected: 'bg-rose-500/10 text-rose-600 border-rose-200',
  cancelled: 'bg-slate-500/10 text-slate-600 border-slate-200',
}

const statusLabels: Record<string, string> = {
  pending: 'Menunggu',
  verified: 'Terverifikasi',
  approved: 'Disetujui',
  rejected: 'Ditolak',
  cancelled: 'Dibatalkan',
}

interface BookingCalendarProps {
  onSelectBooking: (booking: Booking) => void
  selectedDate?: string
  onSelectDate: (date: string) => void
}

export function BookingCalendar({ onSelectBooking, selectedDate, onSelectDate }: BookingCalendarProps) {
  const { bookings } = useData()
  const [currentDate, setCurrentDate] = useState(new Date())

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days: { date: Date; isCurrentMonth: boolean }[] = []

    // Previous month days
    const prevMonthLastDay = new Date(year, month, 0).getDate()
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonthLastDay - i),
        isCurrentMonth: false,
      })
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        date: new Date(year, month, i),
        isCurrentMonth: true,
      })
    }

    // Next month days
    const remainingDays = 42 - days.length
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false,
      })
    }

    return days
  }, [year, month])

  const bookingsByDate = useMemo(() => {
    const map = new Map<string, Booking[]>()
    bookings.forEach(booking => {
      const date = booking.date
      if (!map.has(date)) {
        map.set(date, [])
      }
      map.get(date)!.push(booking)
    })
    return map
  }, [bookings])

  const selectedDateBookings = selectedDate ? bookingsByDate.get(selectedDate) || [] : []

  const goToPrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  const goToToday = () => {
    setCurrentDate(new Date())
    onSelectDate(new Date().toISOString().split('T')[0])
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Calendar */}
      <Card className="lg:col-span-2">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="text-lg">
              {MONTHS[month]} {year}
            </CardTitle>
            <CardDescription>Klik tanggal untuk melihat jadwal</CardDescription>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" onClick={goToToday}>
              Hari Ini
            </Button>
            <Button variant="ghost" size="icon" onClick={goToPrevMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={goToNextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {DAYS.map(day => (
              <div
                key={day}
                className="py-2 text-center text-xs font-medium text-muted-foreground"
              >
                {day}
              </div>
            ))}
          </div>
          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map(({ date, isCurrentMonth }, idx) => {
              const dateStr = date.toISOString().split('T')[0]
              const dayBookings = bookingsByDate.get(dateStr) || []
              const hasApproved = dayBookings.some(b => b.status === 'approved')
              const hasPending = dayBookings.some(b => b.status === 'pending' || b.status === 'verified')
              const isSelected = selectedDate === dateStr

              return (
                <button
                  key={idx}
                  onClick={() => onSelectDate(dateStr)}
                  className={cn(
                    'relative flex flex-col items-center justify-start rounded-lg p-2 text-sm transition-colors min-h-[70px]',
                    isCurrentMonth
                      ? 'bg-background hover:bg-muted/50'
                      : 'bg-muted/30 text-muted-foreground',
                    isToday(date) && 'ring-2 ring-primary ring-offset-2',
                    isSelected && 'bg-primary/10'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-6 w-6 items-center justify-center rounded-full text-xs',
                      isToday(date) && 'bg-primary text-primary-foreground font-bold'
                    )}
                  >
                    {date.getDate()}
                  </span>
                  {dayBookings.length > 0 && (
                    <div className="mt-1 flex flex-wrap justify-center gap-0.5">
                      {hasApproved && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      )}
                      {hasPending && (
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      )}
                    </div>
                  )}
                </button>
              )
            })}
          </div>
          {/* Legend */}
          <div className="mt-4 flex items-center justify-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>Disetujui</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <span>Menunggu</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Selected Date Bookings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {selectedDate
              ? new Date(selectedDate).toLocaleDateString('id-ID', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })
              : 'Pilih Tanggal'}
          </CardTitle>
          <CardDescription>
            {selectedDateBookings.length > 0
              ? `${selectedDateBookings.length} jadwal ditemukan`
              : 'Tidak ada jadwal'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {selectedDateBookings.length > 0 ? (
            <div className="space-y-3">
              {selectedDateBookings
                .sort((a, b) => a.startTime.localeCompare(b.startTime))
                .map(booking => (
                  <button
                    key={booking.id}
                    onClick={() => onSelectBooking(booking)}
                    className="w-full rounded-lg border p-3 text-left transition-colors hover:bg-muted/50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{booking.subject}</p>
                        <p className="text-sm text-muted-foreground">{booking.className}</p>
                      </div>
                      <Badge variant="outline" className={statusColors[booking.status]}>
                        {statusLabels[booking.status]}
                      </Badge>
                    </div>
                    <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {booking.startTime} - {booking.endTime}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {booking.studentCount} orang
                      </span>
                    </div>
                  </button>
                ))}
            </div>
          ) : (
            <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
              {selectedDate
                ? 'Tidak ada jadwal pada tanggal ini'
                : 'Pilih tanggal untuk melihat jadwal'}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
