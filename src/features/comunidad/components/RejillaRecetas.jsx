import TarjetaReceta from '@/features/comunidad/components/TarjetaReceta'
import styles from './RejillaRecetas.module.css'

function RejillaRecetas({ recetas, etiqueta }) {
  return (
    <ul className={styles.rejilla} aria-label={etiqueta}>
      {recetas.map((receta) => (
        <li key={receta.id}>
          <TarjetaReceta receta={receta} />
        </li>
      ))}
    </ul>
  )
}

export default RejillaRecetas
