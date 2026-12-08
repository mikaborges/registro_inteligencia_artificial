export const status = {
  RASCUNHO: 'Rascunho',
  EM_ANALISE: 'Em análise',
  APROVADO: 'Aprovado',
  REJEITADO: 'Rejeitado',
}

export const tipos = {
  PUBLICA: 'Pública',
  INTERNA: 'Interna',
  PESSOAL: 'Pessoal',
  CONFIDENCIAL: 'Confidencial',
}

export const dataHora = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
})
