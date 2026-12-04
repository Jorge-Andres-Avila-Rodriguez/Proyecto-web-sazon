import EncabezadoComunidad from '@/features/comunidad/components/EncabezadoComunidad'
import RejillaRecetas from '@/features/comunidad/components/RejillaRecetas'
import SeccionTitulo from '@/features/comunidad/components/SeccionTitulo'
import { RECETAS_DEMO } from '@/features/comunidad/data/recetasDemo'
import styles from './ComunidadPage.module.css'

function ComunidadPage() {
  return (
    <section className={styles.module}>
      <EncabezadoComunidad
        titulo="Comunidad y Reseñas"
        descripcion="Comparte experiencias, puntúa preparaciones y sigue recomendaciones de otros usuarios."
      />

      <section className={styles.seccion} aria-labelledby="recetas-titulo">
        <SeccionTitulo
          id="recetas-titulo"
          sobretitulo="Lo que se cocina hoy"
          titulo="Recetas de la comunidad"
          complemento={`${RECETAS_DEMO.length} recetas`}
        />
        <RejillaRecetas recetas={RECETAS_DEMO} etiqueta="Recetas de la comunidad" />
      </section>
    </section>
  )
}

export default ComunidadPage
