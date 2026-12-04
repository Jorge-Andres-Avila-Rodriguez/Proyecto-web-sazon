import { useState } from 'react'
import fotoReceta from '@/assets/images/fondo.jpg'
import styles from './ResenasComunidad.module.css'

const inicialesDe = (nombre = '') =>
  nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join('')
    .toUpperCase()

function ResenasComunidad({ resenasIniciales, usuariosSemilla, usuarioActual }) {
  const [resenas, setResenas] = useState(resenasIniciales)
  const [comentario, setComentario] = useState('')
  const [consejo, setConsejo] = useState('')
  const [fotoNombre, setFotoNombre] = useState('')
  const [fotoPreview, setFotoPreview] = useState('')
  const [estado, setEstado] = useState('')

  const seleccionarFoto = (event) => {
    const archivo = event.target.files?.[0]
    setFotoNombre(archivo?.name || '')
    setFotoPreview('')
    if (!archivo) return

    if (!archivo.type.startsWith('image/') || archivo.size > 5 * 1024 * 1024) {
      setFotoNombre('')
      setEstado('Elige una imagen de hasta 5 MB.')
      event.target.value = ''
      return
    }

    const lector = new FileReader()
    lector.onload = () => {
      if (typeof lector.result === 'string') setFotoPreview(lector.result)
    }
    lector.onerror = () => setEstado('No se pudo cargar la imagen seleccionada.')
    lector.readAsDataURL(archivo)
  }

  const publicarResena = (event) => {
    event.preventDefault()
    if (!usuarioActual || !comentario.trim()) return

    setResenas((actuales) => [
      {
        id: `local-${Date.now()}`,
        idUsuario: usuarioActual.id,
        calificacion: 5,
        fecha: 'Ahora',
        comentario: comentario.trim(),
        consejo: consejo.trim(),
        conFoto: Boolean(fotoNombre),
        fotoNombre,
        fotoPreview,
        meGusta: 0,
        respuestas: 0,
      },
      ...actuales,
    ])
    event.currentTarget.reset()
    setComentario('')
    setConsejo('')
    setFotoNombre('')
    setFotoPreview('')
    setEstado('Reseña agregada a esta vista. La publicación no se guarda en el servidor.')
  }

  return (
    <section className={styles.section} aria-labelledby="resenas-titulo">
      <header className={styles.sectionHeader}>
        <div>
          <h2 id="resenas-titulo">Reseñas de la comunidad</h2>
          <p>Experiencias y consejos de quienes ya prepararon esta receta.</p>
        </div>
        <span className={styles.count}>{resenas.length} reseñas</span>
      </header>

      <form className={styles.form} onSubmit={publicarResena}>
        <label htmlFor="nueva-resena">Comparte tu reseña</label>
        <textarea
          id="nueva-resena"
          value={comentario}
          onChange={(event) => setComentario(event.target.value)}
          placeholder="Cuéntanos cómo te quedó la salsa o qué ingrediente ajustaste..."
          maxLength={500}
          required
        />
        <label htmlFor="nuevo-truco">Tu truco (opcional)</label>
        <textarea
          id="nuevo-truco"
          value={consejo}
          onChange={(event) => setConsejo(event.target.value)}
          placeholder="Ej.: reserva un poco del agua de cocción para la salsa..."
          maxLength={200}
        />
        <div className={styles.formActions}>
          <label className={styles.uploadButton} htmlFor="foto-resena">
            ▧ Adjuntar foto del resultado
            <input
              id="foto-resena"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={seleccionarFoto}
            />
          </label>
          <span className={styles.uploadHint}>
            {fotoNombre || 'JPG, PNG o WebP (opcional)'}
          </span>
          <button
            className={styles.publishButton}
            type="submit"
            disabled={!usuarioActual || !comentario.trim()}
          >
            Publicar reseña
          </button>
        </div>
        {!usuarioActual && (
          <p className={styles.formHint}>Selecciona tu usuario en el panel de calificación.</p>
        )}
        {estado && <p className={styles.localNotice} role="status">{estado}</p>}
      </form>

      <div className={styles.cards}>
        {resenas.map((resena) => {
          const usuarioSemilla = usuariosSemilla.find(
            (usuario) => String(usuario.id) === String(resena.idUsuario),
          )
          const autor =
            usuarioActual && String(usuarioActual.id) === String(resena.idUsuario)
              ? usuarioActual
              : usuarioSemilla
          const nombre = autor?.nombre || 'Usuario de la comunidad'

          return (
            <article className={styles.card} key={resena.id}>
              <header className={styles.cardHeader}>
                <span className={styles.avatar} aria-hidden="true">
                  {autor?.iniciales || inicialesDe(nombre)}
                </span>
                <div className={styles.author}>
                  <strong>{nombre}</strong>
                  <span>{resena.fecha}</span>
                </div>
                <span className={styles.rating}>{resena.calificacion} ★</span>
              </header>

              <p>{resena.comentario}</p>
              {resena.consejo && (
                <p className={styles.tip}>
                  Truco: {resena.consejo.replace(/^truco:\s*/i, '')}
                </p>
              )}
              {resena.conFoto && (
                <img
                  className={styles.reviewPhoto}
                  src={resena.fotoPreview || fotoReceta}
                  alt={resena.fotoNombre || `Preparación compartida por ${nombre}`}
                  loading="lazy"
                />
              )}
              <footer className={styles.cardFooter}>
                <span>♡ {resena.meGusta || 0}</span>
                <span>↩ {resena.respuestas || 0} respuestas</span>
              </footer>
            </article>
          )
        })}
      </div>
      <footer className={styles.sectionFooter}>
        <span>Comunidad Sazón · Reseñas de la comunidad</span>
        <span className={styles.reportButton}>⚑ Reportar contenido</span>
      </footer>
    </section>
  )
}

export default ResenasComunidad
