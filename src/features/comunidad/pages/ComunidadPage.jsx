import { useState } from 'react'
import BotonFavorito from '@/features/comunidad/components/BotonFavorito'
import EncabezadoComunidad from '@/features/comunidad/components/EncabezadoComunidad'
import styles from './ComunidadPage.module.css'

function ComunidadPage() {
  // HU 6.3.1: estado local de prueba. En la HU 6.3.2 lo reemplaza el hook useFavorito,
  // que conecta el botón con comunidadService sin cambiar el componente.
  const [esFavorito, setEsFavorito] = useState(false)

  return (
    <section className={styles.module}>
      <EncabezadoComunidad
        titulo="Comunidad y Reseñas"
        descripcion="Comparte experiencias, puntúa preparaciones y sigue recomendaciones de otros usuarios."
        accion={<BotonFavorito esFavorito={esFavorito} onToggle={() => setEsFavorito((previo) => !previo)} />}
      />
      <article className={styles.placeholderCard}>Placeholder de interacción comunitaria (en construcción).</article>
    </section>
  )
}

export default ComunidadPage
