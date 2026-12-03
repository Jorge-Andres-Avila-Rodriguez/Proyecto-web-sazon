
import { useState } from 'react'
import styles from './CalificadorEstrellas.module.css'

function CalificadorEstrellas({ onCalificar, enviando = false }) {
  const [seleccion, setSeleccion] = useState(0)

  const enviarCalificacion = async () => {
  if (seleccion === 0 || enviando) return

  const registrada = await onCalificar(seleccion)

  if (registrada) {
    setSeleccion(0)
  }
}

  return (
    <section className={styles.calificador}>
      <h3>¿Cómo calificas esta receta?</h3>

      <div className={styles.estrellas}>
        {[1, 2, 3, 4, 5].map((estrella) => (
          <button
            key={estrella}
            type="button"
            className={seleccion >= estrella ? styles.seleccionada : ''}
            onClick={() => setSeleccion(estrella)}
            aria-label={`${estrella} estrellas`}
            aria-pressed={seleccion === estrella}
            disabled={enviando}
          >
            ★
          </button>
        ))}
      </div>

      <div className={styles.acciones}>
        <button
          type="button"
          onClick={() => setSeleccion(0)}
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
