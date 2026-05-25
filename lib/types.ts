// User Roles
export type UserRole = 'kepala_lab' | 'laboran' | 'dosen' | 'mahasiswa'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  nim?: string // For students
  nip?: string // For staff
  phone?: string
  avatar?: string
  department?: string
  sopAgreedAt?: string // ISO date when user agreed to SOP
}

// PC/Device Status
export type DeviceStatus = 'normal' | 'maintenance' | 'rusak'

export interface DeviceSpecs {
  processor: string
  ram: string
  storage: string
  os: string
  monitor: string
}

export interface MaintenanceRecord {
  id: string
  date: string
  type: 'perbaikan' | 'upgrade' | 'penggantian' | 'pembersihan'
  description: string
  technician: string
  parts?: string[]
  cost?: number
}

export interface Computer {
  id: string
  assetId: string
  position: { row: number; col: number }
  status: DeviceStatus
  specs: DeviceSpecs
  lastMaintenance?: string
  maintenanceHistory: MaintenanceRecord[]
  installedSoftware: string[]
  notes?: string
}

// Software License
export interface SoftwareLicense {
  id: string
  name: string
  vendor: string
  licenseType: 'perpetual' | 'subscription' | 'open_source'
  totalSeats: number
  usedSeats: number
  expiryDate?: string
  status: 'active' | 'expiring_soon' | 'expired'
}

// Booking System
export type BookingStatus = 'pending' | 'verified' | 'approved' | 'rejected' | 'cancelled'

export interface Booking {
  id: string
  requesterId: string
  requesterName: string
  date: string
  startTime: string
  endTime: string
  subject: string
  className: string
  studentCount: number
  equipmentNeeded: string[]
  purpose: string
  status: BookingStatus
  verifiedBy?: string
  verifiedAt?: string
  approvedBy?: string
  approvedAt?: string
  rejectionReason?: string
  createdAt: string
}

// Attendance
export interface AttendanceRecord {
  id: string
visitorId: string
  visitorName: string
  nim?: string
  pcId: string
  checkInTime: string
  checkOutTime?: string
  date: string
  sessionType: 'praktikum' | 'tugas' | 'penelitian' | 'lainnya'
  notes?: string
}

// Ticketing
export type TicketStatus = 'dilaporkan' | 'diverifikasi' | 'dalam_perbaikan' | 'selesai'
export type TicketCategory = 'hardware' | 'software' | 'jaringan' | 'lainnya'
export type TicketPriority = 'rendah' | 'sedang' | 'tinggi' | 'kritis'

export interface Ticket {
  id: string
  reporterId: string
  reporterName: string
  pcId: string
  category: TicketCategory
  priority: TicketPriority
  title: string
  description: string
  status: TicketStatus
  assignedTo?: string
  assignedToName?: string
  createdAt: string
  updatedAt: string
  verifiedAt?: string
  verifiedBy?: string
  resolvedAt?: string
  resolutionNotes?: string
  partsReplaced?: string[]
}

// Lab Configuration
export interface LabConfig {
  name: string
  code: string
  capacity: number
  gridRows: number
  gridCols: number
  operatingHours: {
    start: string
    end: string
  }
  location: string
}

// SOP Rules
export interface SOPRule {
  id: string
  category: 'tata_tertib' | 'k3' | 'penggunaan_peralatan'
  title: string
  description: string
  order: number
}

// Permissions
export interface Permission {
  action: string
  resource: string
  roles: UserRole[]
}

// Dashboard Stats
export interface DashboardStats {
  totalPCs: number
  normalPCs: number
  maintenancePCs: number
  brokenPCs: number
  activeUsers: number
  pendingBookings: number
  openTickets: number
  todayAttendance: number
}

// Activity Log
export interface ActivityLog {
  id: string
  userId: string
  userName: string
  action: string
  resource: string
  resourceId?: string
  details?: string
  timestamp: string
}
