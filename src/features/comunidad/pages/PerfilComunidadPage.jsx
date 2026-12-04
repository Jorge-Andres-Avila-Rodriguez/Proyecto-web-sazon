import { Link } from 'react-router-dom'
import { useAuth } from '@/core/context/useAuth'
import EncabezadoComunidad, { PanelDato } from '@/features/comunidad/components/EncabezadoComunidad'
import EstadoVista from '@/features/comunidad/components/EstadoVista'
import { IconoCorazon } from '@/features/comunidad/components/Iconos'
import RejillaRecetas from '@/features/comunidad/components/RejillaRecetas'
import SeccionTitulo from '@/features/comunidad/components/SeccionTitulo'
import { RECETAS_DEMO } from '@/features/comunidad/data/recetasDemo'
import { useFavoritos } from '@/features/comunidad/hooks/useFavoritos'
import styles from './PerfilComunidadPage.module.css'

function PerfilComunidadPage() {
  const { user } = useAuth()
  const { esFavorito, total, cargando, error } = useFavoritos()

  const favoritas = RECETAS_DEMO.filter((receta) => esFavorito(receta.id))
  const paraDescubrir = RECETAS_DEMO.filter((receta) => !esFavorito(receta.id))

  return (
    <section className={styles.pagina}>
      <EncabezadoComunidad
        etiqueta="Mi perfil · Comunidad"
        icono={<IconoCorazon lleno tamano={14} />}
        titulo={user?.name ? `Favoritos de ${user.name}` : 'Mis favoritos'}
        descripcion="Las recetas que guardas con el corazón aparecen aquí, en cualquier vista de Comunidad."
        aside={
          <PanelDato valor={total} titulo={total === 1 ? 'receta guardada' : 'recetas guardadas'} detalle="en tu perfil" />
        }
      />

      <section className={styles.seccion} aria-labelledby="favoritas-titulo">
        <SeccionTitulo
          id="favoritas-titulo"
          sobretitulo="Tu colección personal"
          titulo="Mis favoritos"
          complemento={`${favoritas.length} de ${RECETAS_DEMO.length} recetas`}
        />
        {cargando && <EstadoVista tipo="cargando" mensaje="Cargando tus favoritos…" />}
        {error && <EstadoVista tipo="error" mensaje={error} />}
        {!cargando && !error && favoritas.length === 0 && (
          <EstadoVista
            tipo="vacio"
            titulo="Tu colección empieza aquí"
            mensaje="Guarda una receta con el corazón para encontrarla fácilmente después."
            accion={<Link to="/comunidad">Explorar recetas</Link>}
          />
        )}
        {!cargando && !error && favoritas.length > 0 && <RejillaRecetas recetas={favoritas} etiqueta="Mis favoritos" />}
      </section>

      {!cargando && paraDescubrir.length > 0 && (
        <section className={styles.seccion} aria-labelledby="descubrir-titulo">
          <SeccionTitulo id="descubrir-titulo" sobretitulo="Nuevas ideas para tu mesa" titulo="Descubre otras recetas" />
          <RejillaRecetas recetas={paraDescubrir} etiqueta="Descubre otras recetas" />
        </section>
      )}
    </section>
  )
}

export default PerfilComunidadPage
