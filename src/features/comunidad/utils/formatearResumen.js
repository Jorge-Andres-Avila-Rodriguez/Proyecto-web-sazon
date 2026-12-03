
export const formatearResumen = (valoraciones = []) => {
  const distribucion = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  }

  valoraciones.forEach(({ calificacion }) => {
    if (Number.isInteger(calificacion) && calificacion >= 1 && calificacion <= 5) {
      distribucion[calificacion]++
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

  return {
    promedio,
    total,
    distribucion,
  }
}