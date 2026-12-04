import { useCallback, useEffect, useState } from 'react'
import { getAllUsers } from './userService'

export function useUsuariosComunidad() {
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let activo = true

    getAllUsers()
      .then((registros) => {
        if (!activo) return
        setUsuarios(
          registros.filter(
            (usuario) =>
              usuario &&
              (typeof usuario.id === 'string' || typeof usuario.id === 'number') &&
              String(usuario.id).trim() &&
              typeof usuario.nombre === 'string',
          ),
        )
      })
      .catch((err) => {
        if (activo) {
          setError(err.message || 'No se pudieron cargar los usuarios.')
        }
      })
      .finally(() => {
        if (activo) setCargando(false)
      })

    return () => {
      activo = false
    }
  }, [intento])

  const reintentar = useCallback(() => {
    setCargando(true)
    setError('')
    setIntento((actual) => actual + 1)
  }, [])

  return { usuarios, cargando, error, reintentar }
}
