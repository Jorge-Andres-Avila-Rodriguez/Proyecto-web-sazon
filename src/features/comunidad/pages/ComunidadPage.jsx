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

const normalizarIdUsuario = (valor) => {
  if (typeof valor === 'number') {
    return Number.isSafeInteger(valor) && valor > 0 ? valor : null
  }

  if (typeof valor !== 'string' || !valor.trim()) return null
  const id = valor.trim()

  if (/^\d+$/.test(id)) {
    const numerico = Number(id)
    return Number.isSafeInteger(numerico) && numerico > 0 ? numerico : null
  }

  return id
}

const leerUsuarioGuardado = (clave) => {
  const valor = localStorage.getItem(clave)
  if (!valor) return null

  try {
    const usuario = JSON.parse(valor)
    return usuario && typeof usuario === 'object' && !Array.isArray(usuario)
      ? usuario
      : null
  } catch {
    return null
  }
}

const obtenerUsuarioCalificador = () => {
  const candidatos = ['sazon_sesion_activa', 'sazon.user']
    .map(leerUsuarioGuardado)
    .filter(Boolean)
  const usuario =
    candidatos.find((candidato) =>
      normalizarIdUsuario(candidato.id ?? candidato.id_usuario),
    ) || candidatos[0]
  const id = normalizarIdUsuario(usuario?.id ?? usuario?.id_usuario)

  return {
    id: id ?? 1,
    nombre: usuario?.nombre || usuario?.name || usuario?.username || 'Invitado Sazón',
    esDemo: id === null,
  }
}

function ComunidadPage() {
  const { id } = useParams()
  const idReceta = Number(id) || RECETAS_COMUNIDAD[0].id
  const receta =
    RECETAS_COMUNIDAD.find((item) => item.id === idReceta) || RECETAS_COMUNIDAD[0]
  const [guardada, setGuardada] = useState(false)
  const [usuarioActual] = useState(obtenerUsuarioCalificador)

  const {
    resumen,
    cargando: cargandoResumen,
    error: errorResumen,
    aplicarCalificacionOptimista,
    recargar,
  } = usePromedioReceta(idReceta)

  const { calificar, enviando, error, mensaje } = useCalificar(async (calificacion) => {
    aplicarCalificacionOptimista(calificacion)
    try {
      const resultado = await comunidadService.enviarCalificacion({
        idReceta,
        idUsuario: usuarioActual.id,
        puntuacion: calificacion,
      })
      await recargar()
      return resultado
    } catch (errorRegistro) {
      await recargar()
      throw errorRegistro
    }
  })

  return (
    <section className={styles.module}>
      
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

          <div className={styles.currentUser} role="status">
            <span>¿Quién está calificando?</span>
            <strong>{usuarioActual.nombre}</strong>
            {usuarioActual.esDemo && <small>Modo demo · usuario {usuarioActual.id}</small>}
          </div>

          <CalificadorEstrellas onCalificar={calificar} enviando={enviando} />
          {enviando && <p className={styles.feedback}>Enviando calificación...</p>}
          {error && <p className={styles.error} role="alert">{error}</p>}
          {mensaje && <p className={styles.success} role="status">{mensaje}</p>}
        </section>
      </div>

    
      <ResenasComunidad
        resenasIniciales={RESENAS_COMUNIDAD}
        usuariosSemilla={USUARIOS_COMUNIDAD}
        usuarioActual={usuarioActual}
      />

     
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
