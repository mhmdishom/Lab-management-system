import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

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

function validateSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  if (!url || !key) return false
  if (url.includes('dummy') || key.includes('dummy')) return false
  return true
}

function invalidSupabaseResponse() {
  return NextResponse.json(
    { error: 'Supabase environment variables not configured or invalid' },
    { status: 500 },
  )
}

async function getServerConfig() {
  const supabase = await createClient()
  const { data, error } = await supabase.from('labs').select('*').single()

  if (error && error.code !== 'PGRST116') {
    throw error
  }

  if (data) {
    return data as LabConfig
  }

  const { data: newConfig, error: insertError } = await supabase
    .from('labs')
    .insert(defaultConfig)
    .select()
    .single()

  if (insertError) {
    throw insertError
  }

  return newConfig as LabConfig
}

export async function GET() {
  try {
    if (!validateSupabaseConfig()) {
      return invalidSupabaseResponse()
    }

    const config = await getServerConfig()
    return NextResponse.json({ config })
  } catch (error) {
    console.error('Lab config GET failed:', error)
    return NextResponse.json({ error: (error as Error).message || 'Unable to load lab config' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    if (!validateSupabaseConfig()) {
      return invalidSupabaseResponse()
    }

    const body = await request.json()
    const payload = body as Partial<LabConfig>
    const supabase = await createClient()

    let config: LabConfig
    if (payload.id && payload.id !== LOCAL_CONFIG_ID) {
      const { data, error } = await supabase
        .from('labs')
        .update({
          name: payload.name,
          location: payload.location,
          capacity: payload.capacity,
          grid_rows: payload.grid_rows,
          grid_cols: payload.grid_cols,
          open_time: payload.open_time,
          close_time: payload.close_time,
        })
        .eq('id', payload.id)
        .select()
        .single()

      if (error) {
        throw error
      }

      config = data as LabConfig
    } else {
      const { data, error } = await supabase
        .from('labs')
        .insert({
          name: payload.name ?? defaultConfig.name,
          location: payload.location ?? defaultConfig.location,
          capacity: payload.capacity ?? defaultConfig.capacity,
          grid_rows: payload.grid_rows ?? defaultConfig.grid_rows,
          grid_cols: payload.grid_cols ?? defaultConfig.grid_cols,
          open_time: payload.open_time ?? defaultConfig.open_time,
          close_time: payload.close_time ?? defaultConfig.close_time,
        })
        .select()
        .single()

      if (error) {
        throw error
      }

      config = data as LabConfig
    }

    return NextResponse.json({ config })
  } catch (error) {
    console.error('Lab config PUT failed:', error)
    return NextResponse.json({ error: (error as Error).message || 'Unable to save lab config' }, { status: 500 })
  }
}
