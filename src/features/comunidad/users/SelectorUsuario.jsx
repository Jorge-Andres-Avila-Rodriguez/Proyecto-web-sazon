import styles from './SelectorUsuario.module.css'

export default function SelectorUsuario({
  usuarios,
  cargando,
  error,
  reintentar,
  valor,
  onChange,
}) {
  return (
    <section className={styles.selector} aria-labelledby="usuario-calificador-titulo">
      <h3 id="usuario-calificador-titulo">¿Quién está calificando?</h3>

      {cargando && <p role="status">Cargando usuarios...</p>}

      {!cargando && error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={reintentar}>
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && usuarios.length === 0 && (
        <p role="status">No hay usuarios registrados para calificar.</p>
      )}

      {!cargando && !error && usuarios.length > 0 && (
        <label htmlFor="usuario-calificador">
          Selecciona tu usuario
          <select
            id="usuario-calificador"
            value={valor}
            onChange={(event) => onChange(event.target.value)}
          >
            <option value="">Selecciona un usuario</option>
            {usuarios.map((usuario) => (
              <option key={usuario.id} value={String(usuario.id)}>
                {usuario.nombre}
              </option>
            ))}
          </select>
        </label>
      )}
    </section>
  )
}
