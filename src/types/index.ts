export interface List {
  id: string
  user_id: string
  name: string
  created_at: string
  updated_at: string
}

export interface Item {
  id: string
  list_id: string
  text: string
  is_completed: boolean
  created_at: string
  updated_at: string
}

export interface ListWithOpenCount extends List {
  open_count: number
}
