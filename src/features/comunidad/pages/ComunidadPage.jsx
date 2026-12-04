import { useParams } from 'react-router-dom'
import styles from './ComunidadPage.module.css'
import ResumenEstrellas from '../components/ResumenEstrellas'
import CalificadorEstrellas from '../components/CalificadorEstrellas'
import { usePromedioReceta } from '../hooks/usePromedioReceta'
import { useCalificar } from '../hooks/useCalificar'
import { comunidadService } from '../services/comunidadService'

function ComunidadPage() {
  const { id } = useParams()
  const idReceta = Number(id) || 128

  const {
    resumen,
    cargando: cargandoResumen,
    error: errorResumen,
    aplicarCalificacionOptimista,
    recargar,
  } = usePromedioReceta(idReceta)

  const { calificar, enviando, error, mensaje } = useCalificar(async (calificacion) => {
  const sesionActiva = JSON.parse(
    localStorage.getItem('sazon_sesion_activa') ||
    localStorage.getItem('sazon.user') ||
    'null'
  )

  const idDetectado = Number(sesionActiva?.id ?? sesionActiva?.id_usuario)
  const idUsuario = Number.isInteger(idDetectado) && idDetectado > 0 ? idDetectado : 1

  aplicarCalificacionOptimista(calificacion)

  const resultado = await comunidadService.registrarCalificacion({
    puntuacion: calificacion,
    fecha_calificacion: Math.floor(Date.now() / 1000),
    id_usuario: idUsuario,
    id_receta: idReceta,
  })

  await recargar()
  return resultado
})

  return (
    <section className={styles.module}>
      <h1>Comunidad y Reseñas</h1>

      <p>
        Comparte experiencias, puntúa preparaciones y sigue recomendaciones de otros usuarios.
      </p>

      <article className={styles.placeholderCard}>
        <h2>Pasta Penne Doria con Rodajas Ranchera Zenú</h2>

        <ResumenEstrellas
          resumen={resumen}
          cargando={cargandoResumen}
          error={errorResumen}
        />

        <CalificadorEstrellas onCalificar={calificar} enviando={enviando} />

        {enviando && <p>Enviando calificación...</p>}
        {error && <p role="alert">{error}</p>}
        {mensaje && <p role="status">{mensaje}</p>}
      </article>
    </section>
  )
}

export default ComunidadPage