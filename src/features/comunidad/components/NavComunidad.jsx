import { NavLink } from 'react-router-dom'
import { IconoCorazon, IconoPersonas } from '@/features/comunidad/components/Iconos'
import styles from './NavComunidad.module.css'

const RUTA_PERFIL = '/comunidad/perfil'

const SECCIONES = [
  { ruta: '/comunidad', etiqueta: 'Recetas', icono: IconoPersonas, exacta: true },
  { ruta: RUTA_PERFIL, etiqueta: 'Mi perfil', icono: IconoCorazon },
]

function NavComunidad({ totalFavoritos = 0 }) {
  return (
    <nav className={styles.nav} aria-label="Secciones de Comunidad">
      <ul className={styles.lista}>
        {SECCIONES.map(({ ruta, etiqueta, icono: Icono, exacta }) => (
          <li key={ruta}>
            <NavLink
              to={ruta}
              end={exacta}
              className={({ isActive }) => [styles.enlace, isActive && styles.activo].filter(Boolean).join(' ')}
            >
              <Icono tamano={16} />
              {etiqueta}
              {ruta === RUTA_PERFIL && totalFavoritos > 0 && (
                <span className={styles.contador} aria-label={`${totalFavoritos} favoritos`}>
                  {totalFavoritos}
                </span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default NavComunidad
