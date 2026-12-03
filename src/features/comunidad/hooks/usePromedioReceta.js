
import { useEffect, useState } from 'react'
import { VALORACIONES_COMUNIDAD } from '../services/comunidad'
import { formatearResumen } from '../utils/formatearResumen'

export const usePromedioReceta = (idReceta) => {
  const [resumen, setResumen] = useState({
    promedio: 0,
    total: 0,
    distribucion: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  })

  useEffect(() => {
    const valoraciones = VALORACIONES_COMUNIDAD.filter(
      (valoracion) => valoracion.idReceta === Number(idReceta),
    )

    setResumen(formatearResumen(valoraciones))
  }, [idReceta])

  return resumen
}