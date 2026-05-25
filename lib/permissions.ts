import type { UserRole, Permission } from './types'

// Define all permissions
export const permissions: Permission[] = [
  // Dashboard
  { action: 'view', resource: 'dashboard', roles: ['kepala_lab', 'laboran', 'dosen', 'mahasiswa'] },
  { action: 'view', resource: 'analytics', roles: ['kepala_lab', 'laboran'] },
  
  // Inventory
  { action: 'view', resource: 'inventory', roles: ['kepala_lab', 'laboran', 'dosen', 'mahasiswa'] },
  { action: 'edit', resource: 'inventory', roles: ['kepala_lab', 'laboran'] },
  { action: 'manage', resource: 'inventory', roles: ['kepala_lab'] },
  
  // Booking
  { action: 'view', resource: 'booking', roles: ['kepala_lab', 'laboran', 'dosen', 'mahasiswa'] },
  { action: 'create', resource: 'booking', roles: ['kepala_lab', 'laboran', 'dosen'] },
  { action: 'verify', resource: 'booking', roles: ['kepala_lab', 'laboran'] },
  { action: 'approve', resource: 'booking', roles: ['kepala_lab'] },
  
  // Attendance
  { action: 'view', resource: 'attendance', roles: ['kepala_lab', 'laboran', 'dosen', 'mahasiswa'] },
  { action: 'checkin', resource: 'attendance', roles: ['kepala_lab', 'laboran', 'dosen', 'mahasiswa'] },
  { action: 'manage', resource: 'attendance', roles: ['kepala_lab', 'laboran'] },
  
  // Tickets
  { action: 'view', resource: 'tickets', roles: ['kepala_lab', 'laboran', 'dosen', 'mahasiswa'] },
  { action: 'create', resource: 'tickets', roles: ['kepala_lab', 'laboran', 'dosen', 'mahasiswa'] },
  { action: 'verify', resource: 'tickets', roles: ['kepala_lab', 'laboran'] },
  { action: 'assign', resource: 'tickets', roles: ['kepala_lab', 'laboran'] },
  { action: 'resolve', resource: 'tickets', roles: ['kepala_lab', 'laboran'] },
  
  // Settings
  { action: 'view', resource: 'settings', roles: ['kepala_lab'] },
  { action: 'manage', resource: 'users', roles: ['kepala_lab'] },
  { action: 'manage', resource: 'lab_config', roles: ['kepala_lab'] },
]

// Check if a role has a specific permission
// Kepala Lab has FULL administrator access to everything
export function hasPermission(role: UserRole, action: string, resource: string): boolean {
  // Kepala Lab is a super admin - has access to everything
  if (role === 'kepala_lab') {
    return true
  }
  
  const permission = permissions.find(
    p => p.action === action && p.resource === resource
  )
  return permission ? permission.roles.includes(role) : false
}

// Get all permissions for a role
export function getPermissionsForRole(role: UserRole): Permission[] {
  return permissions.filter(p => p.roles.includes(role))
}

// Role display names in Indonesian
export const roleDisplayNames: Record<UserRole, string> = {
  kepala_lab: 'Kepala Laboratorium',
  laboran: 'Laboran/Teknisi',
  dosen: 'Dosen/Pengajar',
  mahasiswa: 'Mahasiswa/Siswa',
}

// Role labels for badges
export const roleLabels: Record<UserRole, string> = {
  kepala_lab: 'Administrator',
  laboran: 'Laboran',
  dosen: 'Dosen',
  mahasiswa: 'Mahasiswa',
}

// Role descriptions
export const roleDescriptions: Record<UserRole, string> = {
  kepala_lab: 'Full Administrator - Akses penuh ke seluruh sistem',
  laboran: 'Manajemen perangkat keras, tiket pemeliharaan, dan verifikasi kehadiran',
  dosen: 'Pemesanan jadwal lab, unggah modul, dan lihat kehadiran',
  mahasiswa: 'Lihat jadwal, cek tempat duduk, laporkan kerusakan, unduh modul',
}

// Navigation items based on role
export interface NavItem {
  title: string
  href: string
  icon: string
  action: string
  resource: string
}

export const navigationItems: NavItem[] = [
  { title: 'Dasbor', href: '/dashboard', icon: 'LayoutDashboard', action: 'view', resource: 'dashboard' },
  { title: 'Inventaris', href: '/dashboard/inventaris', icon: 'Monitor', action: 'view', resource: 'inventory' },
  { title: 'Jadwal & Pemesanan', href: '/dashboard/jadwal', icon: 'Calendar', action: 'view', resource: 'booking' },
  { title: 'Kehadiran', href: '/dashboard/kehadiran', icon: 'UserCheck', action: 'view', resource: 'attendance' },
  { title: 'Tiket Laporan', href: '/dashboard/tiket', icon: 'Ticket', action: 'view', resource: 'tickets' },
  { title: 'Pengaturan', href: '/dashboard/pengaturan', icon: 'Settings', action: 'view', resource: 'settings' },
]

// Get navigation items for a role
export function getNavigationForRole(role: UserRole): NavItem[] {
  return navigationItems.filter(item => hasPermission(role, item.action, item.resource))
}
