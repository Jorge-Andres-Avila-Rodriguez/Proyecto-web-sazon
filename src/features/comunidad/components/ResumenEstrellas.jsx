import styles from './ResumenEstrellas.module.css'

const ResumenEstrellas = ({ resumen, cargando = false, error = null }) => {
  if (cargando) {
    return (
      <section
        className={`comunidad-estrellas-resumen ${styles.resumen}`}
        aria-live="polite"
      >
        <p>Cargando valoraciones...</p>
      </section>
    )
  }

  if (error) {
    return (
      <section
        className={`comunidad-estrellas-resumen ${styles.resumen}`}
        role="alert"
      >
        <p>{error}</p>
      </section>
    )
  }

  const {
    promedio = 0,
    total = 0,
    distribucion = {},
    texto,
  } = resumen || {}

  const textoResumen =
    texto || `${promedio.toFixed(1)} · ${total} ${total === 1 ? 'valoración' : 'valoraciones'}`

  return (
    <section
      className={`comunidad-estrellas-resumen ${styles.resumen}`}
      aria-label={`Promedio ${promedio.toFixed(1)} de 5 estrellas`}
    >
      <div className={styles.promedio}>
        <strong>{promedio.toFixed(1)}</strong>
        <div className={styles.estrellas} aria-hidden="true">
          {'★'.repeat(Math.round(promedio))}
          {'☆'.repeat(5 - Math.round(promedio))}
        </div>
        <meter min="0" max="5" value={promedio} aria-label={`${promedio} de 5`}>
          {promedio} de 5
        </meter>
        <span>{textoResumen}</span>
      </div>

      <div className={styles.distribucion}>
        {[5, 4, 3, 2, 1].map((estrella) => {
          const cantidad = distribucion[estrella] || 0
          const porcentaje = total > 0 ? (cantidad / total) * 100 : 0

          return (
            <div className={styles.fila} key={estrella}>
              <span>{estrella} ★</span>
              <div className={styles.barra}>
                <div style={{ width: `${porcentaje}%` }} />
              </div>
              <span>{cantidad}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default ResumenEstrellas