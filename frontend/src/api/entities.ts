import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE,
})

export interface Entity {
  id: string
  name: string
  type: string
  description?: string
}

export interface GraphData {
  nodes: Entity[]
  relationships: Array<{
    source: string
    target: string
    type: string
  }>
}

export async function searchEntities(query: string, type?: string): Promise<Entity[]> {
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  if (type) params.set('type', type)
  const { data } = await api.get(`/entities?${params}`)
  return data
}

export async function getEntity(id: string): Promise<Entity> {
  const { data } = await api.get(`/entities/${id}`)
  return data
}

export async function getEntityGraph(id: string, depth: number = 2): Promise<GraphData> {
  const { data } = await api.get(`/entities/${id}/graph?depth=${depth}`)
  return data
}

export async function getStats() {
  const { data } = await api.get('/stats')
  return data
}

export async function createEntity(entity: Partial<Entity>) {
  const { data } = await api.post('/entities', entity)
  return data
}

export async function deleteEntity(id: string) {
  const { data } = await api.delete(`/entities/${id}`)
  return data
}
