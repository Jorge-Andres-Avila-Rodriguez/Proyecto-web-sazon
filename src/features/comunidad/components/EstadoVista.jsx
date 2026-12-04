import styles from './EstadoVista.module.css'

function EstadoVista({ tipo, titulo, mensaje, accion }) {
  if (tipo === 'cargando') {
    return (
      <p className={styles.cargando} role="status">
        <span className={styles.spinner} aria-hidden="true" />
        {mensaje}
      </p>
    )
  }

  if (tipo === 'error') {
    return (
      <p className={styles.error} role="alert">
        {mensaje}
      </p>
    )
  }

  return (
    <div className={styles.vacio}>
      {titulo && <h3 className={styles.vacioTitulo}>{titulo}</h3>}
      <p className={styles.vacioMensaje}>{mensaje}</p>
      {accion}
    </div>
  )
}

export default EstadoVista
