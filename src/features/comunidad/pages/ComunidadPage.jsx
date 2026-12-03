
import styles from './ComunidadPage.module.css'
import ResumenEstrellas from '../components/ResumenEstrellas'
import { usePromedioReceta } from '../hooks/usePromedioReceta'
import CalificadorEstrellas from '../components/CalificadorEstrellas'
import { useCalificar } from '../hooks/useCalificar'

function ComunidadPage() {
  const resumen = usePromedioReceta(128)
  const {
  calificar,
  enviando,
  error,
  mensaje,
} = useCalificar(async (calificacion) => {
  console.log('Calificación seleccionada:', calificacion)
})

  return (
    <section className={styles.module}>
      <h1>Comunidad y Reseñas</h1>

      <p>
        Comparte experiencias, puntúa preparaciones y sigue recomendaciones de otros usuarios.
      </p>

      <article className={styles.placeholderCard}>
        <h2>Pasta Penne Doria con Rodajas Ranchera Zenú</h2>
        <ResumenEstrellas resumen={resumen} />
        
        <CalificadorEstrellas
        onCalificar={(calificacion) => {
          console.log('Calificación seleccionada:', calificacion)
          }}
        />
      </article>
      
    </section>
  )
}

export default ComunidadPage