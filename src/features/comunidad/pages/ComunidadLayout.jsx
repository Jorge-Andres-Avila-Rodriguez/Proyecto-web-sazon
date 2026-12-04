import { Outlet } from 'react-router-dom'
import { useAuth } from '@/core/context/useAuth'
import NavComunidad from '@/features/comunidad/components/NavComunidad'
import { FavoritosProvider } from '@/features/comunidad/context/FavoritosProvider'
import { useFavoritos } from '@/features/comunidad/hooks/useFavoritos'
import styles from './ComunidadLayout.module.css'

function NavConContador() {
  const { total } = useFavoritos()
  return <NavComunidad totalFavoritos={total} />
}

function ComunidadLayout() {
  const { user } = useAuth()
  const idUsuario = String(user?.id ?? user?.name ?? 'invitado')

  return (
    <FavoritosProvider idUsuario={idUsuario}>
      <div className={styles.modulo}>
        <NavConContador />
        <Outlet />
      </div>
    </FavoritosProvider>
  )
}

export default ComunidadLayout
