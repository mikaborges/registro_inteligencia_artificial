import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/svelte'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { api } from './api.js'
import FormularioCaso from './FormularioCaso.svelte'

vi.mock('./api.js', () => ({ api: vi.fn() }))

const entrada = {
  titulo: 'Resumir chamados',
  descricao: 'Agrupar solicitações de atendimento',
  area_id: 3,
  ferramenta_id: 7,
  tipo_informacao: 'INTERNA',
}
const caso = { ...entrada, id: 21, status: 'RASCUNHO' }

async function abrirFormulario({ id, gravar = vi.fn().mockResolvedValue(caso) } = {}) {
  const confirmarAcao = vi.fn()
  api.mockImplementation((caminho, metodo = 'GET', dados) => {
    if (metodo !== 'GET') return gravar(caminho, metodo, dados)
    if (caminho === '/areas') return Promise.resolve([{ id: 3, nome: 'Suporte' }])
    if (caminho === '/ferramentas') return Promise.resolve([{ id: 7, nome: 'Assistente' }])
    if (caminho === '/casos-de-uso/21') return Promise.resolve(caso)
    throw new Error(`Consulta inesperada: ${caminho}`)
  })
  render(FormularioCaso, { id, confirmarAcao })
  const salvar = await screen.findByRole('button', {
    name: id ? 'Salvar alterações' : 'Salvar como rascunho',
  })
  return { formulario: salvar.form, gravar, confirmarAcao }
}

async function preencherNovoCaso({ titulo = entrada.titulo, descricao = entrada.descricao } = {}) {
  await fireEvent.input(screen.getByRole('textbox', { name: 'Título' }), { target: { value: titulo } })
  await fireEvent.input(screen.getByRole('textbox', { name: 'Finalidade' }), { target: { value: descricao } })
  await fireEvent.change(screen.getByRole('combobox', { name: 'Área' }), {
    target: { value: screen.getByRole('option', { name: 'Suporte' }).value },
  })
  await fireEvent.change(screen.getByRole('combobox', { name: 'Ferramenta' }), {
    target: { value: screen.getByRole('option', { name: 'Assistente' }).value },
  })
  await fireEvent.click(screen.getByRole('radio', { name: 'Interna' }))
}

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

describe('FormularioCaso', () => {
  it('cria o caso com os dados selecionados e confirma o rascunho', async () => {
    const { formulario, gravar, confirmarAcao } = await abrirFormulario()
    await preencherNovoCaso({ titulo: `  ${entrada.titulo}  `, descricao: `  ${entrada.descricao}  ` })

    await fireEvent.submit(formulario)

    expect(gravar).toHaveBeenCalledExactlyOnceWith('/casos-de-uso', 'POST', entrada)
    await waitFor(() => {
      expect(confirmarAcao).toHaveBeenCalledExactlyOnceWith('Caso salvo como rascunho.', 'casos-de-uso/21')
    })
  })

  it('carrega os dados existentes e envia a edição do caso correto', async () => {
    const { formulario, gravar, confirmarAcao } = await abrirFormulario({ id: 21 })
    const titulo = screen.getByRole('textbox', { name: 'Título' })
    expect(titulo.value).toBe(entrada.titulo)
    expect(screen.getByRole('textbox', { name: 'Finalidade' }).value).toBe(entrada.descricao)
    expect(screen.getByRole('radio', { name: 'Interna' }).checked).toBe(true)
    await fireEvent.input(titulo, { target: { value: 'Novo título' } })

    await fireEvent.submit(formulario)

    expect(gravar).toHaveBeenCalledExactlyOnceWith('/casos-de-uso/21', 'PATCH', {
      ...entrada,
      titulo: 'Novo título',
    })
    await waitFor(() => {
      expect(confirmarAcao).toHaveBeenCalledExactlyOnceWith('Caso atualizado.', 'casos-de-uso/21')
    })
  })

  it.each([
    ['título', { titulo: '   ' }],
    ['finalidade', { descricao: '   ' }],
  ])('bloqueia envio com %s em branco', async (_campo, valores) => {
    const { formulario, gravar } = await abrirFormulario()
    await preencherNovoCaso(valores)

    await fireEvent.submit(formulario)

    expect((await screen.findByRole('alert')).textContent).toContain('Preencha o título e a finalidade')
    expect(gravar).not.toHaveBeenCalled()
  })

  it('mostra a falha ao salvar e mantém os valores preenchidos', async () => {
    const gravar = vi.fn().mockRejectedValue(new Error('Ferramenta não encontrada'))
    const { formulario, confirmarAcao } = await abrirFormulario({ gravar })
    await preencherNovoCaso()

    await fireEvent.submit(formulario)

    expect((await screen.findByRole('alert')).textContent).toContain('Ferramenta não encontrada')
    expect(screen.getByRole('textbox', { name: 'Título' }).value).toBe(entrada.titulo)
    expect(screen.getByRole('textbox', { name: 'Finalidade' }).value).toBe(entrada.descricao)
    expect(screen.getByRole('radio', { name: 'Interna' }).checked).toBe(true)
    expect(screen.getByRole('combobox', { name: 'Área' }).selectedOptions[0].textContent).toBe('Suporte')
    expect(screen.getByRole('combobox', { name: 'Ferramenta' }).selectedOptions[0].textContent).toBe('Assistente')
    expect(screen.getByRole('button', { name: 'Salvar como rascunho' }).disabled).toBe(false)
    expect(confirmarAcao).not.toHaveBeenCalled()
  })
})
