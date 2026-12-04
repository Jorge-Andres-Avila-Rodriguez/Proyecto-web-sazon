import { request } from './apiConfig'

export async function getAllUsers() {
  const data = await request('')
  return Array.isArray(data) ? data : []
}

export function getUserById(id) {
  return request(`/${encodeURIComponent(id)}`)
}

export function createUser(userData) {
  return request('', { method: 'POST', body: JSON.stringify(userData) })
}

export function updateUser(id, userData) {
  return request(`/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(userData),
  })
}

export function deleteUser(id) {
  return request(`/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
