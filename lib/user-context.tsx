'use client'

import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from 'react'
import type { User, UserRole } from './types'
import { createClient } from '@/lib/supabase/client'
import { mockUsers } from './mock-data'

interface UserContextType {
  users: User[]
  isLoading: boolean
  addUser: (user: Omit<User, 'id'>, password: string) => Promise<boolean>
  updateUser: (user: User) => Promise<boolean>
  deleteUser: (userId: string) => Promise<boolean>
  resetPassword: (userId: string, newPassword: string) => Promise<boolean>
  refreshUsers: () => Promise<void>
}

const UserContext = createContext<UserContextType | undefined>(undefined)

export function UserProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const canUseSupabase = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
    return Boolean(url && key && !url.includes('dummy') && !key.includes('dummy'))
  }, [])

  const supabase = useMemo(() => {
    if (!canUseSupabase) {
      console.warn('UserProvider is using mock data because Supabase is unavailable or invalid.')
      return null
    }
    return createClient()
  }, [canUseSupabase])

  // Load users from database
  const loadUsers = useCallback(async () => {
    if (!supabase) {
      setUsers(mockUsers)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      const mappedUsers: User[] = (data || []).map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role as UserRole,
        nip: u.nip,
        nim: u.nim,
        department: u.department,
        phone: u.phone,
        avatar: u.avatar,
      }))

      setUsers(mappedUsers)
    } catch (error) {
      if (error instanceof Error) {
        console.warn('Supabase user load failed, falling back to mock users:', error.message)
      } else {
        console.warn('Supabase user load failed, falling back to mock users:', JSON.stringify(error) || error)
      }
      setUsers(mockUsers)
    } finally {
      setIsLoading(false)
    }
  }, [supabase])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  const refreshUsers = useCallback(async () => {
    await loadUsers()
  }, [loadUsers])

  const addUser = useCallback(async (userData: Omit<User, 'id'>, password: string): Promise<boolean> => {
    if (!supabase) {
      const newUser: User = {
        id: `mock-${Date.now()}`,
        name: userData.name,
        email: userData.email,
        role: userData.role,
        nip: userData.nip || undefined,
        nim: userData.nim || undefined,
        department: userData.department || undefined,
        phone: userData.phone || undefined,
        avatar: userData.avatar || undefined,
      }
      setUsers((current) => [newUser, ...current])
      return true
    }

    try {
      // Insert user
      const { data: newUser, error: userError } = await supabase
        .from('users')
        .insert({
          name: userData.name,
          email: userData.email,
          password_hash: password,
          role: userData.role,
          nip: userData.nip || null,
          nim: userData.nim || null,
          department: userData.department || null,
          phone: userData.phone || null,
          is_active: true,
        })
        .select()
        .single()

      if (userError) throw userError

      // Insert credentials
      const { error: credError } = await supabase
        .from('user_credentials')
        .insert({
          user_id: newUser.id,
          email: userData.email,
          password: password,
        })

      if (credError) throw credError

      // Log activity
      await supabase.from('activity_logs').insert({
        action: 'create_user',
        resource: 'users',
        details: { created_user: newUser.id, email: userData.email }
      })

      await loadUsers()
      return true
    } catch (error) {
      console.error('Error adding user:', error)
      return false
    }
  }, [supabase, loadUsers])

  const updateUser = useCallback(async (updatedUser: User): Promise<boolean> => {
    if (!supabase) {
      setUsers((current) => current.map((user) => user.id === updatedUser.id ? updatedUser : user))
      return true
    }

    try {
      // Update user
      const { error: userError } = await supabase
        .from('users')
        .update({
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          nip: updatedUser.nip || null,
          nim: updatedUser.nim || null,
          department: updatedUser.department || null,
          phone: updatedUser.phone || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', updatedUser.id)

      if (userError) throw userError

      // Update email in credentials if needed
      const { error: credError } = await supabase
        .from('user_credentials')
        .update({ email: updatedUser.email })
        .eq('user_id', updatedUser.id)

      if (credError) throw credError

      // Log activity
      await supabase.from('activity_logs').insert({
        action: 'update_user',
        resource: 'users',
        details: { updated_user: updatedUser.id }
      })

      await loadUsers()
      return true
    } catch (error) {
      console.error('Error updating user:', error)
      return false
    }
  }, [supabase, loadUsers])

  const deleteUser = useCallback(async (userId: string): Promise<boolean> => {
    if (!supabase) {
      setUsers((current) => current.filter((user) => user.id !== userId))
      return true
    }

    try {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', userId)

      if (error) throw error

      // Log activity
      await supabase.from('activity_logs').insert({
        action: 'delete_user',
        resource: 'users',
        details: { deleted_user: userId }
      })

      await loadUsers()
      return true
    } catch (error) {
      console.error('Error deleting user:', error)
      return false
    }
  }, [supabase, loadUsers])

  const resetPassword = useCallback(async (userId: string, newPassword: string): Promise<boolean> => {
    if (!supabase) {
      return true
    }

    try {
      // Update credentials
      const { error: credError } = await supabase
        .from('user_credentials')
        .update({ password: newPassword })
        .eq('user_id', userId)

      if (credError) throw credError

      // Also update password_hash in users table
      const { error: userError } = await supabase
        .from('users')
        .update({ password_hash: newPassword })
        .eq('id', userId)

      if (userError) throw userError

      // Log activity
      await supabase.from('activity_logs').insert({
        action: 'reset_password',
        resource: 'user_credentials',
        details: { user_id: userId }
      })

      return true
    } catch (error) {
      console.error('Error resetting password:', error)
      return false
    }
  }, [supabase])

  return (
    <UserContext.Provider
      value={{
        users,
        isLoading,
        addUser,
        updateUser,
        deleteUser,
        resetPassword,
        refreshUsers,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}

export function useUsers() {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error('useUsers must be used within a UserProvider')
  }
  return context
}
