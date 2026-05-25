'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useData } from '@/lib/data-context'
import { hasPermission } from '@/lib/permissions'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { toast } from 'sonner'
import { Search, UserCheck, Clock, LogOut, Calendar, FileText } from 'lucide-react'

const sessionTypeLabels: Record<string, string> = {
  praktikum: 'Praktikum',
  tugas: 'Tugas',
  penelitian: 'Penelitian',
  lainnya: 'Lainnya',
}

const sessionTypeColors: Record<string, string> = {
  praktikum: 'bg-blue-500/10 text-blue-600 border-blue-200',
  tugas: 'bg-amber-500/10 text-amber-600 border-amber-200',
  penelitian: 'bg-purple-500/10 text-purple-600 border-purple-200',
  lainnya: 'bg-slate-500/10 text-slate-600 border-slate-200',
}

export function AttendanceTable() {
  const { user } = useAuth()
  const { attendance, computers, checkOut, addActivityLog } = useData()
  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState<string>(new Date().toISOString().split('T')[0])
  const [sessionFilter, setSessionFilter] = useState<string>('all')

  const canManage = user ? hasPermission(user.role, 'manage', 'attendance') : false

  const filteredAttendance = attendance
    .filter(record => {
      const matchesSearch =
        record.visitorName.toLowerCase().includes(search.toLowerCase()) ||
        record.nim?.toLowerCase().includes(search.toLowerCase()) ||
        record.pcId.toLowerCase().includes(search.toLowerCase())
      const matchesDate = !dateFilter || record.date === dateFilter
      const matchesSession = sessionFilter === 'all' || record.sessionType === sessionFilter
      return matchesSearch && matchesDate && matchesSession
    })
    .sort((a, b) => {
      // Sort by date descending, then by checkInTime descending
      if (a.date !== b.date) return b.date.localeCompare(a.date)
      return b.checkInTime.localeCompare(a.checkInTime)
    })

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
    return pc ? `${pc.assetId} (R${pc.position.row}C${pc.position.col})` : pcId.toUpperCase()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Buku Induk Laboratorium
        </CardTitle>
        <CardDescription>
          Catatan kehadiran dan penggunaan fasilitas laboratorium
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari nama, NIM, atau PC..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex gap-2">
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-[160px]"
            />
            <Select value={sessionFilter} onValueChange={setSessionFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Jenis" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Jenis</SelectItem>
                <SelectItem value="praktikum">Praktikum</SelectItem>
                <SelectItem value="tugas">Tugas</SelectItem>
                <SelectItem value="penelitian">Penelitian</SelectItem>
                <SelectItem value="lainnya">Lainnya</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-lg border bg-muted/30 p-3 text-center">
            <p className="text-2xl font-bold">{filteredAttendance.length}</p>
            <p className="text-xs text-muted-foreground">Total Catatan</p>
          </div>
          <div className="rounded-lg border bg-emerald-50 p-3 text-center dark:bg-emerald-950/30">
            <p className="text-2xl font-bold text-emerald-600">
              {filteredAttendance.filter(a => a.checkOutTime).length}
            </p>
            <p className="text-xs text-muted-foreground">Selesai</p>
          </div>
          <div className="rounded-lg border bg-amber-50 p-3 text-center dark:bg-amber-950/30">
            <p className="text-2xl font-bold text-amber-600">
              {filteredAttendance.filter(a => !a.checkOutTime).length}
            </p>
            <p className="text-xs text-muted-foreground">Sedang Aktif</p>
          </div>
          <div className="rounded-lg border bg-blue-50 p-3 text-center dark:bg-blue-950/30">
            <p className="text-2xl font-bold text-blue-600">
              {filteredAttendance.filter(a => a.sessionType === 'praktikum').length}
            </p>
            <p className="text-xs text-muted-foreground">Praktikum</p>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>NIM/NIP</TableHead>
                <TableHead>PC</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead>Check-In</TableHead>
                <TableHead>Check-Out</TableHead>
                <TableHead>Jenis</TableHead>
                {canManage && <TableHead className="text-right">Aksi</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAttendance.length > 0 ? (
                filteredAttendance.map(record => (
                  <TableRow key={record.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <UserCheck className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{record.visitorName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {record.nim || '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm">{getPCInfo(record.pcId)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                        {new Date(record.date).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-emerald-500" />
                        {record.checkInTime}
                      </div>
                    </TableCell>
                    <TableCell>
                      {record.checkOutTime ? (
                        <div className="flex items-center gap-1.5">
                          <LogOut className="h-3.5 w-3.5 text-rose-500" />
                          {record.checkOutTime}
                        </div>
                      ) : (
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-600 border-emerald-200">
                          Aktif
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={sessionTypeColors[record.sessionType]}>
                        {sessionTypeLabels[record.sessionType]}
                      </Badge>
                    </TableCell>
                    {canManage && (
                      <TableCell className="text-right">
                        {!record.checkOutTime && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCheckOut(record.id, record.visitorName)}
                          >
                            <LogOut className="mr-1 h-4 w-4" />
                            Check-Out
                          </Button>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={canManage ? 8 : 7} className="h-24 text-center text-muted-foreground">
                    Tidak ada catatan kehadiran ditemukan
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
