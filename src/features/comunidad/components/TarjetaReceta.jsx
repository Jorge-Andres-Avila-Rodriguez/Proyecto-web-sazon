import { Link } from 'react-router-dom'
import FavoritoReceta from '@/features/comunidad/components/FavoritoReceta'
import { IconoFlecha, IconoReloj } from '@/features/comunidad/components/Iconos'
import styles from './TarjetaReceta.module.css'

const TONOS_MARCA = {
  Doria: 'tono-naranja',
  Zenú: 'tono-rojo',
  Noel: 'tono-amarillo',
  Chocolisto: 'tono-cacao',
  'Sello Rojo': 'tono-tostado',
}

function TarjetaReceta({ receta }) {
  const tono = styles[TONOS_MARCA[receta.marca] ?? 'tono-verde']

  return (
    <article className={styles['comunidad-receta-card']} aria-label={receta.titulo}>
      <div className={`${styles.portada} ${tono}`}>
        <span className={styles.marca}>{receta.marca}</span>
        <span className={styles.categoria}>{receta.categoria}</span>
        <div className={styles.favorito}>
          <FavoritoReceta idReceta={receta.id} compacto />
        </div>
      </div>

      <div className={styles.cuerpo}>
        <h3 className={styles.titulo}>{receta.titulo}</h3>
        <p className={styles.descripcion}>{receta.descripcion}</p>
        <footer className={styles.pie}>
          <span className={styles.tiempo}>
            <IconoReloj tamano={14} />
            {receta.tiempo} · {receta.porciones} porciones
          </span>
          <Link to={`/comunidad/recetas/${receta.id}`} className={styles.enlace}>
            Ver receta
            <IconoFlecha tamano={14} />
          </Link>
        </footer>
      </div>
    </article>
  )
}

export default TarjetaReceta
