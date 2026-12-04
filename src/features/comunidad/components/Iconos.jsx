// Íconos SVG en línea de la célula (sin dependencias externas). Heredan `currentColor`.

function Icono({ children, tamano = 18, relleno = 'none', titulo }) {
  return (
    <svg
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill={relleno}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={titulo ? undefined : true}
      role={titulo ? 'img' : undefined}
      aria-label={titulo}
      focusable="false"
    >
      {children}
    </svg>
  )
}

export function IconoCorazon({ lleno = false, ...props }) {
  return (
    <Icono relleno={lleno ? 'currentColor' : 'none'} {...props}>
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
    </Icono>
  )
}

export function IconoEstrella({ lleno = false, ...props }) {
  return (
    <Icono relleno={lleno ? 'currentColor' : 'none'} {...props}>
      <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2-6.2 3.2L7 14.2 2 9.3l6.9-1z" />
    </Icono>
  )
}

export function IconoBandera(props) {
  return (
    <Icono {...props}>
      <path d="M4 22V4a1 1 0 0 1 1-1h11l-2 4 2 4H5" />
    </Icono>
  )
}

export function IconoCarpeta(props) {
  return (
    <Icono {...props}>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="M12 11v4M10 13h4" />
    </Icono>
  )
}

export function IconoChat(props) {
  return (
    <Icono {...props}>
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
    </Icono>
  )
}

export function IconoReloj(props) {
  return (
    <Icono {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </Icono>
  )
}

export function IconoPersonas(props) {
  return (
    <Icono {...props}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" />
    </Icono>
  )
}

export function IconoEscudo(props) {
  return (
    <Icono {...props}>
      <path d="M12 3 4 6v6c0 5 3.4 8.3 8 9 4.6-.7 8-4 8-9V6z" />
      <path d="m9 12 2 2 4-4" />
    </Icono>
  )
}

export function IconoCamara(props) {
  return (
    <Icono {...props}>
      <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
      <circle cx="12" cy="13.5" r="3.5" />
    </Icono>
  )
}

export function IconoFlecha(props) {
  return (
    <Icono {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Icono>
  )
}

export function IconoCerrar(props) {
  return (
    <Icono {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Icono>
  )
}

export function IconoVerificado(props) {
  return (
    <Icono {...props}>
      <path d="m12 2 2.4 1.8 3-.2.9 2.9 2.4 1.8-1 2.8 1 2.8-2.4 1.8-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.4-1.8 1-2.8-1-2.8 2.4-1.8.9-2.9 3 .2z" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </Icono>
  )
}
