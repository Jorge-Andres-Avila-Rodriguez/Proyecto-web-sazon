export const formatearResumen = (valoraciones = []) => {
  const distribucion = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  }

  valoraciones.forEach((item) => {
    const valor = Number(item.calificacion ?? item.puntuacion)
    if (Number.isInteger(valor) && valor >= 1 && valor <= 5) {
      distribucion[valor]++
    }
  })

  const total = Object.values(distribucion).reduce(
    (acumulado, cantidad) => acumulado + cantidad,
    0,
  )

  const suma = Object.entries(distribucion).reduce(
    (acumulado, [estrellas, cantidad]) =>
      acumulado + Number(estrellas) * cantidad,
    0,
  )

  const promedio = total > 0 ? Number((suma / total).toFixed(1)) : 0
  const etiqueta = total === 1 ? 'valoración' : 'valoraciones'
  const texto = `${promedio.toFixed(1)} · ${total} ${etiqueta}`

  return {
    promedio,
    total,
    distribucion,
    texto,
  }
}