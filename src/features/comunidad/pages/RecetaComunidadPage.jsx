import { Link, useParams } from 'react-router-dom'
import EncabezadoComunidad from '@/features/comunidad/components/EncabezadoComunidad'
import EstadoVista from '@/features/comunidad/components/EstadoVista'
import FavoritoReceta from '@/features/comunidad/components/FavoritoReceta'
import { buscarRecetaDemo } from '@/features/comunidad/data/recetasDemo'
import styles from './RecetaComunidadPage.module.css'

function RecetaComunidadPage() {
  const { idReceta } = useParams()
  const receta = buscarRecetaDemo(idReceta)

  if (!receta) {
    return (
      <EstadoVista
        tipo="vacio"
        titulo="No encontramos esta receta"
        mensaje="Puede que el enlace esté incompleto o que la receta ya no exista."
        accion={<Link to="/comunidad">Volver a las recetas</Link>}
      />
    )
  }

  return (
    <section className={styles.pagina}>
      <EncabezadoComunidad
        etiqueta={`${receta.marca} · ${receta.categoria}`}
        titulo={receta.titulo}
        descripcion={`${receta.descripcion} ${receta.tiempo} · ${receta.porciones} porciones.`}
        accion={<FavoritoReceta idReceta={receta.id} />}
      />
      <Link to="/comunidad" className={styles.volver}>
        ← Volver a las recetas
      </Link>
    </section>
  )
}

export default RecetaComunidadPage
