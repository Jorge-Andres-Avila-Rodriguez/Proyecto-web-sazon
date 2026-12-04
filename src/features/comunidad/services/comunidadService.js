import axiosClient, { TOKEN_KEY, USER_KEY } from '@/core/api/axiosClient'

const RECURSO_FAVORITOS = '/favoritos'

const ID_USUARIO_DEMO = '1'

const LATENCIA_LOCAL_MS = import.meta.env.MODE === 'test' ? 0 : 350

const favoritosLocales = new Map()

const usaModoLocal = () => !import.meta.env.VITE_API_URL

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms))

function obtenerIdUsuarioActual() {
  try {
    const usuario = JSON.parse(localStorage.getItem(USER_KEY) ?? 'null')
    return usuario?.id ? String(usuario.id) : ID_USUARIO_DEMO
  } catch {
    return ID_USUARIO_DEMO
  }
}

function verificarConexionYSesion() {
  if (!navigator.onLine) throw new Error('Sin conexión a internet')
  if (!localStorage.getItem(TOKEN_KEY)) throw new Error('La sesión expiró')
}

const favoritosDe = (idUsuario) => {
  if (!favoritosLocales.has(idUsuario)) favoritosLocales.set(idUsuario, new Set())
  return favoritosLocales.get(idUsuario)
}

const zonaFavoritos = {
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

export function reiniciarFavoritosLocales() {
  favoritosLocales.clear()
}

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
