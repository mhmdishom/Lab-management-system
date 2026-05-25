'use client'

import { useState } from 'react'
import { useData } from '@/lib/data-context'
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
import { Search, Ticket, Monitor, Calendar, Eye } from 'lucide-react'
import type { Ticket as TicketType } from '@/lib/types'

const statusConfig: Record<string, { color: string; label: string }> = {
  dilaporkan: { color: 'bg-slate-500/10 text-slate-600 border-slate-200', label: 'Dilaporkan' },
  diverifikasi: { color: 'bg-blue-500/10 text-blue-600 border-blue-200', label: 'Diverifikasi' },
  dalam_perbaikan: { color: 'bg-amber-500/10 text-amber-600 border-amber-200', label: 'Dalam Perbaikan' },
  selesai: { color: 'bg-emerald-500/10 text-emerald-600 border-emerald-200', label: 'Selesai' },
}

const priorityConfig: Record<string, { color: string; label: string }> = {
  rendah: { color: 'bg-slate-100 text-slate-600', label: 'Rendah' },
  sedang: { color: 'bg-blue-100 text-blue-600', label: 'Sedang' },
  tinggi: { color: 'bg-amber-100 text-amber-600', label: 'Tinggi' },
  kritis: { color: 'bg-rose-100 text-rose-600', label: 'Kritis' },
}

const categoryLabels: Record<string, string> = {
  hardware: 'Hardware',
  software: 'Software',
  jaringan: 'Jaringan',
  lainnya: 'Lainnya',
}

interface TicketListProps {
  onSelectTicket: (ticket: TicketType) => void
}

export function TicketList({ onSelectTicket }: TicketListProps) {
  const { tickets, computers } = useData()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')

  const filteredTickets = tickets
    .filter(ticket => {
      const matchesSearch =
        ticket.title.toLowerCase().includes(search.toLowerCase()) ||
        ticket.reporterName.toLowerCase().includes(search.toLowerCase()) ||
        ticket.pcId.toLowerCase().includes(search.toLowerCase())
      const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter
      const matchesCategory = categoryFilter === 'all' || ticket.category === categoryFilter
      return matchesSearch && matchesStatus && matchesCategory
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const getPCInfo = (pcId: string) => {
    const pc = computers.find(c => c.id === pcId)
    return pc?.assetId || pcId.toUpperCase()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Ticket className="h-5 w-5" />
          Daftar Tiket Laporan
        </CardTitle>
        <CardDescription>
          Semua laporan kerusakan dan masalah perangkat
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari judul, pelapor, atau PC..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="dilaporkan">Dilaporkan</SelectItem>
                <SelectItem value="diverifikasi">Diverifikasi</SelectItem>
                <SelectItem value="dalam_perbaikan">Dalam Perbaikan</SelectItem>
                <SelectItem value="selesai">Selesai</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua</SelectItem>
                <SelectItem value="hardware">Hardware</SelectItem>
                <SelectItem value="software">Software</SelectItem>
                <SelectItem value="jaringan">Jaringan</SelectItem>
                <SelectItem value="lainnya">Lainnya</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-lg border bg-slate-50 p-3 text-center dark:bg-slate-950/30">
            <p className="text-2xl font-bold">{tickets.filter(t => t.status === 'dilaporkan').length}</p>
            <p className="text-xs text-muted-foreground">Dilaporkan</p>
          </div>
          <div className="rounded-lg border bg-blue-50 p-3 text-center dark:bg-blue-950/30">
            <p className="text-2xl font-bold text-blue-600">{tickets.filter(t => t.status === 'diverifikasi').length}</p>
            <p className="text-xs text-muted-foreground">Diverifikasi</p>
          </div>
          <div className="rounded-lg border bg-amber-50 p-3 text-center dark:bg-amber-950/30">
            <p className="text-2xl font-bold text-amber-600">{tickets.filter(t => t.status === 'dalam_perbaikan').length}</p>
            <p className="text-xs text-muted-foreground">Dalam Perbaikan</p>
          </div>
          <div className="rounded-lg border bg-emerald-50 p-3 text-center dark:bg-emerald-950/30">
            <p className="text-2xl font-bold text-emerald-600">{tickets.filter(t => t.status === 'selesai').length}</p>
            <p className="text-xs text-muted-foreground">Selesai</p>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Judul</TableHead>
                <TableHead>Pelapor</TableHead>
                <TableHead>PC</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Prioritas</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTickets.length > 0 ? (
                filteredTickets.map(ticket => (
                  <TableRow key={ticket.id}>
                    <TableCell>
                      <p className="font-medium">{ticket.title}</p>
                    </TableCell>
                    <TableCell>{ticket.reporterName}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Monitor className="h-3.5 w-3.5 text-muted-foreground" />
                        {getPCInfo(ticket.pcId)}
                      </div>
                    </TableCell>
                    <TableCell>{categoryLabels[ticket.category]}</TableCell>
                    <TableCell>
                      <Badge className={priorityConfig[ticket.priority].color}>
                        {priorityConfig[ticket.priority].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusConfig[ticket.status].color}>
                        {statusConfig[ticket.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm">
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                        {new Date(ticket.createdAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onSelectTicket(ticket)}
                      >
                        <Eye className="mr-1 h-4 w-4" />
                        Detail
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                    Tidak ada tiket ditemukan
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
