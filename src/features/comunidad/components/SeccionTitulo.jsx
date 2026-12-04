import styles from './SeccionTitulo.module.css'

function SeccionTitulo({ id, sobretitulo, titulo, complemento }) {
  return (
    <div className={styles.encabezado}>
      <div>
        <p className={styles.sobretitulo}>{sobretitulo}</p>
        <h2 id={id} className={styles.titulo}>
          {titulo}
        </h2>
      </div>
      {complemento && <span className={styles.complemento}>{complemento}</span>}
    </div>
  )
}

export default SeccionTitulo
