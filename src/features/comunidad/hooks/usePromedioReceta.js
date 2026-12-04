import { useState, useEffect, useCallback } from 'react'
import { comunidadService } from '../services/comunidadService'
import { formatearResumen } from '../utils/formatearResumen'

export const usePromedioReceta = (idReceta) => {
  const [resumen, setResumen] = useState(() => formatearResumen([]))
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const cargarPromedio = useCallback(async () => {
    setCargando(true)
    setError('')

    try {
      const respuesta = await comunidadService.obtenerPromedioReceta(idReceta)
      return Array.isArray(respuesta) ? formatearResumen(respuesta) : respuesta
    } catch (err) {
      throw new Error(
        err?.message || 'No se pudo cargar el promedio de valoraciones.',
        { cause: err },
      )
    }
  }, [idReceta])

  useEffect(() => {
    let activo = true

    const ejecutar = async () => {
      try {
        const datos = await cargarPromedio()
        if (!activo) return
        setResumen(datos)
      } catch (err) {
        if (!activo) return
        setError(err.message)
      } finally {
        if (activo) setCargando(false)
      }
    }

    ejecutar()

    return () => {
      activo = false
    }
  }, [cargarPromedio])

  const aplicarCalificacionOptimista = useCallback((nuevaPuntuacion) => {
    setResumen((prev) => {
      const nuevaDist = {
        ...prev.distribucion,
        [nuevaPuntuacion]: (prev.distribucion[nuevaPuntuacion] || 0) + 1,
      }
      const total = prev.total + 1
      const suma = Object.entries(nuevaDist).reduce(
        (acc, [estrellas, cantidad]) => acc + Number(estrellas) * cantidad,
        0,
      )
      const promedio = total > 0 ? Number((suma / total).toFixed(1)) : 0
      const etiqueta = total === 1 ? 'valoración' : 'valoraciones'

      return {
        promedio,
        total,
        distribucion: nuevaDist,
        texto: `${promedio.toFixed(1)} · ${total} ${etiqueta}`,
      }
    })
  }, [])

  const recargar = useCallback(async () => {
    try {
      const datos = await cargarPromedio()
      setResumen(datos)
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }, [cargarPromedio])

  return {
    ...resumen,
    resumen,
    cargando,
    error,
    aplicarCalificacionOptimista,
    recargar,
  }
}