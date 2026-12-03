import { useState } from 'react'
import styles from './CalificadorEstrellas.module.css'

function CalificadorEstrellas({ onCalificar, enviando = false }) {
  const [seleccion, setSeleccion] = useState(0)
  const [hover, setHover] = useState(0)

  const valorActivo = hover || seleccion

  const enviarCalificacion = async () => {
    if (seleccion === 0 || enviando) return

    const registrada = await onCalificar(seleccion)
    if (registrada) {
      setSeleccion(0)
      setHover(0)
    }
  }

  return (
    <section className={styles.calificador} aria-label="Calificar receta">
      <h3>¿Cómo calificas esta receta?</h3>

      <div
        className={styles.estrellas}
        role="group"
        aria-label="Seleccionar calificación de 1 a 5 estrellas"
      >
        {[1, 2, 3, 4, 5].map((estrella) => (
          <button
            key={estrella}
            type="button"
            className={`comunidad-estrella-btn ${
              valorActivo >= estrella ? styles.seleccionada : ''
            }`}
            onMouseEnter={() => setHover(estrella)}
            onMouseLeave={() => setHover(0)}
            onClick={() => setSeleccion(estrella)}
            aria-label={`${estrella} ${estrella === 1 ? 'estrella' : 'estrellas'}`}
            aria-pressed={seleccion >= estrella}
            disabled={enviando}
          >
            ★
          </button>
        ))}
      </div>

      <div className={styles.acciones}>
        <button
          type="button"
          onClick={() => {
            setSeleccion(0)
            setHover(0)
          }}
          disabled={seleccion === 0 || enviando}
        >
          Limpiar
        </button>

        <button
          type="button"
          onClick={enviarCalificacion}
          disabled={seleccion === 0 || enviando}
        >
          {enviando ? 'Enviando...' : 'Enviar calificación'}
        </button>
      </div>
    </section>
  )
}

export default CalificadorEstrellas