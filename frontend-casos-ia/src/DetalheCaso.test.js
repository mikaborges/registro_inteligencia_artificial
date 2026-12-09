import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/svelte'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { api } from './api.js'
import DetalheCaso from './DetalheCaso.svelte'

vi.mock('./api.js', () => ({ api: vi.fn() }))

const caminho = '/casos-de-uso/21'
const dadosCaso = {
  id: 21,
  titulo: 'Resumir chamados',
  descricao: 'Agrupar solicitações de atendimento',
  areas: { id: 3, nome: 'Suporte' },
  ferramentas: { id: 7, nome: 'Assistente' },
  tipo_informacao: 'INTERNA',
}
const revisoes = [
  {
    id: 1, status: 'REJEITADO', nome_revisor: 'Beatriz',
    comentario: 'Detalhar a finalidade.', data_status: '2026-11-30T15:00:00Z',
  },
  {
    id: 2, status: 'APROVADO', nome_revisor: 'Ana',
    comentario: 'Análise concluída.', data_status: '2026-12-01T15:00:00Z',
  },
]
const acoes = [
  { nome: 'Editar', papel: 'link' },
  { nome: 'Submeter para análise', papel: 'button' },
  { nome: 'Aprovar', papel: 'button' },
  { nome: 'Rejeitar', papel: 'button' },
]

async function abrirDetalhe(status, historico = []) {
  const confirmarAcao = vi.fn()
  api.mockResolvedValueOnce({ ...dadosCaso, status, revisoes_casos_de_uso: historico })
  const { container } = render(DetalheCaso, { id: dadosCaso.id, confirmarAcao })
  const dialogo = container.querySelector('dialog')
  // O jsdom expõe o elemento, mas não implementa os métodos de diálogo.
  dialogo.showModal = () => {
    dialogo.open = true
  }
  dialogo.close = () => {
    if (!dialogo.open) return
    dialogo.open = false
    dialogo.dispatchEvent(new Event('close'))
  }
  await screen.findByRole('heading', { name: dadosCaso.titulo })
  return confirmarAcao
}

async function preencherRevisao(acao, { nome, comentario }) {
  await fireEvent.click(screen.getByRole('button', { name: acao }))
  const dialogo = await screen.findByRole('dialog')
  const campos = within(dialogo)
  await fireEvent.input(campos.getByRole('textbox', { name: 'Nome do revisor' }), {
    target: { value: nome },
  })
  await fireEvent.input(campos.getByRole('textbox', { name: 'Comentário' }), {
    target: { value: comentario },
  })
  return dialogo
}

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

describe('DetalheCaso', () => {
  it('exibe os dados do caso e duas decisões completas no histórico', async () => {
    await abrirDetalhe('APROVADO', revisoes)

    for (const texto of ['Suporte', 'Assistente', 'Interna', dadosCaso.descricao]) {
      expect(screen.getByText(texto)).toBeTruthy()
    }
    const itens = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(itens).toHaveLength(2)
    for (const [indice, rotulo] of ['Rejeitado', 'Aprovado'].entries()) {
      const item = itens[indice]
      const revisao = revisoes[indice]
      expect(within(item).getByText(rotulo)).toBeTruthy()
      expect(within(item).getByText(revisao.nome_revisor)).toBeTruthy()
      expect(within(item).getByText(revisao.comentario)).toBeTruthy()
      const data = within(item).getByRole('time')
      expect(data.getAttribute('datetime')).toBe(revisao.data_status)
      expect(data.textContent.trim()).not.toBe('')
    }
  })

  it.each([
    ['RASCUNHO', ['Editar', 'Submeter para análise']],
    ['EM_ANALISE', ['Aprovar', 'Rejeitar']],
    ['REJEITADO', ['Editar']],
    ['APROVADO', []],
  ])('mostra somente as ações permitidas em %s', async (status, disponiveis) => {
    await abrirDetalhe(status)

    for (const { nome, papel } of acoes) {
      expect(Boolean(screen.queryByRole(papel, { name: nome }))).toBe(disponiveis.includes(nome))
    }
  })

  it('submete o caso sem corpo e mostra o estado Em análise', async () => {
    const confirmarAcao = await abrirDetalhe('RASCUNHO')
    api.mockResolvedValueOnce({ ...dadosCaso, status: 'EM_ANALISE', revisoes_casos_de_uso: [] })

    await fireEvent.click(screen.getByRole('button', { name: 'Submeter para análise' }))

    expect(api).toHaveBeenNthCalledWith(2, `${caminho}/submeter`, 'POST', undefined)
    expect(await screen.findByText('Em análise')).toBeTruthy()
    await waitFor(() => {
      expect(confirmarAcao).toHaveBeenCalledExactlyOnceWith('Caso submetido para análise.')
    })
  })

  it.each([
    ['Aprovar', {
      endpoint: 'aprovar', botao: 'Confirmar aprovação', status: 'APROVADO', mensagem: 'Caso aprovado.',
    }],
    ['Rejeitar', {
      endpoint: 'rejeitar', botao: 'Confirmar rejeição', status: 'REJEITADO', mensagem: 'Caso rejeitado.',
    }],
  ])('envia a decisão de %s e mostra a nova revisão', async (acao, { endpoint, botao, status, mensagem }) => {
    const confirmarAcao = await abrirDetalhe('EM_ANALISE')
    const revisao = { ...revisoes[1], status }
    api.mockResolvedValueOnce({ ...dadosCaso, status, revisoes_casos_de_uso: [revisao] })
    const dialogo = await preencherRevisao(acao, { nome: '  Ana  ', comentario: '  Análise concluída.  ' })

    await fireEvent.click(within(dialogo).getByRole('button', { name: botao }))

    expect(api).toHaveBeenNthCalledWith(2, `${caminho}/${endpoint}`, 'POST', {
      nome_revisor: 'Ana',
      comentario: 'Análise concluída.',
    })
    const historico = await screen.findByRole('list')
    expect(within(historico).getByText('Ana')).toBeTruthy()
    expect(within(historico).getByText('Análise concluída.')).toBeTruthy()
    await waitFor(() => {
      expect(dialogo.open).toBe(false)
      expect(confirmarAcao).toHaveBeenCalledExactlyOnceWith(mensagem)
    })
  })

  it.each([
    ['nome do revisor', { nome: '   ', comentario: 'Análise concluída.' }],
    ['comentário', { nome: 'Ana', comentario: '   ' }],
  ])('bloqueia decisão com %s em branco', async (_campo, { nome, comentario }) => {
    await abrirDetalhe('EM_ANALISE')
    const dialogo = await preencherRevisao('Aprovar', { nome, comentario })

    await fireEvent.click(within(dialogo).getByRole('button', { name: 'Confirmar aprovação' }))

    expect((await within(dialogo).findByRole('alert')).textContent).toContain('Preencha o nome do revisor e o comentário.')
    expect(api).toHaveBeenCalledExactlyOnceWith(caminho)
  })
})
