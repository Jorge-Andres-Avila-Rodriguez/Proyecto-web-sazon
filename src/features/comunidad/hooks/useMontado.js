import { useEffect, useRef } from 'react'

/**
 * Ref que indica si el componente sigue montado. Evita actualizar estado
 * después de una petición asíncrona cuando el usuario ya cambió de vista.
 */
export function useMontado() {
  const montado = useRef(false)

  useEffect(() => {
    montado.current = true
    return () => {
      montado.current = false
    }
  }, [])

  return montado
}
