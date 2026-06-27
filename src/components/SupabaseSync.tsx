'use client'

import { useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useUserStore } from '@/store/userStore'

/**
 * Syncs the Clerk user ID with the Zustand store,
 * triggering a Supabase load when the user signs in.
 * Place this component inside ClerkProvider.
 */
export default function SupabaseSync() {
  const { user, isLoaded } = useUser()
  const setClerkUserId = useUserStore(s => s.setClerkUserId)
  const clerkUserId = useUserStore(s => s.clerkUserId)

  useEffect(() => {
    if (!isLoaded) return

    const newUserId = user?.id ?? null

    // Only update if the user ID actually changed
    if (newUserId !== clerkUserId) {
      setClerkUserId(newUserId)
    }
  }, [user, isLoaded, clerkUserId, setClerkUserId])

  return null
}
