
import { useState } from 'react'

export const useCalificar = (onCalificacionRegistrada) => {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const calificar = async (calificacion) => {
    if (!Number.isInteger(calificacion) || calificacion < 1 || calificacion > 5) {
      setError('Selecciona una calificación entre 1 y 5.')
      return false
    }

    setEnviando(true)
    setError('')
    setMensaje('')

    try {
      if (typeof onCalificacionRegistrada !== 'function') {
        throw new Error('No se ha configurado el registro de calificaciones.')
      }

      await onCalificacionRegistrada(calificacion)

      setMensaje('Calificación procesada correctamente.')
      return true
    } catch (error) {
      setError(error.message || 'No fue posible registrar la calificación.')
      return false
    } finally {
      setEnviando(false)
    }
  }

  return {
    calificar,
    enviando,
    error,
    mensaje,
  }
}
