import BotonFavorito from '@/features/comunidad/components/BotonFavorito'
import { useFavorito } from '@/features/comunidad/hooks/useFavorito'
import styles from './FavoritoReceta.module.css'

/**
 * Conecta el botón visual (HU 6.3.1) con el hook useFavorito (HU 6.3.2)
 * y muestra el error de forma accesible.
 * @param {{ idReceta: string, compacto?: boolean }} props
 */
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
