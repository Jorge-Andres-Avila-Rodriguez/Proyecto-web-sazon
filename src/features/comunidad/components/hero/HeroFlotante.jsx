import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import {
  AgXToneMapping,
  Box3,
  Color,
  MathUtils,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Sphere,
  Vector3,
} from 'three'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import styles from './HeroFlotante.module.css'

// Modelos de Poly Pizza (ver assets/models/CREDITS.md). Viven dentro de la célula.
const MODELOS = ['tomate', 'aguacate', 'sarten', 'cuchara', 'pan', 'huevo', 'limon', 'olla', 'aji', 'batidor'].map(
  (nombre) => ({ nombre, url: new URL(`../../assets/models/${nombre}.glb`, import.meta.url).href }),
)

MODELOS.forEach(({ url }) => useGLTF.preload(url))

const INTERVALO_CAMBIO_MS = 1500

// Por encima de este ángulo entre caras se conserva el borde duro (filo de la sartén,
// mango de la cuchara); por debajo se promedian las normales y la superficie se ve suave.
const ANGULO_SUAVIZADO = MathUtils.degToRad(35)

const ANISOTROPIA = 8

// --- Física de rebote (2D en el plano de la pantalla) ---
const FACTOR_RADIO = 0.8
// 1 = choque perfectamente elástico: no pierden energía al rebotar.
const RESTITUCION = 1
// Qué tan rápido vuelve cada objeto a su velocidad de crucero después de un choque.
const AJUSTE_RAPIDEZ = 0.6
// Área por la que flotan, en fracción de la mitad del lienzo. A la izquierda se
// deja libre la zona del texto.
const LIMITES = { izquierda: -0.6, derecha: 0.95, vertical: 0.85 }

/**
 * Materiales realistas por modelo, en lugar de los colores planos de origen.
 * La clave es el nombre del material dentro del .glb; '*' aplica a todos los del modelo.
 * `fisico: true` usa MeshPhysicalMaterial (clearcoat / sheen) para pieles brillantes.
 * Los colores van en sRGB; three.js los convierte a espacio lineal.
 */
const AJUSTES_MATERIAL = {
  tomate: { '*': { fisico: true, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25 } },
  aguacate: { '*': { roughness: 0.55 } },
  aji: {
    F44336: { fisico: true, color: '#b5160f', roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.2 },
    '4CAF50': { color: '#4f7a25', roughness: 0.6 },
  },
  limon: {
    yellow: { fisico: true, color: '#e9c21c', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.4 },
    'brownDark.001': { color: '#5c3b1e', roughness: 0.8 },
  },
  huevo: {
    '*': { fisico: true, color: '#efdcbc', roughness: 0.62, sheen: 0.4, sheenColor: '#fff6e8', sheenRoughness: 0.8 },
  },
  pan: {
    brown: { color: '#c0793b', roughness: 0.82 },
    brownDark: { color: '#7c4219', roughness: 0.88 },
  },
  cuchara: { '*': { roughness: 0.78 } },
  olla: { '*': { color: '#9aa0a8', metalness: 0.92, roughness: 0.3 } },
  sarten: {
    Black: { color: '#2b2d31', metalness: 0.55, roughness: 0.42 },
    Grey: { color: '#a3a9b1', metalness: 0.92, roughness: 0.28 },
    DarkWood: { color: '#5a3519', roughness: 0.7 },
  },
  batidor: {
    white: { color: '#d3d6db', metalness: 0.95, roughness: 0.24 },
    greyDark: { color: '#3d4148', metalness: 0.6, roughness: 0.4 },
  },
}

function crearMaterial(original, ajuste = {}) {
  const { fisico = false, color, sheenColor, ...propiedades } = ajuste
  const Clase = fisico ? MeshPhysicalMaterial : MeshStandardMaterial

  const material = new Clase({
    name: original.name,
    map: original.map ?? null,
    // Con textura, el color multiplica la imagen: se deja blanco para no teñirla.
    color: color ? new Color(color) : original.color?.clone() ?? new Color('#ffffff'),
    metalness: 0,
    roughness: 0.6,
    ...propiedades,
    ...(sheenColor ? { sheenColor: new Color(sheenColor) } : {}),
  })

  if (material.map) material.map.anisotropy = ANISOTROPIA
  return material
}

/**
 * Clona la escena del .glb con normales suavizadas y materiales realistas.
 * Devuelve también los recursos creados para liberarlos al desmontar.
 */
function prepararModelo(scene, nombre) {
  const modelo = scene.clone(true)
  const ajustes = AJUSTES_MATERIAL[nombre] ?? {}
  const recursos = []

  modelo.traverse((nodo) => {
    if (!nodo.isMesh) return

    // Se clona antes porque toCreasedNormals modifica la geometría si no es indexada,
    // y la geometría original la comparten todas las copias del modelo.
    nodo.geometry = toCreasedNormals(nodo.geometry.clone(), ANGULO_SUAVIZADO)
    recursos.push(nodo.geometry)

    const originales = Array.isArray(nodo.material) ? nodo.material : [nodo.material]
    const nuevos = originales.map((original) =>
      crearMaterial(original, { ...ajustes['*'], ...ajustes[original.name] }),
    )
    recursos.push(...nuevos)
    nodo.material = Array.isArray(nodo.material) ? nuevos : nuevos[0]
  })

  // Radio de choque a escala 1. La esfera envolvente sobra en las esquinas,
  // así que se recorta un poco para que reboten cuando casi se tocan.
  const radioBase = new Box3().setFromObject(modelo).getBoundingSphere(new Sphere()).radius * FACTOR_RADIO

  return { modelo, recursos, radioBase }
}

// Configuración fija de cada "hueco" del hero, generada una sola vez fuera del render.
// x e y van normalizados (-1 a 1) y se escalan al tamaño visible del canvas.
const HUECOS = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  // La raíz cuadrada carga los objetos hacia la derecha para no tapar el texto.
  x: -0.6 + 1.55 * Math.sqrt(Math.random()),
  y: Math.random() * 2 - 1,
  z: -Math.random() * 2,
  eje: new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(),
  velocidad: 0.3 + Math.random() * 0.6,
  // Desplazamiento en unidades de escena por segundo, en una dirección al azar.
  rapidez: 0.35 + Math.random() * 0.35,
  direccion: Math.random() * Math.PI * 2,
  escala: 0.9 + Math.random() * 0.6,
  fase: Math.random() * Math.PI * 2,
}))

const ASIGNACION_INICIAL = HUECOS.map((_, i) => i % MODELOS.length)

/**
 * Crea (una sola vez) el cuerpo físico de cada hueco a partir del tamaño del lienzo.
 * Vive en un ref y se muta dentro de useFrame, fuera del render de React.
 */
function asegurarCuerpos(cuerposRef, viewport) {
  if (!cuerposRef.current) {
    cuerposRef.current = HUECOS.map((hueco) => ({
      posicion: new Vector3(
        hueco.x * (viewport.width / 2) * 0.95,
        hueco.y * (viewport.height / 2) * LIMITES.vertical,
        hueco.z,
      ),
      velocidad: new Vector3(Math.cos(hueco.direccion), Math.sin(hueco.direccion), 0).multiplyScalar(hueco.rapidez),
      rapidez: hueco.rapidez,
      // Lo actualiza cada ObjetoFlotante según el modelo y la escala actual.
      radio: 0,
    }))
  }
  return cuerposRef.current
}

/** Mueve los cuerpos, los hace rebotar en los bordes y entre ellos. */
function pasoFisico(cuerpos, viewport, delta) {
  // Si la pestaña estuvo oculta, delta llega enorme: se limita para que nadie salte.
  const dt = Math.min(delta, 1 / 30)
  const mitadAncho = viewport.width / 2
  const mitadAlto = viewport.height / 2
  const xMin = LIMITES.izquierda * mitadAncho
  const xMax = LIMITES.derecha * mitadAncho
  const yMax = LIMITES.vertical * mitadAlto

  for (const cuerpo of cuerpos) {
    const { posicion, velocidad } = cuerpo
    posicion.addScaledVector(velocidad, dt)

    // Rebote contra las paredes invisibles del área.
    const r = Math.min(cuerpo.radio, (xMax - xMin) / 2, yMax)
    if (posicion.x - r < xMin) {
      posicion.x = xMin + r
      velocidad.x = Math.abs(velocidad.x)
    } else if (posicion.x + r > xMax) {
      posicion.x = xMax - r
      velocidad.x = -Math.abs(velocidad.x)
    }
    if (posicion.y - r < -yMax) {
      posicion.y = -yMax + r
      velocidad.y = Math.abs(velocidad.y)
    } else if (posicion.y + r > yMax) {
      posicion.y = yMax - r
      velocidad.y = -Math.abs(velocidad.y)
    }
  }

  // Choques entre pares. Se ignora la profundidad (z) porque lo que importa
  // es que no se vean atravesándose en pantalla.
  for (let i = 0; i < cuerpos.length; i += 1) {
    for (let j = i + 1; j < cuerpos.length; j += 1) {
      const a = cuerpos[i]
      const b = cuerpos[j]
      const distanciaMinima = a.radio + b.radio
      if (distanciaMinima <= 0) continue

      const dx = b.posicion.x - a.posicion.x
      const dy = b.posicion.y - a.posicion.y
      const distancia = Math.hypot(dx, dy)
      if (distancia >= distanciaMinima || distancia < 1e-6) continue

      const nx = dx / distancia
      const ny = dy / distancia
      // La masa crece con el área: un objeto grande empuja más que uno pequeño.
      const masaA = a.radio * a.radio
      const masaB = b.radio * b.radio
      const masaTotal = masaA + masaB

      // 1) Se separan para que dejen de solaparse.
      const solape = distanciaMinima - distancia
      a.posicion.x -= nx * solape * (masaB / masaTotal)
      a.posicion.y -= ny * solape * (masaB / masaTotal)
      b.posicion.x += nx * solape * (masaA / masaTotal)
      b.posicion.y += ny * solape * (masaA / masaTotal)

      // 2) Si se acercan, se intercambia impulso en la dirección del choque.
      const velocidadNormal = (b.velocidad.x - a.velocidad.x) * nx + (b.velocidad.y - a.velocidad.y) * ny
      if (velocidadNormal >= 0) continue
      const impulso = (-(1 + RESTITUCION) * velocidadNormal) / (1 / masaA + 1 / masaB)
      a.velocidad.x -= (impulso / masaA) * nx
      a.velocidad.y -= (impulso / masaA) * ny
      b.velocidad.x += (impulso / masaB) * nx
      b.velocidad.y += (impulso / masaB) * ny
    }
  }

  // Tras los choques cada uno recupera poco a poco su velocidad de crucero,
  // así la escena no se acelera ni se queda quieta con el tiempo.
  for (const cuerpo of cuerpos) {
    const actual = cuerpo.velocidad.length()
    if (actual < 1e-6) {
      cuerpo.velocidad.set(Math.random() - 0.5, Math.random() - 0.5, 0)
      cuerpo.velocidad.setLength(cuerpo.rapidez)
      continue
    }
    cuerpo.velocidad.setLength(actual + (cuerpo.rapidez - actual) * Math.min(1, dt * AJUSTE_RAPIDEZ))
  }
}

const consultaMovimiento = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function usePrefiereMenosMovimiento() {
  const [reducido, setReducido] = useState(consultaMovimiento)

  useEffect(() => {
    const consulta = window.matchMedia('(prefers-reduced-motion: reduce)')
    const alCambiar = (evento) => setReducido(evento.matches)
    consulta.addEventListener('change', alCambiar)
    return () => consulta.removeEventListener('change', alCambiar)
  }, [])

  return reducido
}

function ObjetoFlotante({ modelo: { nombre, url }, hueco, cuerposRef, animado }) {
  const ref = useRef()
  const { scene } = useGLTF(url)
  const { modelo, recursos, radioBase } = useMemo(() => prepararModelo(scene, nombre), [scene, nombre])

  // Libera geometrías y materiales propios de esta copia cuando el hueco cambia de objeto.
  useEffect(() => () => recursos.forEach((recurso) => recurso.dispose()), [recursos])

  useFrame((state, delta) => {
    const objeto = ref.current
    if (!objeto) return
    const cuerpo = asegurarCuerpos(cuerposRef, state.viewport)[hueco.id]

    // Aparece creciendo desde 0 cada vez que se monta (al intercambiarse).
    const escalaActual = objeto.scale.x + (hueco.escala - objeto.scale.x) * Math.min(1, delta * 6)
    objeto.scale.setScalar(escalaActual)

    // El radio de choque acompaña al tamaño real: mientras crece empuja de a poco.
    cuerpo.radio = radioBase * escalaActual
    objeto.position.copy(cuerpo.posicion)

    if (animado) objeto.rotateOnAxis(hueco.eje, hueco.velocidad * delta)
  })

  return (
    <primitive
      ref={ref}
      object={modelo}
      rotation={[hueco.fase, hueco.fase * 0.5, 0]}
      scale={animado ? 0 : hueco.escala}
    />
  )
}

/** Contenido del lienzo: luces, objetos y el paso de física compartido por todos. */
function Escena({ asignados, animado }) {
  const cuerposRef = useRef(null)

  useFrame((state, delta) => {
    if (!animado) return
    pasoFisico(asegurarCuerpos(cuerposRef, state.viewport), state.viewport, delta)
  })

  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 6, 5]} intensity={2.4} color="#fff4e6" />
      {/* Luz de contorno desde atrás para separar los objetos del fondo verde */}
      <directionalLight position={[-4, 3, -6]} intensity={1.3} color="#dff3ff" />
      <Suspense fallback={null}>
        <EstudioDeLuz />
        {HUECOS.map((hueco) => (
          <ObjetoFlotante
            key={`${hueco.id}-${asignados[hueco.id]}`}
            modelo={MODELOS[asignados[hueco.id]]}
            hueco={hueco}
            cuerposRef={cuerposRef}
            animado={animado}
          />
        ))}
      </Suspense>
    </>
  )
}

/**
 * Estudio fotográfico virtual hecho con paneles de luz: da reflejos suaves y realistas
 * sin descargar un HDR externo (funciona sin internet).
 */
function EstudioDeLuz() {
  return (
    <Environment resolution={256}>
      {/* Softbox principal arriba */}
      <Lightformer form="rect" intensity={3.6} position={[0, 5, -1]} rotation-x={Math.PI / 2} scale={[10, 4, 1]} />
      {/* Relleno frío a la izquierda y cálido a la derecha */}
      <Lightformer form="rect" intensity={2} color="#e8f1ff" position={[-6, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
      <Lightformer form="rect" intensity={2.2} color="#fff1dc" position={[6, 1, 1]} rotation-y={-Math.PI / 2} scale={[4, 6, 1]} />
      {/* Aro frontal: brillo especular redondo sobre las pieles */}
      <Lightformer form="ring" intensity={2.6} position={[0, 1, 7]} scale={3} />
    </Environment>
  )
}

export default function HeroFlotante() {
  const reducido = usePrefiereMenosMovimiento()
  const [asignados, setAsignados] = useState(ASIGNACION_INICIAL)

  // Cada cierto tiempo, un hueco al azar cambia su objeto por otro distinto.
  useEffect(() => {
    if (reducido) return undefined
    const temporizador = setInterval(() => {
      setAsignados((previos) => {
        const siguientes = [...previos]
        const hueco = Math.floor(Math.random() * siguientes.length)
        const salto = 1 + Math.floor(Math.random() * (MODELOS.length - 1))
        siguientes[hueco] = (siguientes[hueco] + salto) % MODELOS.length
        return siguientes
      })
    }, INTERVALO_CAMBIO_MS)
    return () => clearInterval(temporizador)
  }, [reducido])

  return (
    <>
      <div className={styles.lienzo} aria-hidden="true">
        <Canvas
          camera={{ position: [0, 0, 8], fov: 45 }}
          dpr={[1, 2]}
          frameloop={reducido ? 'demand' : 'always'}
          // AgX: colores más naturales y menos "quemados" que el ACES por defecto.
          gl={{ antialias: true, alpha: true, toneMapping: AgXToneMapping, toneMappingExposure: 1.5 }}
        >
          <Escena asignados={asignados} animado={!reducido} />
        </Canvas>
        {/* Degradado a la izquierda para que el texto siga siendo legible sobre los objetos */}
        <div className={styles.velo} />
      </div>
      <a href="https://poly.pizza" target="_blank" rel="noreferrer" className={styles.creditos}>
        Modelos 3D: Poly Pizza · huevo por sirkitree y ají por jeremy (CC-BY 3.0)
      </a>
    </>
  )
}
