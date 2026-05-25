'use client'

import { useAuth } from '@/lib/auth-context'
import { Header } from '@/components/layout/header'
import { CheckInForm } from '@/components/attendance/check-in-form'
import { ActiveSessions } from '@/components/attendance/active-sessions'
import { AttendanceTable } from '@/components/attendance/attendance-table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { UserCheck, Users, FileText } from 'lucide-react'

export default function KehadiranPage() {
  const { user } = useAuth()

  if (!user) return null

  return (
    <div className="flex flex-col">
      <Header
        title="Kehadiran"
        description="Kelola check-in/check-out dan buku induk laboratorium"
      />
      <div className="flex-1 p-6">
        <Tabs defaultValue="checkin" className="space-y-6">
          <TabsList>
            <TabsTrigger value="checkin" className="gap-2">
              <UserCheck className="h-4 w-4" />
              Check-In
            </TabsTrigger>
            <TabsTrigger value="active" className="gap-2">
              <Users className="h-4 w-4" />
              Sesi Aktif
            </TabsTrigger>
            <TabsTrigger value="logbook" className="gap-2">
              <FileText className="h-4 w-4" />
              Buku Induk
            </TabsTrigger>
          </TabsList>

          <TabsContent value="checkin">
            <div className="grid gap-6 lg:grid-cols-2">
              <CheckInForm />
              <ActiveSessions />
            </div>
          </TabsContent>

          <TabsContent value="active">
            <ActiveSessions />
          </TabsContent>

          <TabsContent value="logbook">
            <AttendanceTable />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
