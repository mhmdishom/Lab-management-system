'use client'

import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from 'react'
import type { User, UserRole } from './types'
import { createClient } from '@/lib/supabase/client'
import { mockUsers, userCredentials } from './mock-data'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  loginAsRole: (role: UserRole) => void
  logout: () => void
  updateSOPAgreement: () => void
  hasAgreedToSOP: boolean
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const STORAGE_KEY = 'silab_auth_user'
const SOP_STORAGE_KEY = 'silab_sop_agreed'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasAgreedToSOP, setHasAgreedToSOP] = useState(false)
  
  const supabase = useMemo(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      console.warn('Supabase env variables missing in AuthProvider')
      return null
    }
    return createClient()
  }, [])

  // Load user from localStorage on mount and sync with database
  useEffect(() => {
    const loadUser = async () => {
      const storedUser = localStorage.getItem(STORAGE_KEY)
      const sopAgreed = localStorage.getItem(SOP_STORAGE_KEY)
      
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser)
          
          // Sync with database to get latest user data, with local fallback
          let dbUser = null
          try {
            const { data } = await supabase
              .from('users')
              .select('*')
              .eq('id', parsed.id)
              .single()
            dbUser = data
          } catch (e) {
            console.warn('Failed to sync with Supabase, using mock fallback:', e)
            dbUser = mockUsers.find(u => u.id === parsed.id) || null
          }
          
          if (dbUser) {
            const userData: User = {
              id: dbUser.id,
              name: dbUser.name,
              email: dbUser.email,
              role: dbUser.role as UserRole,
              nip: dbUser.nip,
              nim: dbUser.nim,
              department: dbUser.department,
              phone: dbUser.phone,
              avatar: dbUser.avatar,
            }
            setUser(userData)
            localStorage.setItem(STORAGE_KEY, JSON.stringify(userData))
          } else {
            setUser(parsed)
          }
          
          setHasAgreedToSOP(sopAgreed === parsed.id)
        } catch {
          localStorage.removeItem(STORAGE_KEY)
        }
      }
      setIsLoading(false)
    }
    
    loadUser()
  }, [supabase])

  // Refresh user data from database
  const refreshUser = useCallback(async () => {
    if (!user) return
    
    let dbUser = null
    try {
      const { data } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()
      dbUser = data
    } catch (e) {
      console.warn('Failed to refresh user with Supabase, using mock fallback:', e)
      dbUser = mockUsers.find(u => u.id === user.id) || null
    }
    
    if (dbUser) {
      const userData: User = {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role as UserRole,
        nip: dbUser.nip,
        nim: dbUser.nim,
        department: dbUser.department,
        phone: dbUser.phone,
        avatar: dbUser.avatar,
      }
      setUser(userData)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData))
    }
  }, [user, supabase])

  // Login using Supabase database with local credentials fallback
  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      let credential = null
      let isMock = false

      try {
        const { data, error } = await supabase
          .from('user_credentials')
          .select('user_id, password')
          .eq('email', email)
          .single()
        if (error || !data) {
          throw new Error('Supabase credential fetch returned empty')
        }
        credential = data
      } catch (e) {
        console.warn('Failed to login via Supabase, using mock fallback:', e)
        const mockCred = userCredentials.find(c => c.email === email)
        if (!mockCred) {
          return { success: false, error: 'Email tidak terdaftar dalam sistem' }
        }
        credential = { user_id: mockCred.userId, password: mockCred.password }
        isMock = true
      }
      
      if (credential.password !== password) {
        return { success: false, error: 'Kata sandi salah' }
      }
      
      // Get user data
      let dbUser = null
      try {
        if (isMock) throw new Error('Using mock mode')
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', credential.user_id)
          .single()
        if (error || !data) {
          throw new Error('Supabase user fetch returned empty')
        }
        dbUser = data
      } catch (e) {
        const mockUser = mockUsers.find(u => u.id === credential.user_id)
        if (!mockUser) {
          return { success: false, error: 'User tidak ditemukan' }
        }
        dbUser = {
          ...mockUser,
          is_active: true
        }
      }
      
      if (!dbUser.is_active) {
        return { success: false, error: 'Akun Anda telah dinonaktifkan' }
      }
      
      const userData: User = {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role as UserRole,
        nip: dbUser.nip,
        nim: dbUser.nim,
        department: dbUser.department,
        phone: dbUser.phone,
        avatar: dbUser.avatar,
      }
      
      setUser(userData)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData))
      
      // Check SOP agreement
      let hasAgreed = false
      try {
        if (isMock) throw new Error('Using mock mode')
        const { data } = await supabase
          .from('sop_agreements')
          .select('id')
          .eq('user_id', userData.id)
          .single()
        hasAgreed = !!data
      } catch {
        const storedSop = localStorage.getItem(SOP_STORAGE_KEY)
        hasAgreed = storedSop === userData.id
      }
      
      setHasAgreedToSOP(hasAgreed)
      if (hasAgreed) {
        localStorage.setItem(SOP_STORAGE_KEY, userData.id)
      }
      
      // Log login activity
      try {
        await supabase.from('activity_logs').insert({
          user_id: userData.id,
          action: 'login',
          resource: 'auth',
          details: { email: userData.email }
        })
      } catch {
        console.log('Skipped logging login activity to Supabase')
      }
      
      return { success: true }
    } catch (error) {
      console.error('Login error:', error)
      return { success: false, error: 'Terjadi kesalahan saat login' }
    }
  }, [supabase])

  // Quick login as specific role (for demo purposes)
  const loginAsRole = useCallback(async (role: UserRole) => {
    let dbUser = null
    let isMock = false
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('role', role)
        .eq('is_active', true)
        .limit(1)
        .single()
      if (error || !data) throw new Error('Supabase quick login failed')
      dbUser = data
    } catch (e) {
      console.warn('Failed quick login via Supabase, using mock fallback:', e)
      const mockUser = mockUsers.find(u => u.role === role)
      if (mockUser) {
        dbUser = {
          ...mockUser,
          is_active: true
        }
        isMock = true
      }
    }
    
    if (dbUser) {
      const userData: User = {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role as UserRole,
        nip: dbUser.nip,
        nim: dbUser.nim,
        department: dbUser.department,
        phone: dbUser.phone,
        avatar: dbUser.avatar,
      }
      setUser(userData)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData))
      
      let hasAgreed = false
      try {
        if (isMock) throw new Error('Mock mode')
        const { data } = await supabase
          .from('sop_agreements')
          .select('id')
          .eq('user_id', userData.id)
          .single()
        hasAgreed = !!data
      } catch {
        const storedSop = localStorage.getItem(SOP_STORAGE_KEY)
        hasAgreed = storedSop === userData.id
      }
      
      setHasAgreedToSOP(hasAgreed)
      if (hasAgreed) {
        localStorage.setItem(SOP_STORAGE_KEY, userData.id)
      }
    }
  }, [supabase])

  const logout = useCallback(async () => {
    if (user) {
      // Log logout activity
      try {
        await supabase.from('activity_logs').insert({
          user_id: user.id,
          action: 'logout',
          resource: 'auth',
          details: { email: user.email }
        })
      } catch {
        console.log('Skipped logging logout activity to Supabase')
      }
    }
    
    setUser(null)
    setHasAgreedToSOP(false)
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(SOP_STORAGE_KEY)
  }, [user, supabase])

  const updateSOPAgreement = useCallback(async () => {
    if (user) {
      // Save to database
      try {
        await supabase.from('sop_agreements').upsert({
          user_id: user.id,
          agreed_at: new Date().toISOString(),
          version: '1.0'
        }, { onConflict: 'user_id' })
        
        // Log activity
        await supabase.from('activity_logs').insert({
          user_id: user.id,
          action: 'agree_sop',
          resource: 'sop_agreements',
          details: { version: '1.0' }
        })
      } catch {
        console.log('Skipped saving SOP agreement to Supabase')
      }
      
      localStorage.setItem(SOP_STORAGE_KEY, user.id)
      setHasAgreedToSOP(true)
    }
  }, [user, supabase])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        loginAsRole,
        logout,
        updateSOPAgreement,
        hasAgreedToSOP,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
