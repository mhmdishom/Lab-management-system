'use client'

import { useState, useEffect, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { 
  Building2, 
  Clock, 
  MapPin, 
  Monitor, 
  Save,
  RotateCcw,
  Loader2,
} from 'lucide-react'

interface LabConfig {
  id: string
  name: string
  location: string
  capacity: number
  grid_rows: number
  grid_cols: number
  open_time: string
  close_time: string
}

const defaultConfig: Omit<LabConfig, 'id'> = {
  name: 'Laboratorium Komputer 1',
  location: 'Gedung A Lantai 2',
  capacity: 40,
  grid_rows: 5,
  grid_cols: 8,
  open_time: '07:00',
  close_time: '17:00',
}

const LOCAL_CONFIG_ID = 'local-fallback'
const CONFIG_STORAGE_KEY = 'silab_lab_config'
const API_ROUTE = '/api/lab-config'

function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  return Boolean(url && key && !url.includes('dummy') && !key.includes('dummy'))
}

function loadLocalConfig(): LabConfig | null {
  if (typeof window === 'undefined') return null
  try {
    const stored = window.localStorage.getItem(CONFIG_STORAGE_KEY)
    return stored ? JSON.parse(stored) as LabConfig : null
  } catch {
    return null
  }
}

function saveLocalConfig(config: LabConfig) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config))
  } catch {
    // ignore local storage failures
  }
}

function isMissingEnvError(error: unknown): boolean {
  if (error instanceof Error) {
    return error.message.includes('Supabase environment variables not configured')
  }
  return false
}

async function fetchConfigFromServer() {
  const response = await fetch(API_ROUTE, {
    method: 'GET',
    cache: 'no-store',
    credentials: 'same-origin',
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null)
    throw new Error(errorBody?.error ?? `Failed to fetch lab config from server (${response.status})`)
  }

  const payload = await response.json()
  if (!payload?.config) {
    throw new Error('Invalid server response')
  }

  return payload.config as LabConfig
}

async function saveConfigToServer(config: LabConfig) {
  const response = await fetch(API_ROUTE, {
    method: 'PUT',
    cache: 'no-store',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config),
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null)
    throw new Error(errorBody?.error ?? 'Failed to save lab config to server')
  }

  const payload = await response.json()
  if (!payload?.config) {
    throw new Error('Invalid server response')
  }

  return payload.config as LabConfig
}

export function SystemSettings() {
  const [config, setConfig] = useState<LabConfig | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  const [isOfflineFallback, setIsOfflineFallback] = useState(false)
  const [hasLocalConfig, setHasLocalConfig] = useState(false)
  const [fetchStatus, setFetchStatus] = useState<'loading' | 'server' | 'local' | 'missing-env'>('loading')

  const fallbackConfig: LabConfig = {
    id: LOCAL_CONFIG_ID,
    ...defaultConfig,
  }

  const fetchLabConfig = async () => {
    if (!isSupabaseConfigured()) {
      const storedConfig = loadLocalConfig()
      setConfig(storedConfig ?? fallbackConfig)
      setIsOfflineFallback(true)
      setFetchStatus(storedConfig ? 'local' : 'missing-env')
      setIsLoading(false)
      return
    }

    try {
      console.log('Fetching lab config from server API')
      const serverConfig = await fetchConfigFromServer()
      setConfig(serverConfig)
      saveLocalConfig(serverConfig)
      setIsOfflineFallback(false)
      setFetchStatus('server')
    } catch (error) {
      console.error('Error fetching lab config from server API:', error)
      const storedConfig = loadLocalConfig()
      setConfig(storedConfig ?? fallbackConfig)
      setIsOfflineFallback(true)
      setFetchStatus(isMissingEnvError(error) ? 'missing-env' : 'local')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    const saved = loadLocalConfig()
    if (saved) {
      setConfig(saved)
      setHasLocalConfig(true)
    }
    void fetchLabConfig()
  }, [])

  const handleChange = (field: keyof LabConfig, value: string | number) => {
    if (!config) return
    const updatedConfig = { ...config, [field]: value }
    setConfig(updatedConfig)
    setHasChanges(true)
    if (fetchStatus !== 'server') {
      saveLocalConfig(updatedConfig)
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!config) return
    setIsSaving(true)

    if (!isSupabaseConfigured()) {
      saveLocalConfig(config)
      setHasChanges(false)
      setIsOfflineFallback(true)
      setFetchStatus('missing-env')
      toast.success('Pengaturan tersimpan lokal karena server Supabase belum dikonfigurasi')
      setIsSaving(false)
      return
    }

    try {
      const savedConfig = await saveConfigToServer(config)
      setConfig(savedConfig)
      saveLocalConfig(savedConfig)
      setHasChanges(false)
      setIsOfflineFallback(false)
      setFetchStatus('server')
      toast.success('Pengaturan laboratorium berhasil disimpan ke server')
    } catch (error) {
      console.error('Error saving lab config:', error)
      saveLocalConfig(config)
      setConfig(config)
      setFetchStatus(isMissingEnvError(error) ? 'missing-env' : 'local')
      setIsOfflineFallback(true)
      toast.error('Gagal menyimpan ke server. Konfigurasi tersimpan lokal sementara.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleReset = async () => {
    if (!config) return

    const resetConfig = { ...config, ...defaultConfig, id: config.id }

    if (!isSupabaseConfigured()) {
      setConfig(resetConfig)
      saveLocalConfig(resetConfig)
      setHasChanges(false)
      setIsOfflineFallback(true)
      setFetchStatus('missing-env')
      toast.success('Konfigurasi default disimpan lokal karena server Supabase belum dikonfigurasi')
      return
    }

    try {
      const savedConfig = await saveConfigToServer(resetConfig)
      setConfig(savedConfig)
      saveLocalConfig(savedConfig)
      setHasChanges(false)
      setIsOfflineFallback(false)
      setFetchStatus('server')
      toast.success('Pengaturan dikembalikan ke default dan disimpan ke server')
    } catch (saveError) {
      console.error('Error resetting lab config to server:', saveError)
      setConfig(resetConfig)
      saveLocalConfig(resetConfig)
      setHasChanges(false)
      setIsOfflineFallback(true)
      setFetchStatus('local')
      toast.error('Reset gagal ke server. Konfigurasi default disimpan lokal sementara.')
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!config) {
    return (
      <div className="flex items-center justify-center py-12 text-muted-foreground">
        Konfigurasi tidak ditemukan
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {isOfflineFallback && fetchStatus === 'missing-env' && (
        <div className="rounded-2xl border border-amber-400/50 bg-amber-500/10 p-4 text-sm text-amber-600">
          Variabel Supabase belum diatur. Menggunakan konfigurasi lokal sementara.
        </div>
      )}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Informasi Laboratorium
          </CardTitle>
          <CardDescription>
            Konfigurasi dasar informasi laboratorium
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="lab-name">Nama Laboratorium</Label>
            <Input
              id="lab-name"
              value={config.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Laboratorium Informatika"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="lab-capacity">Total Kapasitas</Label>
            <Input
              id="lab-capacity"
              type="number"
              min={1}
              value={config.capacity}
              onChange={(e) => handleChange('capacity', parseInt(e.target.value) || 1)}
            />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="lab-location" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Lokasi
            </Label>
            <Input
              id="lab-location"
              value={config.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="Gedung F, Lantai 2"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="h-5 w-5" />
            Konfigurasi Tata Letak
          </CardTitle>
          <CardDescription>
            Pengaturan tata letak grid PC di laboratorium
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="grid-rows">Jumlah Baris</Label>
            <Input
              id="grid-rows"
              type="number"
              min={1}
              max={10}
              value={config.grid_rows}
              onChange={(e) => handleChange('grid_rows', parseInt(e.target.value) || 1)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="grid-cols">Jumlah Kolom</Label>
            <Input
              id="grid-cols"
              type="number"
              min={1}
              max={15}
              value={config.grid_cols}
              onChange={(e) => handleChange('grid_cols', parseInt(e.target.value) || 1)}
            />
          </div>
          <div className="sm:col-span-2">
            <div className="rounded-lg bg-muted/50 p-4">
              <p className="text-sm text-muted-foreground">
                Total slot tersedia: <span className="font-semibold">{config.grid_rows * config.grid_cols}</span> posisi
                ({config.grid_rows} baris x {config.grid_cols} kolom)
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Jam Operasional
          </CardTitle>
          <CardDescription>
            Pengaturan jam buka dan tutup laboratorium
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="open-time">Jam Buka</Label>
            <Input
              id="open-time"
              type="time"
              value={config.open_time}
              onChange={(e) => handleChange('open_time', e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="close-time">Jam Tutup</Label>
            <Input
              id="close-time"
              type="time"
              value={config.close_time}
              onChange={(e) => handleChange('close_time', e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={handleReset}>
          <RotateCcw className="mr-2 h-4 w-4" />
          Reset ke Default
        </Button>
        <Button type="submit" disabled={!hasChanges || isSaving}>
          {isSaving ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </Button>
      </div>
    </form>
  )
}

