import { IconoCorazon } from '@/features/comunidad/components/Iconos'
import styles from './BotonFavorito.module.css'

function BotonFavorito({ esFavorito = false, onToggle, deshabilitado = false, compacto = false }) {
  const clases = [
    styles['comunidad-btn-favorito'],
    esFavorito && styles['comunidad-btn-favorito--activo'],
    compacto && styles.compacto,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type="button"
      className={clases}
      aria-pressed={esFavorito}
      aria-label={esFavorito ? 'Quitar de favoritos' : 'Guardar en favoritos'}
      onClick={onToggle}
      disabled={deshabilitado}
    >
      <IconoCorazon lleno={esFavorito} tamano={compacto ? 18 : 20} />
      {!compacto && <span>{esFavorito ? 'Guardada' : 'Guardar'}</span>}
    </button>
  )
}

export default BotonFavorito
