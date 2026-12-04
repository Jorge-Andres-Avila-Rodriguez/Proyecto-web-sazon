import { useCallback, useEffect, useMemo, useState } from 'react'
import { FavoritosContext } from '@/features/comunidad/context/favoritosContextStore'
import { comunidadService } from '@/features/comunidad/services/comunidadService'

export function FavoritosProvider({ idUsuario, children }) {
  const [ids, setIds] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let vigente = true

    comunidadService
      .listarFavoritos()
      .then((lista) => {
        if (vigente) setIds(lista)
      })
      .catch(() => {
        if (vigente) setError('No pudimos cargar tus favoritos.')
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })

    return () => {
      vigente = false
    }
  }, [idUsuario])

  const esFavorito = useCallback((idReceta) => ids.includes(String(idReceta)), [ids])

  const marcar = useCallback((idReceta, valor) => {
    const id = String(idReceta)
    setIds((previos) => (valor ? [...new Set([...previos, id])] : previos.filter((item) => item !== id)))
  }, [])

  const valor = useMemo(
    () => ({ ids, total: ids.length, cargando, error, esFavorito, marcar }),
    [ids, cargando, error, esFavorito, marcar],
  )

  return <FavoritosContext.Provider value={valor}>{children}</FavoritosContext.Provider>
}
