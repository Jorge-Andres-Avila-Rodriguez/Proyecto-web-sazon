
import styles from './ResumenEstrellas.module.css'

const ResumenEstrellas = ({ resumen }) => {
  const { promedio, total, distribucion } = resumen

  return (
    <section className={styles.resumen}>
      <div className={styles.promedio}>
        <strong>{promedio.toFixed(1)}</strong>
        <div className={styles.estrellas} aria-label={`${promedio} de 5 estrellas`}>
          {'★'.repeat(Math.round(promedio))}
          {'☆'.repeat(5 - Math.round(promedio))}
        </div>
        <span>{total} valoraciones</span>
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
