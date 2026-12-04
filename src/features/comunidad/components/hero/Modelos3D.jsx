import { lazy, Suspense } from 'react'

const HeroFlotante = lazy(() => import('./HeroFlotante'))

function Modelos3D() {
  return (
    <Suspense fallback={null}>
      <HeroFlotante />
    </Suspense>
  )
}

export default Modelos3D
