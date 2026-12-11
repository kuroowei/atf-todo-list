import { useCallback, useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import {
  createList,
  deleteList,
  fetchLists,
  renameList,
} from '../services/listService'
import type { ListWithOpenCount } from '../types'

const LOAD_ERROR = 'Could not load your lists. Please try again.'

export function useLists() {
  const { user } = useAuth()
  const userId = user?.id

  const [lists, setLists] = useState<ListWithOpenCount[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    fetchLists()
      .then((data) => {
        if (!active) return
        setLists(data)
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof Error ? err.message : LOAD_ERROR)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [userId])

  const refresh = useCallback(async () => {
    try {
      const data = await fetchLists()
      setLists(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : LOAD_ERROR)
    }
  }, [])

  const create = useCallback(
    async (name: string) => {
      if (!userId) throw new Error('You must be logged in to create a list.')
      await createList(userId, name)
      await refresh()
    },
    [userId, refresh],
  )

  const rename = useCallback(
    async (listId: string, name: string) => {
      await renameList(listId, name)
      await refresh()
    },
    [refresh],
  )

  const remove = useCallback(
    async (listId: string) => {
      await deleteList(listId)
      await refresh()
    },
    [refresh],
  )

  return { lists, loading, error, refresh, create, rename, remove }
}