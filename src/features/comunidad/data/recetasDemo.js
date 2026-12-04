export const RECETAS_DEMO = [
  {
    id: '1', titulo: 'Pasta Penne Doria con Rodajas Ranchera Zenú', marca: 'Doria', categoria: 'Almuerzo',
    descripcion: 'Sazón hogareño con hierbas de huerta, tomates asados y reducción suave en mantequilla.',
    tiempo: '25 min', porciones: 4,
  },
  {
    id: '2', titulo: 'Arepas de choclo rellenas', marca: 'Noel', categoria: 'Desayuno',
    descripcion: 'Arepas dulces de maíz tierno doradas en sartén y rellenas de queso campesino.',
    tiempo: '30 min', porciones: 6,
  },
  {
    id: '3', titulo: 'Lasaña casera de pollo', marca: 'Doria', categoria: 'Almuerzo',
    descripcion: 'Capas de pasta, pollo desmechado en salsa de tomate y bechamel gratinada.',
    tiempo: '60 min', porciones: 8,
  },
  {
    id: '4', titulo: 'Ensalada fresca de atún', marca: 'Zenú', categoria: 'Cena ligera',
    descripcion: 'Atún, mazorca, tomate y aguacate con aderezo de limón. Lista en minutos.',
    tiempo: '10 min', porciones: 2,
  },
  {
    id: '5', titulo: 'Brownies de chocolate', marca: 'Chocolisto', categoria: 'Postre',
    descripcion: 'Húmedos por dentro, crocantes por fuera y con trozos de chocolate de mesa.',
    tiempo: '45 min', porciones: 12,
  },
  {
    id: '6', titulo: 'Sopa de lentejas', marca: 'Sello Rojo', categoria: 'Almuerzo',
    descripcion: 'Lentejas con plátano, papa y hogao. Reconfortante y rendidora.',
    tiempo: '50 min', porciones: 6,
  },
]

export const buscarRecetaDemo = (idReceta) => RECETAS_DEMO.find((receta) => receta.id === String(idReceta)) ?? null
