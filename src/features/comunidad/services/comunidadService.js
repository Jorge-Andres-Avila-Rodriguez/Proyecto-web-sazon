import axiosClient from '@/core/api/axiosClient'
import { VALORACIONES_COMUNIDAD } from './comunidad'
import { formatearResumen } from '../utils/formatearResumen'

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

  async obtenerPromedioReceta(idReceta) {
    const idNum = Number(idReceta)

    try {
      const response = await axiosClient.get('/calificaciones', {
        params: { id_receta: idNum },
      })

      const registros = Array.isArray(response.data) ? response.data : []
      const filtrados = registros.filter(
        (item) => Number(item.id_receta ?? item.idReceta) === idNum,
      )

      if (filtrados.length > 0) {
        return formatearResumen(filtrados)
      }
    } catch (error) {
      console.error('Error consultando calificaciones', error)
      throw error
    }

    const valoracionesSemilla = VALORACIONES_COMUNIDAD.filter(
      (v) => v.idReceta === idNum,
    )
    return formatearResumen(valoracionesSemilla)
  },

  async registrarCalificacion(datos) {
    try {
      const response = await axiosClient.post('/calificaciones', datos)
      return response.data
    } catch (error) {
      console.error('Error registrando calificación', error)
      throw error
    }
  },

  async enviarCalificacion({ idReceta, idUsuario, puntuacion }) {
    return this.registrarCalificacion({
      puntuacion,
      fecha_calificacion: Math.floor(Date.now() / 1000),
      id_usuario: idUsuario,
      id_receta: Number(idReceta),
    })
  },
}
