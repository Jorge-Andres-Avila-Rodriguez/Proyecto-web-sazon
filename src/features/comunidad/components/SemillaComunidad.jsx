import { validarLlavesForaneas } from '../utils/validarLlavesForaneas'
import styles from './SemillaComunidad.module.css'

function SemillaComunidad({ valoraciones, recetas, usuarios, idReceta }) {
  const registros = valoraciones.filter((valoracion) => valoracion.idReceta === idReceta)
  const validacion = validarLlavesForaneas(registros, recetas, usuarios)
  const errores = new Set(validacion.errores.map((error) => error.id))

  return (
    <section className={styles.section} aria-labelledby="semilla-titulo">
      <header className={styles.header}>
        <div>
          <span className={styles.huTag}>HU 6.1.3 · G6-CAL-F03</span>
          <h2 id="semilla-titulo">Semilla de calificaciones y validación de llaves foráneas</h2>
        </div>
        <span className={`${styles.status} ${validacion.esValido ? styles.valid : styles.invalid}`}>
          {validacion.esValido ? '✓ IDs 1–5 conservados · extensión válida' : 'Hay llaves inválidas'}
        </span>
      </header>

      <div className={styles.tableWrap}>
        <table>
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">idReceta</th>
              <th scope="col">idUsuario</th>
              <th scope="col">Puntuación</th>
              <th scope="col">Llave foránea</th>
              <th scope="col">Origen</th>
            </tr>
          </thead>
          <tbody>
            {registros.map((valoracion) => {
              const receta = recetas.find((item) => item.id === valoracion.idReceta)
              const usuario = usuarios.find((item) => item.id === valoracion.idUsuario)
              const registroValido = !errores.has(valoracion.id)
              const esExtension = valoracion.id > 5

              return (
                <tr key={valoracion.id}>
                  <td>{valoracion.id}</td>
                  <td>
                    {receta?.id} · {receta?.nombre || 'Receta no encontrada'}
                  </td>
                  <td>
                    {usuario?.id} · {usuario?.nombre || 'Usuario no encontrado'}
                  </td>
                  <td>{valoracion.calificacion} ★</td>
                  <td>
                    <span className={registroValido ? styles.validText : styles.invalidText}>
                      {registroValido ? 'Válida' : 'Inválida'}
                    </span>
                  </td>
                  <td>{esExtension ? 'Extensión G6-CAL-F03' : 'Base (1–5)'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <footer className={styles.footer}>
        <span>
          {validacion.totalRevisados} registros revisados · {validacion.errores.length} errores
        </span>
        <span>validarLlavesForaneas()</span>
      </footer>
    </section>
  )
}

export default SemillaComunidad
