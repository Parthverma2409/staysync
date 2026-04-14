'use client'

import { useEffect, useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

interface UseRealtimeTableOptions {
  table: string
  queryKey: unknown[]
  filter?: string
}

/**
 * Subscribes to a Supabase Realtime table channel and invalidates the
 * TanStack Query cache on any INSERT / UPDATE / DELETE event.
 */
export function useRealtimeTable({ table, queryKey, filter }: UseRealtimeTableOptions) {
  const queryClient = useQueryClient()

  const invalidate = useCallback(() => {
    queryClient.invalidateQueries({ queryKey })
  }, [queryClient, queryKey])

  useEffect(() => {
    const supabase = createClient()
    const channelName = `realtime-${table}-${filter ?? 'all'}`

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table,
          ...(filter ? { filter } : {}),
        },
        (_payload: RealtimePostgresChangesPayload<Record<string, unknown>>) => {
          invalidate()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [table, filter, invalidate])
}
