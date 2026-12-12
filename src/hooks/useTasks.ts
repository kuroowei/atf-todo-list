import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  clearCompletedItems,
  createItem,
  deleteItem,
  fetchItems,
  reorderItems,
  setItemCompleted,
  updateItem,
} from '../services/taskService'
import type { Item } from '../types'

const LOAD_ERROR = 'Could not load tasks. Please try again.'

export function useTasks(listId: string) {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    fetchItems(listId)
      .then((data) => {
        if (!active) return
        setItems(data)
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
  }, [listId])

  const refresh = useCallback(async () => {
    try {
      const data = await fetchItems(listId)
      setItems(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : LOAD_ERROR)
    }
  }, [listId])

  const add = useCallback(
    async (text: string, dueDate?: string | null) => {
      await createItem(listId, text, dueDate)
      await refresh()
    },
    [listId, refresh],
  )

  const edit = useCallback(
    async (itemId: string, text: string, dueDate: string | null) => {
      await updateItem(itemId, text, dueDate)
      await refresh()
    },
    [refresh],
  )

  const toggle = useCallback(
    async (itemId: string, isCompleted: boolean) => {
      await setItemCompleted(itemId, isCompleted)
      await refresh()
    },
    [refresh],
  )

  const remove = useCallback(
    async (itemId: string) => {
      await deleteItem(itemId)
      await refresh()
    },
    [refresh],
  )

  const clearCompleted = useCallback(async () => {
    await clearCompletedItems(listId)
    await refresh()
  }, [listId, refresh])

  const reorder = useCallback(
    async (orderedIds: string[]) => {
      setItems((current) => {
        const byId = new Map(current.map((item) => [item.id, item]))
        const reordered = orderedIds
          .map((id, index) => {
            const item = byId.get(id)
            return item ? { ...item, position: index + 1 } : null
          })
          .filter((item): item is Item => item !== null)
        return reordered
      })
      try {
        await reorderItems(orderedIds)
      } catch (err) {
        await refresh()
        throw err
      }
    },
    [refresh],
  )

  const openItems = useMemo(
    () => items.filter((item) => !item.is_completed),
    [items],
  )
  const completedItems = useMemo(
    () => items.filter((item) => item.is_completed),
    [items],
  )

  return {
    items,
    openItems,
    completedItems,
    openCount: openItems.length,
    loading,
    error,
    refresh,
    add,
    edit,
    toggle,
    remove,
    clearCompleted,
    reorder,
  }
}