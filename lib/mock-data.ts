import type {
  User,
  Computer,
  SoftwareLicense,
  Booking,
  AttendanceRecord,
  Ticket,
  LabConfig,
  SOPRule,
  ActivityLog,
} from './types'

// Lab Configuration
export const labConfig: LabConfig = {
  name: 'Laboratorium Informatika Terpadu',
  code: 'LAB-INF-01',
  capacity: 20,
  gridRows: 4,
  gridCols: 5,
  operatingHours: {
    start: '07:00',
    end: '17:00',
  },
  location: 'Gedung F, Lantai 2',
}

// User Credentials (for demo purposes - in production use proper authentication)
export interface UserCredential {
  email: string
  password: string
  userId: string
}

export const userCredentials: UserCredential[] = [
  { email: 'admin@lab.ac.id', password: 'admin123', userId: 'usr-001' },
  { email: 'ahmad.wijaya@lab.ac.id', password: 'kepala123', userId: 'usr-001' },
  { email: 'budi.santoso@lab.ac.id', password: 'laboran123', userId: 'usr-002' },
  { email: 'sri.handayani@lab.ac.id', password: 'dosen123', userId: 'usr-003' },
  { email: 'andi.pratama@student.ac.id', password: 'mhs123', userId: 'usr-004' },
  { email: 'dewi.lestari@student.ac.id', password: 'mhs123', userId: 'usr-005' },
  { email: 'rudi.hermawan@lab.ac.id', password: 'dosen123', userId: 'usr-006' },
]

// Sample Users
export const mockUsers: User[] = [
  {
    id: 'usr-001',
    name: 'Dr. Ahmad Wijaya, M.Kom.',
    email: 'ahmad.wijaya@lab.ac.id',
    role: 'kepala_lab',
    nip: '198501152010011001',
    department: 'Teknik Informatika',
    avatar: '/avatars/ahmad.jpg',
  },
  {
    id: 'usr-002',
    name: 'Budi Santoso, A.Md.',
    email: 'budi.santoso@lab.ac.id',
    role: 'laboran',
    nip: '199003202015031002',
    department: 'Teknik Informatika',
    avatar: '/avatars/budi.jpg',
  },
  {
    id: 'usr-003',
    name: 'Ibu Sri Handayani, S.Kom., M.T.',
    email: 'sri.handayani@lab.ac.id',
    role: 'dosen',
    nip: '198708102012012003',
    department: 'Teknik Informatika',
    avatar: '/avatars/sri.jpg',
  },
  {
    id: 'usr-004',
    name: 'Andi Pratama',
    email: 'andi.pratama@student.ac.id',
    role: 'mahasiswa',
    nim: '2023001001',
    department: 'Teknik Informatika',
    avatar: '/avatars/andi.jpg',
  },
  {
    id: 'usr-005',
    name: 'Dewi Lestari',
    email: 'dewi.lestari@student.ac.id',
    role: 'mahasiswa',
    nim: '2023001002',
    department: 'Teknik Informatika',
    avatar: '/avatars/dewi.jpg',
  },
  {
    id: 'usr-006',
    name: 'Rudi Hermawan, S.Kom.',
    email: 'rudi.hermawan@lab.ac.id',
    role: 'dosen',
    nip: '199105152018011004',
    department: 'Sistem Informasi',
  },
]

// Generate 20 PCs in a 4x5 grid
export const mockComputers: Computer[] = Array.from({ length: 20 }, (_, i) => {
  const row = Math.floor(i / 5) + 1
  const col = (i % 5) + 1
  const statuses: Array<'normal' | 'maintenance' | 'rusak'> = ['normal', 'normal', 'normal', 'maintenance', 'rusak']
  const randomStatus = statuses[Math.floor(Math.random() * 10) % statuses.length]
  
  return {
    id: `pc-${String(i + 1).padStart(3, '0')}`,
    assetId: `AST-PC-${String(i + 1).padStart(3, '0')}`,
    position: { row, col },
    status: i === 7 ? 'maintenance' : i === 15 ? 'rusak' : randomStatus === 'rusak' && i !== 15 ? 'normal' : randomStatus === 'maintenance' && i !== 7 ? 'normal' : 'normal',
    specs: {
      processor: i % 3 === 0 ? 'Intel Core i7-12700' : i % 3 === 1 ? 'Intel Core i5-12400' : 'AMD Ryzen 5 5600',
      ram: i % 2 === 0 ? '16 GB DDR4' : '8 GB DDR4',
      storage: '512 GB NVMe SSD',
      os: 'Windows 11 Pro',
      monitor: 'LG 24" IPS Full HD',
    },
    lastMaintenance: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    maintenanceHistory: [
      {
        id: `mnt-${i}-001`,
        date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        type: 'pembersihan',
        description: 'Pembersihan rutin bulanan',
        technician: 'Budi Santoso',
      },
    ],
    installedSoftware: [
      'Microsoft Office 365',
      'Visual Studio Code',
      'Python 3.11',
      'Node.js 20 LTS',
      i % 2 === 0 ? 'Android Studio' : 'XAMPP',
      i % 3 === 0 ? 'Adobe Creative Suite' : 'GIMP',
    ],
    notes: i === 7 ? 'Sedang dalam pemeliharaan keyboard' : i === 15 ? 'Monitor rusak, menunggu penggantian' : undefined,
  }
})

// Fix specific PCs for demo
mockComputers[7].status = 'maintenance'
mockComputers[15].status = 'rusak'

// Software Licenses
export const mockLicenses: SoftwareLicense[] = [
  {
    id: 'lic-001',
    name: 'Microsoft Office 365',
    vendor: 'Microsoft',
    licenseType: 'subscription',
    totalSeats: 25,
    usedSeats: 20,
    expiryDate: '2025-06-30',
    status: 'active',
  },
  {
    id: 'lic-002',
    name: 'Adobe Creative Cloud',
    vendor: 'Adobe',
    licenseType: 'subscription',
    totalSeats: 10,
    usedSeats: 8,
    expiryDate: '2025-03-15',
    status: 'expiring_soon',
  },
  {
    id: 'lic-003',
    name: 'Visual Studio Professional',
    vendor: 'Microsoft',
    licenseType: 'perpetual',
    totalSeats: 20,
    usedSeats: 18,
    status: 'active',
  },
  {
    id: 'lic-004',
    name: 'JetBrains All Products',
    vendor: 'JetBrains',
    licenseType: 'subscription',
    totalSeats: 15,
    usedSeats: 12,
    expiryDate: '2024-12-31',
    status: 'expired',
  },
  {
    id: 'lic-005',
    name: 'Visual Studio Code',
    vendor: 'Microsoft',
    licenseType: 'open_source',
    totalSeats: 999,
    usedSeats: 20,
    status: 'active',
  },
]

// Sample Bookings
export const mockBookings: Booking[] = [
  {
    id: 'bkg-001',
    requesterId: 'usr-003',
    requesterName: 'Ibu Sri Handayani',
    date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    startTime: '08:00',
    endTime: '10:00',
    subject: 'Praktikum Pemrograman Web',
    className: 'TI-2A',
    studentCount: 18,
    equipmentNeeded: ['Proyektor', 'Speaker'],
    purpose: 'Praktikum HTML/CSS dan JavaScript dasar',
    status: 'approved',
    verifiedBy: 'usr-002',
    verifiedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    approvedBy: 'usr-001',
    approvedAt: new Date(Date.now() - 0.5 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'bkg-002',
    requesterId: 'usr-006',
    requesterName: 'Rudi Hermawan',
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    startTime: '13:00',
    endTime: '15:00',
    subject: 'Praktikum Basis Data',
    className: 'SI-3B',
    studentCount: 22,
    equipmentNeeded: ['Proyektor'],
    purpose: 'Praktikum SQL dan MySQL',
    status: 'verified',
    verifiedBy: 'usr-002',
    verifiedAt: new Date().toISOString(),
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'bkg-003',
    requesterId: 'usr-003',
    requesterName: 'Ibu Sri Handayani',
    date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    startTime: '10:00',
    endTime: '12:00',
    subject: 'Praktikum Mobile Programming',
    className: 'TI-3A',
    studentCount: 20,
    equipmentNeeded: ['Proyektor', 'Kabel USB-C'],
    purpose: 'Pengenalan Android Studio dan Kotlin',
    status: 'pending',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'bkg-004',
    requesterId: 'usr-006',
    requesterName: 'Rudi Hermawan',
    date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    startTime: '08:00',
    endTime: '10:00',
    subject: 'UTS Praktikum Jaringan',
    className: 'SI-2A',
    studentCount: 25,
    equipmentNeeded: [],
    purpose: 'Ujian Tengah Semester',
    status: 'rejected',
    rejectionReason: 'Kapasitas lab tidak mencukupi untuk 25 mahasiswa',
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

// Sample Attendance Records
export const mockAttendance: AttendanceRecord[] = [
  {
    id: 'att-001',
    visitorId: 'usr-004',
    visitorName: 'Andi Pratama',
    nim: '2023001001',
    pcId: 'pc-001',
    checkInTime: '08:15',
    checkOutTime: '10:05',
    date: new Date().toISOString().split('T')[0],
    sessionType: 'praktikum',
    notes: 'Praktikum Pemrograman Web',
  },
  {
    id: 'att-002',
    visitorId: 'usr-005',
    visitorName: 'Dewi Lestari',
    nim: '2023001002',
    pcId: 'pc-002',
    checkInTime: '08:20',
    checkOutTime: '10:00',
    date: new Date().toISOString().split('T')[0],
    sessionType: 'praktikum',
    notes: 'Praktikum Pemrograman Web',
  },
  {
    id: 'att-003',
    visitorId: 'usr-004',
    visitorName: 'Andi Pratama',
    nim: '2023001001',
    pcId: 'pc-005',
    checkInTime: '14:00',
    date: new Date().toISOString().split('T')[0],
    sessionType: 'tugas',
    notes: 'Mengerjakan tugas akhir',
  },
]

// Sample Tickets
export const mockTickets: Ticket[] = [
  {
    id: 'tkt-001',
    reporterId: 'usr-004',
    reporterName: 'Andi Pratama',
    pcId: 'pc-008',
    category: 'hardware',
    priority: 'sedang',
    title: 'Keyboard tidak responsif',
    description: 'Beberapa tombol keyboard (A, S, D) tidak berfungsi dengan baik. Harus ditekan kuat-kuat.',
    status: 'dalam_perbaikan',
    assignedTo: 'usr-002',
    assignedToName: 'Budi Santoso',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    verifiedAt: new Date(Date.now() - 1.5 * 24 * 60 * 60 * 1000).toISOString(),
    verifiedBy: 'usr-002',
  },
  {
    id: 'tkt-002',
    reporterId: 'usr-005',
    reporterName: 'Dewi Lestari',
    pcId: 'pc-016',
    category: 'hardware',
    priority: 'tinggi',
    title: 'Monitor mati total',
    description: 'Monitor tidak menyala sama sekali, lampu indikator mati. Sudah dicoba ganti kabel power.',
    status: 'diverifikasi',
    assignedTo: 'usr-002',
    assignedToName: 'Budi Santoso',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 0.5 * 24 * 60 * 60 * 1000).toISOString(),
    verifiedAt: new Date(Date.now() - 0.5 * 24 * 60 * 60 * 1000).toISOString(),
    verifiedBy: 'usr-002',
  },
  {
    id: 'tkt-003',
    reporterId: 'usr-003',
    reporterName: 'Ibu Sri Handayani',
    pcId: 'pc-010',
    category: 'software',
    priority: 'rendah',
    title: 'Visual Studio Code outdated',
    description: 'Versi VS Code masih 1.70, perlu diupdate ke versi terbaru untuk extension compatibility.',
    status: 'selesai',
    assignedTo: 'usr-002',
    assignedToName: 'Budi Santoso',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    resolvedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    resolutionNotes: 'VS Code telah diupdate ke versi 1.85. Semua extension berfungsi normal.',
  },
  {
    id: 'tkt-004',
    reporterId: 'usr-004',
    reporterName: 'Andi Pratama',
    pcId: 'pc-003',
    category: 'jaringan',
    priority: 'sedang',
    title: 'Koneksi internet lambat',
    description: 'Kecepatan download sangat lambat, hanya sekitar 1 Mbps. PC lain normal.',
    status: 'dilaporkan',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

// SOP Rules
export const sopRules: SOPRule[] = [
  // Tata Tertib
  {
    id: 'sop-001',
    category: 'tata_tertib',
    title: 'Kewajiban Registrasi',
    description: 'Setiap pengguna wajib melakukan registrasi kehadiran sebelum menggunakan fasilitas laboratorium.',
    order: 1,
  },
  {
    id: 'sop-002',
    category: 'tata_tertib',
    title: 'Larangan Makan dan Minum',
    description: 'Dilarang membawa dan mengonsumsi makanan serta minuman di dalam ruangan laboratorium.',
    order: 2,
  },
  {
    id: 'sop-003',
    category: 'tata_tertib',
    title: 'Kebersihan Tempat Kerja',
    description: 'Pengguna wajib menjaga kebersihan meja dan area kerja selama dan setelah penggunaan.',
    order: 3,
  },
  {
    id: 'sop-004',
    category: 'tata_tertib',
    title: 'Pelaporan Kerusakan',
    description: 'Segala bentuk kerusakan atau masalah pada perangkat harus segera dilaporkan kepada laboran.',
    order: 4,
  },
  {
    id: 'sop-005',
    category: 'tata_tertib',
    title: 'Jam Operasional',
    description: 'Laboratorium beroperasi sesuai jam yang ditentukan (07:00 - 17:00 WIB). Penggunaan di luar jam operasional harus mendapat izin tertulis.',
    order: 5,
  },
  // K3
  {
    id: 'sop-006',
    category: 'k3',
    title: 'Keselamatan Listrik',
    description: 'Tidak diperkenankan menyentuh instalasi listrik atau mencabut kabel tanpa pengawasan laboran.',
    order: 1,
  },
  {
    id: 'sop-007',
    category: 'k3',
    title: 'Prosedur Darurat',
    description: 'Pahami lokasi pintu darurat, alat pemadam kebakaran, dan titik kumpul evakuasi.',
    order: 2,
  },
  {
    id: 'sop-008',
    category: 'k3',
    title: 'Posisi Duduk Ergonomis',
    description: 'Gunakan kursi dengan posisi yang benar untuk mencegah cedera akibat postur tubuh yang salah.',
    order: 3,
  },
  // Penggunaan Peralatan
  {
    id: 'sop-009',
    category: 'penggunaan_peralatan',
    title: 'Shutdown Prosedur',
    description: 'Matikan komputer dengan prosedur shutdown yang benar. Jangan langsung mencabut kabel power.',
    order: 1,
  },
  {
    id: 'sop-010',
    category: 'penggunaan_peralatan',
    title: 'Instalasi Software',
    description: 'Dilarang menginstal software tanpa izin. Hubungi laboran jika membutuhkan software tertentu.',
    order: 2,
  },
  {
    id: 'sop-011',
    category: 'penggunaan_peralatan',
    title: 'Penyimpanan Data',
    description: 'Simpan data di folder yang ditentukan atau media penyimpanan pribadi. Data di desktop akan dihapus secara berkala.',
    order: 3,
  },
]

// Activity Logs
export const mockActivityLogs: ActivityLog[] = [
  {
    id: 'log-001',
    userId: 'usr-004',
    userName: 'Andi Pratama',
    action: 'check_in',
    resource: 'attendance',
    resourceId: 'att-003',
    details: 'Check-in di PC-005',
    timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: 'log-002',
    userId: 'usr-002',
    userName: 'Budi Santoso',
    action: 'update_status',
    resource: 'ticket',
    resourceId: 'tkt-001',
    details: 'Status diubah ke "Dalam Perbaikan"',
    timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'log-003',
    userId: 'usr-001',
    userName: 'Dr. Ahmad Wijaya',
    action: 'approve',
    resource: 'booking',
    resourceId: 'bkg-001',
    details: 'Menyetujui pemesanan lab TI-2A',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'log-004',
    userId: 'usr-003',
    userName: 'Ibu Sri Handayani',
    action: 'create',
    resource: 'booking',
    resourceId: 'bkg-003',
    details: 'Membuat pemesanan baru untuk TI-3A',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
]
