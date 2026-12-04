import { useCallback, useEffect, useState } from 'react'
import { comunidadService } from '@/features/comunidad/services/comunidadService'
import { useMontado } from '@/features/comunidad/hooks/useMontado'

const MENSAJE_ERROR = 'No pudimos guardar el cambio. Revisa tu conexión o vuelve a iniciar sesión.'

/**
 * HU 6.3.2: guarda o quita una receta de los favoritos del usuario autenticado.
 * El corazón cambia al instante (optimista) y vuelve atrás si el servicio falla.
 * @param {string} idReceta
 * @returns {{ esFavorito: boolean, alternar: () => Promise<void>, pendiente: boolean, error: string | null }}
 */
export function useFavorito(idReceta) {
  const montado = useMontado()
  const [esFavorito, setEsFavorito] = useState(false)
  const [pendiente, setPendiente] = useState(false)
  const [error, setError] = useState(null)

  // Estado inicial desde el servicio, para que el botón refleje lo ya guardado.
  useEffect(() => {
    let vigente = true
    comunidadService
      .esFavorito(idReceta)
      .then((guardada) => {
        if (vigente) setEsFavorito(guardada)
      })
      .catch(() => {
        // Si no se puede consultar, el botón arranca como "no guardada".
      })
    return () => {
      vigente = false
    }
  }, [idReceta])

  const alternar = useCallback(async () => {
    if (pendiente) return

    const anterior = esFavorito
    setEsFavorito(!anterior) // Optimista: cambia antes de la respuesta.
    setPendiente(true)
    setError(null)

    try {
      const { esFavorito: confirmado } = await comunidadService.alternarFavorito(idReceta)
      if (montado.current) setEsFavorito(confirmado)
    } catch {
      // Fallo de conexión o de sesión: se revierte y se avisa.
      if (montado.current) {
        setEsFavorito(anterior)
        setError(MENSAJE_ERROR)
      }
    } finally {
      if (montado.current) setPendiente(false)
    }
  }, [esFavorito, idReceta, montado, pendiente])

  return { esFavorito, alternar, pendiente, error }
}
