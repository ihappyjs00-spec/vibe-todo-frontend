import { API_BASE_URL as API_BASE } from '../config.js'

async function parseJsonResponse(res) {
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

export async function fetchTodos() {
  const res = await fetch(API_BASE)
  const data = await parseJsonResponse(res)
  if (!res.ok) {
    const msg =
      typeof data === 'object' && data?.error ? data.error : res.statusText
    throw new Error(msg || '목록을 불러오지 못했습니다.')
  }
  return data
}

export async function createTodo(body) {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await parseJsonResponse(res)
  if (!res.ok) {
    const msg =
      typeof data === 'object' && data?.error ? data.error : res.statusText
    throw new Error(msg || '할 일을 추가하지 못했습니다.')
  }
  return data
}

export async function updateTodo(id, patch) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  })
  const data = await parseJsonResponse(res)
  if (!res.ok) {
    const msg =
      typeof data === 'object' && data?.error ? data.error : res.statusText
    throw new Error(msg || '할 일을 수정하지 못했습니다.')
  }
  return data
}

export async function deleteTodo(id) {
  const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' })
  if (res.status === 204) return
  const data = await parseJsonResponse(res)
  if (!res.ok) {
    const msg =
      typeof data === 'object' && data?.error ? data.error : res.statusText
    throw new Error(msg || '할 일을 삭제하지 못했습니다.')
  }
}
