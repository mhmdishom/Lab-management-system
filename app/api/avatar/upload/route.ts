import { put, del } from '@vercel/blob'
import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const userId = formData.get('userId') as string
    const oldAvatarUrl = formData.get('oldAvatarUrl') as string | null

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 })
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.' },
        { status: 400 }
      )
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 5MB.' },
        { status: 400 }
      )
    }

    // Delete old avatar if exists
    if (oldAvatarUrl && oldAvatarUrl.includes('blob.vercel-storage.com')) {
      try {
        await del(oldAvatarUrl)
      } catch {
        // Ignore error if old file doesn't exist
      }
    }

    // Generate unique filename
    const extension = file.name.split('.').pop() || 'jpg'
    const filename = `avatars/${userId}-${Date.now()}.${extension}`

    // Upload new avatar
    const blob = await put(filename, file, {
      access: 'public',
    })

    // Update user avatar in database
    const supabase = await createClient()
    const { error: updateError } = await supabase
      .from('users')
      .update({ avatar: blob.url, updated_at: new Date().toISOString() })
      .eq('id', userId)

    if (updateError) {
      // If database update fails, delete the uploaded blob
      await del(blob.url)
      return NextResponse.json(
        { error: 'Failed to update user avatar' },
        { status: 500 }
      )
    }

    // Log activity
    await supabase.from('activity_logs').insert({
      user_id: userId,
      action: 'update_avatar',
      resource: 'profile',
      details: { new_avatar: blob.url },
    })

    return NextResponse.json({ url: blob.url })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
