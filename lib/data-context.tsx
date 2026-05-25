'use client'

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import type {
  Computer,
  SoftwareLicense,
  Booking,
  AttendanceRecord,
  Ticket,
  DashboardStats,
  ActivityLog,
  BookingStatus,
  TicketStatus,
} from './types'
import {
  mockComputers,
  mockLicenses,
  mockBookings,
  mockAttendance,
  mockTickets,
  mockActivityLogs,
  labConfig,
} from './mock-data'

interface DataContextType {
  // Data
  computers: Computer[]
  licenses: SoftwareLicense[]
  bookings: Booking[]
  attendance: AttendanceRecord[]
  tickets: Ticket[]
  activityLogs: ActivityLog[]
  stats: DashboardStats
  
  // Actions
  updateComputerStatus: (id: string, status: Computer['status'], notes?: string) => void
  createComputer: (computer: Omit<Computer, 'id' | 'lastMaintenance' | 'maintenanceHistory'>) => void
  updateComputer: (id: string, updates: Partial<Omit<Computer, 'id'>>) => void
  createBooking: (booking: Omit<Booking, 'id' | 'createdAt' | 'status'>) => void
  updateBookingStatus: (id: string, status: BookingStatus, userId: string, reason?: string) => void
  checkIn: (record: Omit<AttendanceRecord, 'id'>) => void
  checkOut: (id: string) => void
  createTicket: (ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => void
  updateTicketStatus: (id: string, status: TicketStatus, userId: string, notes?: string) => void
  assignTicket: (ticketId: string, userId: string, userName: string) => void
  addActivityLog: (log: Omit<ActivityLog, 'id' | 'timestamp'>) => void
}

const DataContext = createContext<DataContextType | undefined>(undefined)

const STORAGE_KEYS = {
  computers: 'silab_computers',
  bookings: 'silab_bookings',
  attendance: 'silab_attendance',
  tickets: 'silab_tickets',
  activityLogs: 'silab_activity_logs',
}

function loadFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : defaultValue
  } catch {
    return defaultValue
  }
}

function saveToStorage<T>(key: string, value: T) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(value))
  }
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [computers, setComputers] = useState<Computer[]>([])
  const [licenses] = useState<SoftwareLicense[]>(mockLicenses)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])

  // Load data from localStorage on mount
  useEffect(() => {
    setComputers(loadFromStorage(STORAGE_KEYS.computers, mockComputers))
    setBookings(loadFromStorage(STORAGE_KEYS.bookings, mockBookings))
    setAttendance(loadFromStorage(STORAGE_KEYS.attendance, mockAttendance))
    setTickets(loadFromStorage(STORAGE_KEYS.tickets, mockTickets))
    setActivityLogs(loadFromStorage(STORAGE_KEYS.activityLogs, mockActivityLogs))
  }, [])

  // Calculate dashboard stats
  const stats: DashboardStats = {
    totalPCs: labConfig.capacity,
    normalPCs: computers.filter(c => c.status === 'normal').length,
    maintenancePCs: computers.filter(c => c.status === 'maintenance').length,
    brokenPCs: computers.filter(c => c.status === 'rusak').length,
    activeUsers: attendance.filter(a => !a.checkOutTime && a.date === new Date().toISOString().split('T')[0]).length,
    pendingBookings: bookings.filter(b => b.status === 'pending' || b.status === 'verified').length,
    openTickets: tickets.filter(t => t.status !== 'selesai').length,
    todayAttendance: attendance.filter(a => a.date === new Date().toISOString().split('T')[0]).length,
  }

  const addActivityLog = useCallback((log: Omit<ActivityLog, 'id' | 'timestamp'>) => {
    const newLog: ActivityLog = {
      ...log,
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
    }
    setActivityLogs(prev => {
      const updated = [newLog, ...prev].slice(0, 100) // Keep last 100 logs
      saveToStorage(STORAGE_KEYS.activityLogs, updated)
      return updated
    })
  }, [])

  const updateComputerStatus = useCallback((id: string, status: Computer['status'], notes?: string) => {
    setComputers(prev => {
      const updated = prev.map(c =>
        c.id === id ? { ...c, status, notes: notes || c.notes } : c
      )
      saveToStorage(STORAGE_KEYS.computers, updated)
      return updated
    })
  }, [])

  const createComputer = useCallback((computer: Omit<Computer, 'id' | 'lastMaintenance' | 'maintenanceHistory'>) => {
    const newComputer: Computer = {
      ...computer,
      id: `pc-${Date.now()}`,
      lastMaintenance: new Date().toISOString().split('T')[0],
      maintenanceHistory: [],
    }
    setComputers(prev => {
      const updated = [...prev, newComputer]
      saveToStorage(STORAGE_KEYS.computers, updated)
      return updated
    })
  }, [])

  const updateComputer = useCallback((id: string, updates: Partial<Omit<Computer, 'id'>>) => {
    setComputers(prev => {
      const updated = prev.map(c =>
        c.id === id ? { ...c, ...updates } : c
      )
      saveToStorage(STORAGE_KEYS.computers, updated)
      return updated
    })
  }, [])

  const createBooking = useCallback((booking: Omit<Booking, 'id' | 'createdAt' | 'status'>) => {
    const newBooking: Booking = {
      ...booking,
      id: `bkg-${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    setBookings(prev => {
      const updated = [...prev, newBooking]
      saveToStorage(STORAGE_KEYS.bookings, updated)
      return updated
    })
  }, [])

  const updateBookingStatus = useCallback((
    id: string,
    status: BookingStatus,
    userId: string,
    reason?: string
  ) => {
    setBookings(prev => {
      const updated = prev.map(b => {
        if (b.id !== id) return b
        const updates: Partial<Booking> = { status }
        if (status === 'verified') {
          updates.verifiedBy = userId
          updates.verifiedAt = new Date().toISOString()
        } else if (status === 'approved') {
          updates.approvedBy = userId
          updates.approvedAt = new Date().toISOString()
        } else if (status === 'rejected') {
          updates.rejectionReason = reason
        }
        return { ...b, ...updates }
      })
      saveToStorage(STORAGE_KEYS.bookings, updated)
      return updated
    })
  }, [])

  const checkIn = useCallback((record: Omit<AttendanceRecord, 'id'>) => {
    const newRecord: AttendanceRecord = {
      ...record,
      id: `att-${Date.now()}`,
    }
    setAttendance(prev => {
      const updated = [...prev, newRecord]
      saveToStorage(STORAGE_KEYS.attendance, updated)
      return updated
    })
  }, [])

  const checkOut = useCallback((id: string) => {
    setAttendance(prev => {
      const updated = prev.map(a =>
        a.id === id ? { ...a, checkOutTime: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) } : a
      )
      saveToStorage(STORAGE_KEYS.attendance, updated)
      return updated
    })
  }, [])

  const createTicket = useCallback((ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => {
    const newTicket: Ticket = {
      ...ticket,
      id: `tkt-${Date.now()}`,
      status: 'dilaporkan',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setTickets(prev => {
      const updated = [...prev, newTicket]
      saveToStorage(STORAGE_KEYS.tickets, updated)
      return updated
    })
  }, [])

  const updateTicketStatus = useCallback((
    id: string,
    status: TicketStatus,
    userId: string,
    notes?: string
  ) => {
    setTickets(prev => {
      const updated = prev.map(t => {
        if (t.id !== id) return t
        const updates: Partial<Ticket> = { status, updatedAt: new Date().toISOString() }
        if (status === 'diverifikasi') {
          updates.verifiedBy = userId
          updates.verifiedAt = new Date().toISOString()
        } else if (status === 'selesai') {
          updates.resolvedAt = new Date().toISOString()
          updates.resolutionNotes = notes
        }
        return { ...t, ...updates }
      })
      saveToStorage(STORAGE_KEYS.tickets, updated)
      return updated
    })
  }, [])

  const assignTicket = useCallback((ticketId: string, userId: string, userName: string) => {
    setTickets(prev => {
      const updated = prev.map(t =>
        t.id === ticketId
          ? { ...t, assignedTo: userId, assignedToName: userName, updatedAt: new Date().toISOString() }
          : t
      )
      saveToStorage(STORAGE_KEYS.tickets, updated)
      return updated
    })
  }, [])

  return (
    <DataContext.Provider
      value={{
        computers,
        licenses,
        bookings,
        attendance,
        tickets,
        activityLogs,
        stats,
        updateComputerStatus,
        createBooking,
        updateBookingStatus,
        checkIn,
        checkOut,
        createTicket,
        updateTicketStatus,
        assignTicket,
        addActivityLog,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider')
  }
  return context
}
