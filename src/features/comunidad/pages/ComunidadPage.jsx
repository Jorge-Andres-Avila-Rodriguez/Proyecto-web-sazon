import { useState } from 'react'
import { useParams } from 'react-router-dom'
import fotoReceta from '@/assets/images/fondo.jpg'
import styles from './ComunidadPage.module.css'
import ResumenEstrellas from '../components/ResumenEstrellas'
import CalificadorEstrellas from '../components/CalificadorEstrellas'
import ResenasComunidad from '../components/ResenasComunidad'
import SemillaComunidad from '../components/SemillaComunidad'
import { usePromedioReceta } from '../hooks/usePromedioReceta'
import { useCalificar } from '../hooks/useCalificar'
import { comunidadService } from '../services/comunidadService'
import {
  RECETAS_COMUNIDAD,
  RESENAS_COMUNIDAD,
  USUARIOS_COMUNIDAD,
  VALORACIONES_COMUNIDAD,
} from '../services/comunidad'
import SelectorUsuario from '../users/SelectorUsuario'
import { useUsuariosComunidad } from '../users/useUsuariosComunidad'

function ComunidadPage() {
  const { id } = useParams()
  const idReceta = Number(id) || RECETAS_COMUNIDAD[0].id
  const receta =
    RECETAS_COMUNIDAD.find((item) => item.id === idReceta) || RECETAS_COMUNIDAD[0]
  const [idUsuarioSeleccionado, setIdUsuarioSeleccionado] = useState('')
  const [guardada, setGuardada] = useState(false)

  const {
    usuarios,
    cargando: cargandoUsuarios,
    error: errorUsuarios,
    reintentar: reintentarUsuarios,
  } = useUsuariosComunidad()

  const {
    resumen,
    cargando: cargandoResumen,
    error: errorResumen,
    aplicarCalificacionOptimista,
    recargar,
  } = usePromedioReceta(idReceta)

  const usuarioSeleccionado = usuarios.find(
    (usuario) => String(usuario.id) === idUsuarioSeleccionado,
  )

  const { calificar, enviando, error, mensaje } = useCalificar(async (calificacion) => {
    if (!usuarioSeleccionado) {
      throw new Error('Selecciona tu usuario antes de enviar la calificación.')
    }

    aplicarCalificacionOptimista(calificacion)
    const resultado = await comunidadService.enviarCalificacion({
      idReceta,
      idUsuario: usuarioSeleccionado.id,
      puntuacion: calificacion,
    })
    await recargar()
    return resultado
  })

  return (
    <section className={styles.module}>
      {/* 1. Receta destacada: contexto e información rápida antes de valorar. */}
      <nav className={styles.breadcrumbs} aria-label="Ruta de navegación">
        <span>Recetas</span>
        <span aria-hidden="true">›</span>
        <span>{receta.nombre}</span>
        <span aria-hidden="true">›</span>
        <strong>Valoraciones</strong>
      </nav>

      <article className={styles.hero}>
        <img
          className={styles.heroImage}
          src={fotoReceta}
          alt="Preparación de ingredientes frescos para una receta"
        />
        <div className={styles.heroContent}>
          <div className={styles.heroTopline}>
            <span className={styles.featuredTag}>Receta destacada</span>
            <span className={styles.recipeId}>ID receta: {receta.id}</span>
            <button
              className={`${styles.saveButton} ${guardada ? styles.saved : ''}`}
              type="button"
              onClick={() => setGuardada((actual) => !actual)}
              aria-pressed={guardada}
            >
              {guardada ? '♥ Guardada' : '♡ Guardar'}
            </button>
          </div>

          <h1>{receta.nombre}</h1>
          <p className={styles.recipeDescription}>{receta.descripcion}</p>

          <div className={styles.recipeFacts}>
            <span>◷ {receta.tiempo}</span>
            <span>♧ {receta.porciones} porciones</span>
            <span>
              ★ {resumen.promedio.toFixed(1)} · {resumen.total} valoraciones
            </span>
          </div>
        </div>
      </article>

      {/* 2. Componentes de las HU 6.1.1 y 6.1.2, en paneles paralelos. */}
      <div className={styles.ratingGrid}>
        <section className={styles.panel} aria-labelledby="resumen-titulo">
          <div className={styles.panelHeading}>
            <div>
              <span className={styles.huTag}>HU 6.1.1 · G6-CAL-F01</span>
              <h2 id="resumen-titulo">Valoración de la comunidad</h2>
            </div>
          </div>

          <ResumenEstrellas
            resumen={resumen}
            cargando={cargandoResumen}
            error={errorResumen}
          />

          <div className={styles.panelNote}>
            Hook: usePromedioReceta({idReceta}) · formatearResumen()
          </div>
        </section>

        <section className={styles.panel} aria-labelledby="calificador-titulo">
          <div className={styles.panelHeading}>
            <div>
              <span className={styles.huTag}>HU 6.1.2 · G6-CAL-F02</span>
              <h2 id="calificador-titulo">Califica esta receta</h2>
            </div>
          </div>
          <p className={styles.panelDescription}>
            Pasa el cursor para previsualizar y haz clic para elegir de 1 a 5 estrellas.
          </p>

          <SelectorUsuario
            usuarios={usuarios}
            cargando={cargandoUsuarios}
            error={errorUsuarios}
            reintentar={reintentarUsuarios}
            valor={idUsuarioSeleccionado}
            onChange={setIdUsuarioSeleccionado}
          />

          <CalificadorEstrellas onCalificar={calificar} enviando={enviando} />
          {enviando && <p className={styles.feedback}>Enviando calificación...</p>}
          {error && <p className={styles.error} role="alert">{error}</p>}
          {mensaje && <p className={styles.success} role="status">{mensaje}</p>}
        </section>
      </div>

      {/* 3. Reseñas existentes y formulario visual para aportar una experiencia. */}
      <ResenasComunidad
        resenasIniciales={RESENAS_COMUNIDAD}
        usuariosSemilla={USUARIOS_COMUNIDAD}
        usuarioActual={usuarioSeleccionado}
      />

      {/* 4. Semilla visible y comprobación de las llaves foráneas de HU 6.1.3. */}
      <SemillaComunidad
        valoraciones={VALORACIONES_COMUNIDAD}
        recetas={RECETAS_COMUNIDAD}
        usuarios={USUARIOS_COMUNIDAD}
        idReceta={receta.id}
      />
    </section>
  )
}

export default ComunidadPage
