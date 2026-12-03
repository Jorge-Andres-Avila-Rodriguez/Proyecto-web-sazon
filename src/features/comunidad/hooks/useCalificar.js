import { useState, useRef, useEffect } from 'react'

export const useCalificar = (onCalificacionRegistrada) => {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const montadoRef = useRef(true)

  useEffect(() => {
    montadoRef.current = true
    return () => {
      montadoRef.current = false
    }
  }, [])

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

      if (montadoRef.current) {
        setMensaje('Calificación procesada correctamente.')
      }
      return true
    } catch (err) {
      if (montadoRef.current) {
        setError(err.message || 'No fue posible registrar la calificación.')
      }
      return false
    } finally {
      if (montadoRef.current) {
        setEnviando(false)
      }
    }
  }

  return {
    calificar,
    enviando,
    error,
    mensaje,
  }
}