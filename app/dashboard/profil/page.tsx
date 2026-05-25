'use client'

import { ProfileSettings } from '@/components/profile/profile-settings'
import { RoleGuard } from '@/components/auth/role-guard'

export default function ProfilPage() {
  return (
    <RoleGuard allowedRoles={['kepala_lab', 'laboran', 'dosen', 'mahasiswa']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Profil Saya</h1>
          <p className="text-muted-foreground">
            Kelola informasi profil dan pengaturan akun Anda
          </p>
        </div>
        <ProfileSettings />
      </div>
    </RoleGuard>
  )
}
