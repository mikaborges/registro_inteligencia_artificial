export async function api(caminho, metodo = 'GET', dados) {
  const opcoes = { method: metodo }

  if (dados !== undefined) {
    opcoes.headers = { 'Content-Type': 'application/json' }
    opcoes.body = JSON.stringify(dados)
  }

  const resposta = await fetch(`/api${caminho}`, opcoes).catch(() => {
    throw new Error('Não foi possível conectar à API. Verifique se o backend está em execução.')
  })

  const conteudo = await resposta.json().catch(() => null)

  if (resposta.status >= 500) {
    throw new Error('O servidor não conseguiu concluir a operação. Verifique o backend e o banco de dados.')
  }

  if (!resposta.ok) {
    const mensagem = conteudo?.message
    throw new Error(Array.isArray(mensagem) ? mensagem.join(' ') : mensagem || 'Não foi possível concluir a operação.')
  }

  if (conteudo === null) {
    throw new Error('A API retornou uma resposta inesperada.')
  }

  return conteudo
}
