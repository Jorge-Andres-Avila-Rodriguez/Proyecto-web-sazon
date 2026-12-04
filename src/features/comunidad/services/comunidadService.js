import axiosClient, { TOKEN_KEY, USER_KEY } from '@/core/api/axiosClient'

// ===== INICIO ZONA G6-FAV (Johann) =====

// Recurso MockAPI de favoritos: cada registro es { id, idUsuario, idReceta }.
const RECURSO_FAVORITOS = '/favoritos'

// La sesión demo no trae id de usuario: se asocia al usuario semilla 1.
const ID_USUARIO_DEMO = '1'

// Espera simulada en modo local para que la UI muestre su estado "pendiente" (0 en pruebas).
const LATENCIA_LOCAL_MS = import.meta.env.MODE === 'test' ? 0 : 350

// Mientras no exista VITE_API_URL los favoritos viven en memoria: idUsuario -> Set de idReceta.
const favoritosLocales = new Map()

const usaModoLocal = () => !import.meta.env.VITE_API_URL

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms))

/** ID del usuario autenticado, leído de la sesión que guarda AuthContext. */
function obtenerIdUsuarioActual() {
  try {
    const usuario = JSON.parse(localStorage.getItem(USER_KEY) ?? 'null')
    return usuario?.id ? String(usuario.id) : ID_USUARIO_DEMO
  } catch {
    return ID_USUARIO_DEMO
  }
}

/**
 * En modo local se replican los dos fallos que pide la HU 6.3.2:
 * sin conexión o sin sesión. Con backend real los produce axios.
 */
function verificarConexionYSesion() {
  if (!navigator.onLine) throw new Error('Sin conexión a internet')
  if (!localStorage.getItem(TOKEN_KEY)) throw new Error('La sesión expiró')
}

const favoritosDe = (idUsuario) => {
  if (!favoritosLocales.has(idUsuario)) favoritosLocales.set(idUsuario, new Set())
  return favoritosLocales.get(idUsuario)
}

const zonaFavoritos = {
  /** HU 6.3.3: IDs de todas las recetas guardadas por el usuario de la sesión. */
  async listarFavoritos() {
    const idUsuario = obtenerIdUsuarioActual()

    if (usaModoLocal()) {
      await esperar(LATENCIA_LOCAL_MS)
      return [...favoritosDe(idUsuario)]
    }

    try {
      const { data } = await axiosClient.get(RECURSO_FAVORITOS, { params: { idUsuario } })
      return data.map((registro) => String(registro.idReceta))
    } catch (error) {
      console.error('Error consultando favoritos', error)
      throw error
    }
  },

  /** Indica si la receta está guardada por el usuario de la sesión. */
  async esFavorito(idReceta) {
    const idUsuario = obtenerIdUsuarioActual()

    if (usaModoLocal()) {
      return favoritosDe(idUsuario).has(String(idReceta))
    }

    try {
      const { data } = await axiosClient.get(RECURSO_FAVORITOS, {
        params: { idUsuario, idReceta: String(idReceta) },
      })
      return data.length > 0
    } catch (error) {
      console.error('Error consultando favorito', error)
      throw error
    }
  },

  /**
   * Guarda la receta si no estaba en favoritos o la quita si ya estaba.
   * @returns {Promise<{ idReceta: string, esFavorito: boolean }>} estado final confirmado
   */
  async alternarFavorito(idReceta) {
    const idUsuario = obtenerIdUsuarioActual()
    const id = String(idReceta)

    if (usaModoLocal()) {
      await esperar(LATENCIA_LOCAL_MS)
      verificarConexionYSesion()
      const guardadas = favoritosDe(idUsuario)
      if (guardadas.has(id)) guardadas.delete(id)
      else guardadas.add(id)
      return { idReceta: id, esFavorito: guardadas.has(id) }
    }

    try {
      const { data: existentes } = await axiosClient.get(RECURSO_FAVORITOS, {
        params: { idUsuario, idReceta: id },
      })

      if (existentes.length > 0) {
        await axiosClient.delete(`${RECURSO_FAVORITOS}/${existentes[0].id}`)
        return { idReceta: id, esFavorito: false }
      }

      await axiosClient.post(RECURSO_FAVORITOS, { idUsuario, idReceta: id })
      return { idReceta: id, esFavorito: true }
    } catch (error) {
      console.error('Error alternando favorito', error)
      throw error
    }
  },
}

/** Solo para pruebas: deja vacíos los favoritos en memoria. */
export function reiniciarFavoritosLocales() {
  favoritosLocales.clear()
}

// ===== FIN ZONA G6-FAV =====

export const comunidadService = {
  async getPublicaciones(params = {}) {
    try {
      const response = await axiosClient.get('/comunidad', { params })
      return response.data
    } catch (error) {
      console.error('Error consultando comunidad', error)
      throw error
    }
  },

  ...zonaFavoritos,
}
