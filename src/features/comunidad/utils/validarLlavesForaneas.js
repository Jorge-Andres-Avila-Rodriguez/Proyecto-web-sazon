export const validarLlavesForaneas = (
  valoraciones = [],
  recetas = [],
  usuarios = [],
) => {
  const idsRecetas = new Set(recetas.map((r) => r.id))
  const idsUsuarios = new Set(usuarios.map((u) => u.id))

  const errores = valoraciones
    .filter((v) => !idsRecetas.has(v.idReceta) || !idsUsuarios.has(v.idUsuario))
    .map((v) => ({
      id: v.id,
      idRecetaValido: idsRecetas.has(v.idReceta),
      idUsuarioValido: idsUsuarios.has(v.idUsuario),
    }))

  return {
    esValido: errores.length === 0,
    totalRevisados: valoraciones.length,
    errores,
  }
}