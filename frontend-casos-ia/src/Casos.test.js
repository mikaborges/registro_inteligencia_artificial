import { cleanup, fireEvent, render, screen, within } from '@testing-library/svelte'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { api } from './api.js'
import Casos from './Casos.svelte'

vi.mock('./api.js', () => ({ api: vi.fn() }))

const caso = {
  id: 21,
  titulo: 'Resumir chamados',
  areas: { id: 3, nome: 'Suporte' },
  ferramentas: { id: 7, nome: 'Assistente' },
  status: 'RASCUNHO',
}

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

describe('Casos', () => {
  it('consulta sem filtro e mostra título, área, ferramenta e status', async () => {
    api.mockResolvedValueOnce([caso])
    render(Casos)

    const tabela = within(await screen.findByRole('table'))
    const link = tabela.getByRole('link', { name: caso.titulo })
    expect(link.getAttribute('href')).toBe('#/casos-de-uso/21')
    expect(tabela.getByRole('cell', { name: 'Suporte' })).toBeTruthy()
    expect(tabela.getByRole('cell', { name: 'Assistente' })).toBeTruthy()
    expect(tabela.getByRole('cell', { name: 'Rascunho' })).toBeTruthy()
    expect(api).toHaveBeenCalledExactlyOnceWith('/casos-de-uso')
    expect(screen.getByRole('button', { name: 'Todos' }).getAttribute('aria-pressed')).toBe('true')
  })

  it('envia o filtro selecionado e atualiza os resultados', async () => {
    api.mockResolvedValueOnce([caso]).mockResolvedValueOnce([
      { ...caso, id: 22, titulo: 'Classificar solicitações', status: 'APROVADO' },
    ])
    render(Casos)
    await screen.findByRole('table')

    const filtro = screen.getByRole('button', { name: 'Aprovado' })
    await fireEvent.click(filtro)

    const tabela = within(await screen.findByRole('table'))
    expect(await tabela.findByRole('link', { name: 'Classificar solicitações' })).toBeTruthy()
    expect(tabela.queryByRole('link', { name: caso.titulo })).toBeNull()
    expect(filtro.getAttribute('aria-pressed')).toBe('true')
    expect(api).toHaveBeenNthCalledWith(2, '/casos-de-uso?status=APROVADO')
  })
})
