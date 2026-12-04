import BotonFavorito from '@/features/comunidad/components/BotonFavorito'
import { useFavorito } from '@/features/comunidad/hooks/useFavorito'
import styles from './FavoritoReceta.module.css'

function FavoritoReceta({ idReceta, compacto = false }) {
  const { esFavorito, alternar, pendiente, error } = useFavorito(idReceta)

  return (
    <div className={styles.contenedor}>
      <BotonFavorito esFavorito={esFavorito} onToggle={alternar} deshabilitado={pendiente} compacto={compacto} />
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default FavoritoReceta
