/**
 * Configuración central de la API de usuarios.
 * La URL base se toma de VITE_API_URL (ver .env.example).
 */
const configuredUsersApiUrl = import.meta.env.VITE_USERS_API_URL?.replace(/\/+$/, '')
const legacyUsersApiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')

export const API_BASE_URL =
  configuredUsersApiUrl ||
  (legacyUsersApiUrl?.endsWith('/usuarios')
    ? legacyUsersApiUrl
    : 'http://localhost:8080/api/v1/usuarios')

const FALLBACK_MESSAGES = {
  400: 'La solicitud no es válida.',
  401: 'No tienes autorización para esta acción.',
  403: 'No tienes permisos para esta acción.',
  404: 'No se encontró el recurso solicitado.',
  409: 'El registro entra en conflicto con uno existente.',
  500: 'El servidor tuvo un problema. Inténtalo de nuevo en unos minutos.',
}

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function parseErrorMessage(response) {
  try {
    const text = await response.text()
    if (text) {
      try {
        const body = JSON.parse(text)
        const message = body.message || body.detail || body.error
        if (message && typeof message === 'string' && message.trim()) return message
      } catch {
        if (text.length < 200) return text
      }
    }
  } catch {
    // Se usa el mensaje predeterminado si no se pudo leer el cuerpo.
  }
  return FALLBACK_MESSAGES[response.status] || `Error inesperado (código ${response.status}).`
}

export async function request(path = '', options = {}) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new ApiError(
      'No pudimos conectar con el servidor. Verifica que el backend esté en ejecución.',
      0,
    )
  }

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status)
  }

  if (response.status === 204) return null
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}
