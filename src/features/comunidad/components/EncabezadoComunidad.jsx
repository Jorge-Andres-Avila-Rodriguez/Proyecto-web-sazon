import Modelos3D from '@/features/comunidad/components/hero/Modelos3D'
import { IconoPersonas } from '@/features/comunidad/components/Iconos'
import styles from './EncabezadoComunidad.module.css'

/**
 * Header verde compartido por todas las vistas de Comunidad (Célula 6),
 * con los modelos 3D flotando de fondo.
 * `accion` se ubica en la esquina superior derecha (ej. el botón Guardar de la HU 6.3.1).
 * @param {{ etiqueta?: string, icono?: JSX.Element, titulo: string, descripcion?: string, aside?: JSX.Element, accion?: JSX.Element, children?: JSX.Element }} props
 */
function EncabezadoComunidad({
  etiqueta = 'Sa·zón · Comunidad',
  icono = <IconoPersonas tamano={14} />,
  titulo,
  descripcion,
  aside,
  accion,
  children,
}) {
  return (
    <header className={styles['comunidad-hero']}>
      <span className={styles['brillo-superior']} aria-hidden="true" />
      <span className={styles['brillo-inferior']} aria-hidden="true" />
      <Modelos3D />
      {accion && <div className={styles.accion}>{accion}</div>}

      {children ?? (
        <div className={styles.contenido}>
          <div className={styles.textos}>
            <span className={styles.etiqueta}>
              {icono}
              {etiqueta}
            </span>
            <h1 className={styles.titulo}>{titulo}</h1>
            {descripcion && <p className={styles.descripcion}>{descripcion}</p>}
          </div>
          {aside}
        </div>
      )}
    </header>
  )
}

/** Panel translúcido de la derecha del header, con un número destacado. */
export function PanelDato({ valor, titulo, detalle }) {
  return (
    <div className={styles['panel-dato']}>
      <span className={styles['panel-valor']}>{valor}</span>
      <span>
        <span className={styles['panel-titulo']}>{titulo}</span>
        {detalle && <span className={styles['panel-detalle']}>{detalle}</span>}
      </span>
    </div>
  )
}

export default EncabezadoComunidad
