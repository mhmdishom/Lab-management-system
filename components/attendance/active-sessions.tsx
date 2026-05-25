'use client'

import { useAuth } from '@/lib/auth-context'
import { useData } from '@/lib/data-context'
import { hasPermission } from '@/lib/permissions'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { toast } from 'sonner'
import { Users, Monitor, Clock, LogOut, User } from 'lucide-react'

const sessionTypeLabels: Record<string, string> = {
  praktikum: 'Praktikum',
  tugas: 'Tugas',
  penelitian: 'Penelitian',
  lainnya: 'Lainnya',
}

export function ActiveSessions() {
  const { user } = useAuth()
  const { attendance, computers, checkOut, addActivityLog } = useData()

  const today = new Date().toISOString().split('T')[0]
  const activeSessions = attendance.filter(a => a.date === today && !a.checkOutTime)
  
  const canManage = user ? hasPermission(user.role, 'manage', 'attendance') : false
  const isOwnSession = (visitorId: string) => user?.id === visitorId

  const handleCheckOut = (recordId: string, visitorName: string) => {
    checkOut(recordId)
    addActivityLog({
      userId: user!.id,
      userName: user!.name,
      action: 'check_out',
      resource: 'attendance',
      resourceId: recordId,
      details: `Check-out untuk ${visitorName}`,
    })
    toast.success('Check-out berhasil')
  }

  const getPCInfo = (pcId: string) => {
    const pc = computers.find(c => c.id === pcId)
    return pc ? { assetId: pc.assetId, position: `R${pc.position.row}C${pc.position.col}` } : { assetId: pcId.toUpperCase(), position: '-' }
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
  }

  const calculateDuration = (checkInTime: string) => {
    const [hours, minutes] = checkInTime.split(':').map(Number)
    const checkIn = new Date()
    checkIn.setHours(hours, minutes, 0)
    
    const now = new Date()
    const diff = Math.floor((now.getTime() - checkIn.getTime()) / 1000 / 60)
    
    if (diff < 60) return `${diff} menit`
    const h = Math.floor(diff / 60)
    const m = diff % 60
    return `${h} jam ${m} menit`
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Sesi Aktif Saat Ini
        </CardTitle>
        <CardDescription>
          {activeSessions.length} pengguna sedang menggunakan laboratorium
        </CardDescription>
      </CardHeader>
      <CardContent>
        {activeSessions.length > 0 ? (
          <div className="space-y-3">
            {activeSessions.map(session => {
              const pcInfo = getPCInfo(session.pcId)
              const canCheckOut = canManage || isOwnSession(session.visitorId)
              
              return (
                <div
                  key={session.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="flex items-center gap-4">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {getInitials(session.visitorName)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{session.visitorName}</p>
                        {session.nim && (
                          <span className="text-xs font-mono text-muted-foreground">
                            {session.nim}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Monitor className="h-3.5 w-3.5" />
                          {pcInfo.assetId}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {session.checkInTime}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <Badge variant="outline" className="mb-1">
                        {sessionTypeLabels[session.sessionType]}
                      </Badge>
                      <p className="text-xs text-muted-foreground">
                        {calculateDuration(session.checkInTime)}
                      </p>
                    </div>
                    {canCheckOut && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCheckOut(session.id, session.visitorName)}
                      >
                        <LogOut className="mr-1 h-4 w-4" />
                        Keluar
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="flex h-40 flex-col items-center justify-center text-center">
            <User className="mb-2 h-10 w-10 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">
              Tidak ada pengguna aktif saat ini
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
