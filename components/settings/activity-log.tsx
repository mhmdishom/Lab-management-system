'use client'

import { useState } from 'react'
import { useData } from '@/lib/data-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { 
  Search, 
  Activity,
  LogIn,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  CheckCircle,
  Clock,
} from 'lucide-react'

const actionIcons: Record<string, React.ReactNode> = {
  check_in: <LogIn className="h-4 w-4 text-green-500" />,
  check_out: <LogOut className="h-4 w-4 text-orange-500" />,
  create: <Plus className="h-4 w-4 text-blue-500" />,
  update: <Pencil className="h-4 w-4 text-yellow-500" />,
  update_status: <Pencil className="h-4 w-4 text-yellow-500" />,
  delete: <Trash2 className="h-4 w-4 text-red-500" />,
  approve: <CheckCircle className="h-4 w-4 text-green-500" />,
  verify: <CheckCircle className="h-4 w-4 text-blue-500" />,
  default: <Activity className="h-4 w-4 text-muted-foreground" />,
}

const actionLabels: Record<string, string> = {
  check_in: 'Check In',
  check_out: 'Check Out',
  create: 'Buat',
  update: 'Perbarui',
  update_status: 'Ubah Status',
  delete: 'Hapus',
  approve: 'Setujui',
  verify: 'Verifikasi',
}

const resourceLabels: Record<string, string> = {
  attendance: 'Kehadiran',
  booking: 'Pemesanan',
  ticket: 'Tiket',
  inventory: 'Inventaris',
  user: 'User',
  settings: 'Pengaturan',
}

export function ActivityLogView() {
  const { activityLogs } = useData()
  const [searchQuery, setSearchQuery] = useState('')

  const filteredLogs = activityLogs.filter(log => {
    const searchLower = searchQuery.toLowerCase()
    return (
      log.userName.toLowerCase().includes(searchLower) ||
      log.action.toLowerCase().includes(searchLower) ||
      log.resource.toLowerCase().includes(searchLower) ||
      (log.details?.toLowerCase().includes(searchLower) ?? false)
    )
  })

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Baru saja'
    if (diffMins < 60) return `${diffMins} menit lalu`
    if (diffHours < 24) return `${diffHours} jam lalu`
    if (diffDays < 7) return `${diffDays} hari lalu`
    return date.toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Log Aktivitas Sistem
            </CardTitle>
            <CardDescription>
              Riwayat aktivitas pengguna dalam sistem
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari aktivitas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Aktivitas</TableHead>
                <TableHead className="hidden md:table-cell">Detail</TableHead>
                <TableHead className="text-right">Waktu</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Activity className="h-8 w-8" />
                      <p>Belum ada aktivitas</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {getInitials(log.userName)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{log.userName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {actionIcons[log.action] || actionIcons.default}
                        <span>{actionLabels[log.action] || log.action}</span>
                        <Badge variant="outline">
                          {resourceLabels[log.resource] || log.resource}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="hidden max-w-xs truncate md:table-cell">
                      {log.details || '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1 text-sm text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {formatTime(log.timestamp)}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
