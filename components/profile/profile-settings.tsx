'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/lib/auth-context'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { 
  User, 
  Mail, 
  Phone, 
  Building, 
  IdCard, 
  Lock, 
  Save,
  Camera,
  Shield,
  Clock,
  Upload,
  X,
  Loader2,
  Eye,
  EyeOff
} from 'lucide-react'
import { roleLabels } from '@/lib/permissions'

export function ProfileSettings() {
  const { user, refreshUser } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  // Profile form state
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [department, setDepartment] = useState(user?.department || '')
  
  // Password form state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)

  // Avatar preview
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const supabase = createClient()

  useEffect(() => {
    if (user) {
      setName(user.name || '')
      setPhone(user.phone || '')
      setDepartment(user.department || '')
    }
  }, [user])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!validTypes.includes(file.type)) {
      toast.error('Format file tidak valid. Gunakan JPEG, PNG, GIF, atau WebP.')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file terlalu besar. Maksimal 5MB.')
      return
    }

    setSelectedFile(file)
    const reader = new FileReader()
    reader.onloadend = () => {
      setAvatarPreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleUploadAvatar = async () => {
    if (!selectedFile || !user) return

    setIsUploadingAvatar(true)
    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('userId', user.id)
      if (user.avatar) {
        formData.append('oldAvatarUrl', user.avatar)
      }

      const response = await fetch('/api/avatar/upload', {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Upload gagal')
      }

      toast.success('Foto profil berhasil diperbarui')
      setAvatarPreview(null)
      setSelectedFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      if (refreshUser) await refreshUser()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal mengupload foto')
    } finally {
      setIsUploadingAvatar(false)
    }
  }

  const cancelAvatarUpload = () => {
    setAvatarPreview(null)
    setSelectedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    
    setIsLoading(true)
    try {
      const { error } = await supabase
        .from('users')
        .update({
          name,
          phone,
          department,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id)

      if (error) throw error

      // Log activity
      await supabase.from('activity_logs').insert({
        user_id: user.id,
        action: 'update_profile',
        resource: 'users',
        details: { updated_fields: ['name', 'phone', 'department'] }
      })

      // Refresh user data
      if (refreshUser) await refreshUser()
      
      toast.success('Profil berhasil diperbarui')
    } catch (error) {
      console.error('Error updating profile:', error)
      toast.error('Gagal memperbarui profil')
    } finally {
      setIsLoading(false)
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    if (newPassword !== confirmPassword) {
      toast.error('Kata sandi baru tidak cocok')
      return
    }

    if (newPassword.length < 6) {
      toast.error('Kata sandi minimal 6 karakter')
      return
    }

    setIsChangingPassword(true)
    try {
      // Verify current password
      const { data: credential } = await supabase
        .from('user_credentials')
        .select('password')
        .eq('user_id', user.id)
        .single()

      if (credential?.password !== currentPassword) {
        toast.error('Kata sandi saat ini salah')
        setIsChangingPassword(false)
        return
      }

      // Update password
      const { error } = await supabase
        .from('user_credentials')
        .update({ password: newPassword })
        .eq('user_id', user.id)

      if (error) throw error

      // Also update in users table
      await supabase
        .from('users')
        .update({ password_hash: newPassword })
        .eq('id', user.id)

      // Log activity
      await supabase.from('activity_logs').insert({
        user_id: user.id,
        action: 'change_password',
        resource: 'user_credentials',
        details: { message: 'Password changed successfully' }
      })

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      toast.success('Kata sandi berhasil diubah')
    } catch (error) {
      console.error('Error changing password:', error)
      toast.error('Gagal mengubah kata sandi')
    } finally {
      setIsChangingPassword(false)
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  if (!user) return null

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <div className="relative">
              <Avatar className="h-24 w-24 border-4 border-background shadow-lg">
                <AvatarImage src={avatarPreview || user.avatar} alt={user.name} />
                <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={handleFileSelect}
                className="hidden"
              />
              {!avatarPreview && (
                <Button
                  size="icon"
                  variant="secondary"
                  className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full shadow-md"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera className="h-4 w-4" />
                </Button>
              )}
            </div>

            {/* Avatar upload actions */}
            {avatarPreview ? (
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">Pratinjau foto baru</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleUploadAvatar}
                    disabled={isUploadingAvatar}
                  >
                    {isUploadingAvatar ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="mr-2 h-4 w-4" />
                    )}
                    Simpan Foto
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={cancelAvatarUpload}
                    disabled={isUploadingAvatar}
                  >
                    <X className="mr-2 h-4 w-4" />
                    Batal
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex-1 text-center sm:text-left">
                <h2 className="text-2xl font-bold">{user.name}</h2>
                <p className="text-muted-foreground">{user.email}</p>
                <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start">
                  <Badge variant="default" className="gap-1">
                    <Shield className="h-3 w-3" />
                    {roleLabels[user.role]}
                  </Badge>
                  <Badge variant="outline" className="gap-1">
                    <Building className="h-3 w-3" />
                    {user.department}
                  </Badge>
                  {user.nip && (
                    <Badge variant="secondary" className="gap-1">
                      <IdCard className="h-3 w-3" />
                      NIP: {user.nip}
                    </Badge>
                  )}
                  {user.nim && (
                    <Badge variant="secondary" className="gap-1">
                      <IdCard className="h-3 w-3" />
                      NIM: {user.nim}
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Settings Tabs */}
      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="profile" className="gap-2">
            <User className="h-4 w-4" />
            Profil
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Lock className="h-4 w-4" />
            Keamanan
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Informasi Profil</CardTitle>
              <CardDescription>
                Perbarui informasi profil Anda. Email dan peran tidak dapat diubah.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nama Lengkap</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="pl-9"
                        placeholder="Nama lengkap"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        value={user.email}
                        disabled
                        className="pl-9 bg-muted"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Nomor Telepon</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="pl-9"
                        placeholder="08xxxxxxxxxx"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="department">Departemen</Label>
                    <div className="relative">
                      <Building className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="department"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="pl-9"
                        placeholder="Nama departemen"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role">Peran</Label>
                    <div className="relative">
                      <Shield className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="role"
                        value={roleLabels[user.role]}
                        disabled
                        className="pl-9 bg-muted"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="nip">{user.nim ? 'NIM' : 'NIP'}</Label>
                    <div className="relative">
                      <IdCard className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="nip"
                        value={user.nip || user.nim || '-'}
                        disabled
                        className="pl-9 bg-muted"
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="flex justify-end">
                  <Button type="submit" disabled={isLoading} className="gap-2">
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    {isLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Ubah Kata Sandi</CardTitle>
              <CardDescription>
                Pastikan akun Anda menggunakan kata sandi yang kuat dan unik.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Kata Sandi Saat Ini</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="currentPassword"
                      type={showCurrentPassword ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="pl-9 pr-10"
                      placeholder="Masukkan kata sandi saat ini"
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1 h-8 w-8"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword">Kata Sandi Baru</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="newPassword"
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="pl-9 pr-10"
                      placeholder="Minimal 6 karakter"
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1 h-8 w-8"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Konfirmasi Kata Sandi Baru</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="pl-9"
                      placeholder="Ulangi kata sandi baru"
                      required
                    />
                  </div>
                </div>

                <Separator />

                <div className="flex justify-end">
                  <Button type="submit" disabled={isChangingPassword} className="gap-2">
                    {isChangingPassword ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                    {isChangingPassword ? 'Mengubah...' : 'Ubah Kata Sandi'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Activity Log */}
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Aktivitas Terakhir
              </CardTitle>
              <CardDescription>
                Riwayat aktivitas akun Anda dalam sistem
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ActivityList userId={user.id} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function ActivityList({ userId }: { userId: string }) {
  const [activities, setActivities] = useState<Array<{
    id: string
    action: string
    resource: string
    created_at: string
  }>>([])
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function fetchActivities() {
      const { data } = await supabase
        .from('activity_logs')
        .select('id, action, resource, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(5)

      if (data) setActivities(data)
      setIsLoading(false)
    }
    fetchActivities()
  }, [userId, supabase])

  const actionLabels: Record<string, string> = {
    login: 'Masuk ke sistem',
    logout: 'Keluar dari sistem',
    update_profile: 'Memperbarui profil',
    update_avatar: 'Mengubah foto profil',
    change_password: 'Mengubah kata sandi',
    create_booking: 'Membuat pemesanan',
    check_in: 'Check-in ke lab',
    check_out: 'Check-out dari lab',
    create_ticket: 'Membuat tiket',
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (activities.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">Belum ada aktivitas tercatat</p>
  }

  return (
    <div className="space-y-3">
      {activities.map((activity) => (
        <div key={activity.id} className="flex items-center justify-between rounded-lg border p-3">
          <span className="text-sm">
            {actionLabels[activity.action] || activity.action}
          </span>
          <span className="text-xs text-muted-foreground">
            {new Date(activity.created_at).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        </div>
      ))}
    </div>
  )
}
