import { useContext } from 'react'
import { FavoritosContext } from '@/features/comunidad/context/favoritosContextStore'

export function useFavoritos() {
  const contexto = useContext(FavoritosContext)
  if (!contexto) {
    throw new Error('useFavoritos debe usarse dentro de FavoritosProvider')
  }
  return contexto
}
