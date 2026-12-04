import EncabezadoComunidad from '@/features/comunidad/components/EncabezadoComunidad'
import styles from './ComunidadPage.module.css'

function ComunidadPage() {
  return (
    <section className={styles.module}>
      <EncabezadoComunidad
        titulo="Comunidad y Reseñas"
        descripcion="Comparte experiencias, puntúa preparaciones y sigue recomendaciones de otros usuarios."
      />
      <article className={styles.placeholderCard}>Placeholder de interacción comunitaria (en construcción).</article>
    </section>
  )
}

export default ComunidadPage
