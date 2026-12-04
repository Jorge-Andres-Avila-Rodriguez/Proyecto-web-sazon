import EncabezadoComunidad from '@/features/comunidad/components/EncabezadoComunidad'
import FavoritoReceta from '@/features/comunidad/components/FavoritoReceta'
import styles from './ComunidadPage.module.css'

// Receta de muestra mientras llega la vista /recetas/:id (HU 6.3.3).
const ID_RECETA_DEMO = '1'

function ComunidadPage() {
  return (
    <section className={styles.module}>
      <EncabezadoComunidad
        titulo="Comunidad y Reseñas"
        descripcion="Comparte experiencias, puntúa preparaciones y sigue recomendaciones de otros usuarios."
        accion={<FavoritoReceta idReceta={ID_RECETA_DEMO} />}
      />
      <article className={styles.placeholderCard}>Placeholder de interacción comunitaria (en construcción).</article>
    </section>
  )
}

export default ComunidadPage
