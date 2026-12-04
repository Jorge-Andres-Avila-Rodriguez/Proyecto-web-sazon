// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TOKEN_KEY, USER_KEY } from '@/core/api/axiosClient'
import { AuthProvider } from '@/core/context/AuthContext'
import ComunidadRutas from '@/features/comunidad/routes/ComunidadRutas'
import { comunidadService, reiniciarFavoritosLocales } from '@/features/comunidad/services/comunidadService'

vi.mock('@/features/comunidad/components/hero/Modelos3D', () => ({ default: () => null }))

const TITULO = 'Pasta Penne Doria con Rodajas Ranchera Zenú'

function renderizarEn(ruta) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[ruta]}>
        <Routes>
          <Route path="/comunidad/*" element={<ComunidadRutas />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  )
}

beforeEach(() => {
  localStorage.setItem(TOKEN_KEY, 'demo-token')
  localStorage.setItem(USER_KEY, JSON.stringify({ name: 'Invitado Sazón', role: 'viewer' }))
  reiniciarFavoritosLocales()
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('HU 6.3.3 · servicio de favoritos', () => {
  it('alternarFavorito guarda y quita, y listarFavoritos refleja el estado', async () => {
    expect(await comunidadService.alternarFavorito('3')).toEqual({ idReceta: '3', esFavorito: true })
    expect(await comunidadService.listarFavoritos()).toEqual(['3'])

    expect(await comunidadService.alternarFavorito('3')).toEqual({ idReceta: '3', esFavorito: false })
    expect(await comunidadService.listarFavoritos()).toEqual([])
  })

  it('falla sin sesión para que la vista pueda revertir', async () => {
    localStorage.removeItem(TOKEN_KEY)
    await expect(comunidadService.alternarFavorito('1')).rejects.toThrow('La sesión expiró')
  })
})

describe('HU 6.3.3 · favoritos entre vistas con React Router', () => {
  it('lo guardado en /comunidad/recetas/:id aparece en /comunidad/perfil sin recargar', async () => {
    const usuario = userEvent.setup()
    renderizarEn('/comunidad/recetas/1')

    await usuario.click(await screen.findByRole('button', { name: 'Guardar en favoritos' }))
    expect(await screen.findByRole('button', { name: 'Quitar de favoritos' })).toBeTruthy()
    expect(screen.getByLabelText('1 favoritos')).toBeTruthy()

    await usuario.click(screen.getByRole('link', { name: /Mi perfil/ }))

    const favoritos = await screen.findByRole('list', { name: 'Mis favoritos' })
    expect(within(favoritos).getByRole('article', { name: TITULO })).toBeTruthy()
  })

  it('lo quitado en el perfil se refleja al volver a la receta', async () => {
    await comunidadService.alternarFavorito('1')
    const usuario = userEvent.setup()
    renderizarEn('/comunidad/perfil')

    const favoritos = await screen.findByRole('list', { name: 'Mis favoritos' })
    const tarjeta = within(favoritos).getByRole('article', { name: TITULO })
    await usuario.click(within(tarjeta).getByRole('button', { name: 'Quitar de favoritos' }))

    expect(await screen.findByText('Tu colección empieza aquí')).toBeTruthy()

    const descubrir = screen.getByRole('list', { name: 'Descubre otras recetas' })
    const tarjetaDescubrir = within(descubrir).getByRole('article', { name: TITULO })
    await usuario.click(within(tarjetaDescubrir).getByRole('link', { name: /Ver receta/ }))

    expect(await screen.findByRole('heading', { level: 1, name: TITULO })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Guardar en favoritos' })).toBeTruthy()
  })

  it('si el servicio falla, revierte, avisa con role="alert" y el perfil no cambia', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    const usuario = userEvent.setup()
    renderizarEn('/comunidad/recetas/1')

    await usuario.click(await screen.findByRole('button', { name: 'Guardar en favoritos' }))

    expect((await screen.findByRole('alert')).textContent).toMatch(/No pudimos guardar el cambio/)
    expect(screen.getByRole('button', { name: 'Guardar en favoritos' })).toBeTruthy()

    await usuario.click(screen.getByRole('link', { name: /Mi perfil/ }))
    expect(await screen.findByText('Tu colección empieza aquí')).toBeTruthy()
  })

  it('una receta inexistente muestra un estado vacío con enlace de regreso', async () => {
    renderizarEn('/comunidad/recetas/999')

    expect(await screen.findByText('No encontramos esta receta')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Volver a las recetas' })).toBeTruthy()
  })
})
