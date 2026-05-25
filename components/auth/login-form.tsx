'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { roleDisplayNames, roleDescriptions } from '@/lib/permissions'
import type { UserRole } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { Monitor, Shield, User, GraduationCap, Wrench, LogIn, ArrowRight } from 'lucide-react'

const roleIcons: Record<UserRole, React.ReactNode> = {
  kepala_lab: <Shield className="h-5 w-5" />,
  laboran: <Wrench className="h-5 w-5" />,
  dosen: <GraduationCap className="h-5 w-5" />,
  mahasiswa: <User className="h-5 w-5" />,
}

// Hand-crafted modern color themes for each role to look premium and dynamic
const roleStyles: Record<UserRole, { bg: string; text: string; border: string; iconBg: string }> = {
  kepala_lab: {
    bg: 'hover:bg-amber-500/5 hover:border-amber-500/40 hover:shadow-amber-500/5',
    text: 'text-amber-600 dark:text-amber-400',
    border: 'border-amber-500/10 dark:border-amber-500/20',
    iconBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
  laboran: {
    bg: 'hover:bg-indigo-500/5 hover:border-indigo-500/40 hover:shadow-indigo-500/5',
    text: 'text-indigo-600 dark:text-indigo-400',
    border: 'border-indigo-500/10 dark:border-indigo-500/20',
    iconBg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  },
  dosen: {
    bg: 'hover:bg-emerald-500/5 hover:border-emerald-500/40 hover:shadow-emerald-500/5',
    text: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-500/10 dark:border-emerald-500/20',
    iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  mahasiswa: {
    bg: 'hover:bg-sky-500/5 hover:border-sky-500/40 hover:shadow-sky-500/5',
    text: 'text-sky-600 dark:text-sky-400',
    border: 'border-sky-500/10 dark:border-sky-500/20',
    iconBg: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
  },
}

export function LoginForm() {
  const router = useRouter()
  const { login, loginAsRole } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      const result = await login(email, password)
      if (result.success) {
        toast.success('Berhasil masuk!')
        router.push('/dashboard')
      } else {
        toast.error(result.error || 'Email atau kata sandi tidak valid')
      }
    } catch {
      toast.error('Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickLogin = (role: UserRole) => {
    setIsLoading(true)
    loginAsRole(role)
    toast.success(`Masuk sebagai ${roleDisplayNames[role]}`)
    router.push('/dashboard')
  }

  return (
    <Card className="w-full max-w-lg sm:max-w-xl border border-border/40 bg-background/60 backdrop-blur-xl shadow-2xl transition-all duration-500 hover:shadow-primary/5 rounded-2xl overflow-hidden p-3">
      <CardHeader className="space-y-2 text-center pb-6 pt-8">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-300 hover:rotate-12 hover:scale-105">
          <Monitor className="h-9 w-9 animate-pulse" />
        </div>
        <CardTitle className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          SILAB
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground/80 max-w-sm mx-auto leading-relaxed">
          Sistem Informasi dan Manajemen Laboratorium Informatika
        </CardDescription>
      </CardHeader>
      
      <CardContent className="px-6 pb-8">
        <Tabs defaultValue="demo" className="w-full">
          <TabsList className="grid w-full grid-cols-2 p-1 bg-muted/60 rounded-xl mb-6">
            <TabsTrigger value="demo" className="rounded-lg py-2.5 font-medium transition-all duration-200">
              Mode Demo
            </TabsTrigger>
            <TabsTrigger value="login" className="rounded-lg py-2.5 font-medium transition-all duration-200">
              Masuk
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="demo" className="space-y-4 focus-visible:outline-none">
            <div className="text-left space-y-1 mb-5 px-1">
              <h3 className="font-bold text-foreground text-lg">Akses Instan</h3>
              <p className="text-xs text-muted-foreground/80">
                Pilih peran di bawah ini untuk mencoba sistem dengan data simulasi penuh
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(Object.keys(roleDisplayNames) as UserRole[]).map((role) => {
                const style = roleStyles[role]
                return (
                  <button
                    key={role}
                    type="button"
                    className={`group flex flex-col justify-between items-start w-full p-5 rounded-2xl border bg-card/30 text-left transition-all duration-300 transform hover:scale-[1.03] hover:-translate-y-1 hover:shadow-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/20 ${style.border} ${style.bg}`}
                    onClick={() => handleQuickLogin(role)}
                    disabled={isLoading}
                  >
                    <div className="flex w-full items-center justify-between mb-4">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-xl shadow-inner transition-all duration-300 group-hover:scale-110 ${style.iconBg}`}>
                        {roleIcons[role]}
                      </div>
                      <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${style.iconBg}`}>
                        Demo
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5 w-full min-w-0">
                      <span className="font-bold text-foreground text-sm group-hover:text-primary transition-colors duration-200 truncate">
                        {roleDisplayNames[role]}
                      </span>
                      <span className="text-[11px] text-muted-foreground/80 leading-relaxed min-h-[36px] line-clamp-2 group-hover:text-muted-foreground transition-colors">
                        {roleDescriptions[role]}
                      </span>
                    </div>
                    <div className="mt-4 flex w-full justify-end items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <span className="text-[10px] font-bold text-primary mr-1.5">Masuk</span>
                      <ArrowRight className="h-3 w-3 text-primary transform group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                )
              })}
            </div>
          </TabsContent>
          
          <TabsContent value="login" className="space-y-4 focus-visible:outline-none">
            <div className="text-left space-y-1 mb-5 px-1">
              <h3 className="font-bold text-foreground text-lg">Masuk Akun</h3>
              <p className="text-xs text-muted-foreground/80">
                Gunakan kredensial institusi Anda untuk masuk ke sistem
              </p>
            </div>

            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-bold text-muted-foreground tracking-wider uppercase">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="nama@institusi.ac.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl py-6 px-4 bg-muted/20 border-muted/50 focus-visible:ring-primary/20 focus-visible:border-primary/50 transition-all duration-200 text-sm"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-xs font-bold text-muted-foreground tracking-wider uppercase">Kata Sandi</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="rounded-xl py-6 px-4 bg-muted/20 border-muted/50 focus-visible:ring-primary/20 focus-visible:border-primary/50 transition-all duration-200 text-sm"
                  required
                />
              </div>
              <Button type="submit" className="w-full rounded-xl py-6 mt-4 font-bold shadow-lg shadow-primary/20 hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-300 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground hover:scale-[1.01]" disabled={isLoading}>
                <LogIn className="mr-2 h-4 w-4" />
                {isLoading ? 'Memproses...' : 'Masuk ke Dasbor'}
              </Button>
              <p className="text-center text-xs text-muted-foreground/70 pt-2">
                Hubungi administrator jika belum memiliki akun
              </p>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

