<script>
  import { onMount } from 'svelte'
  import { api } from './api.js'
  import { dataHora, status, tipos } from './rotulos.js'

  let { id, confirmarAcao } = $props()
  let caso = $state(null)
  let carregando = $state(true)
  let salvando = $state(false)
  let erro = $state('')
  let decisao = $state('')
  let nomeRevisor = $state('')
  let comentario = $state('')
  let dialogo

  let caminho = $derived(`/casos-de-uso/${id}`)

  onMount(() => carregar())

  async function carregar() {
    carregando = true
    erro = ''
    try {
      caso = await api(caminho)
    } catch (falha) {
      erro = falha.message
    } finally {
      carregando = false
    }
  }

  function abrirRevisao(acao) {
    decisao = acao
    nomeRevisor = ''
    comentario = ''
    erro = ''
    dialogo.showModal()
  }

  async function enviar(acao, dados) {
    if (salvando) return
    const rotaAtual = window.location.hash
    salvando = true
    erro = ''
    try {
      caso = await api(`${caminho}/${acao}`, 'POST', dados)
      if (window.location.hash !== rotaAtual || !dialogo?.isConnected) return
      dialogo.close()
      const mensagens = {
        submeter: 'Caso submetido para análise.',
        aprovar: 'Caso aprovado.',
        rejeitar: 'Caso rejeitado.',
      }
      confirmarAcao(mensagens[acao])
    } catch (falha) {
      erro = falha.message
    } finally {
      salvando = false
    }
  }

  function revisar(evento) {
    evento.preventDefault()
    const dados = { nome_revisor: nomeRevisor.trim(), comentario: comentario.trim() }
    if (!dados.nome_revisor || !dados.comentario) {
      erro = 'Preencha o nome do revisor e o comentário.'
      return
    }
    enviar(decisao, dados)
  }

  function fecharRevisao() {
    decisao = ''
    erro = ''
  }
</script>

<a class="voltar" href="#/casos-de-uso">← Casos de Uso</a>

{#if carregando}
  <p role="status">Carregando caso de uso…</p>
{:else if !caso}
  <p class="erro" role="alert">{erro}</p>
  <button type="button" onclick={carregar}>Tentar novamente</button>
{:else}
  <div class="titulo-pagina">
    <h1>{caso.titulo}</h1>
    <span class="status" data-status={caso.status}>{status[caso.status] ?? caso.status}</span>
  </div>
  <div class="detalhe">
    <section class="painel cartao">
      <h2>Informações do caso</h2>
      <dl class="informacoes">
        <div><dt>Área</dt><dd>{caso.areas.nome}</dd></div>
        <div><dt>Ferramenta</dt><dd>{caso.ferramentas.nome}</dd></div>
        <div><dt>Tipo de informação</dt><dd>{tipos[caso.tipo_informacao] ?? caso.tipo_informacao}</dd></div>
        <div class="texto-longo"><dt>Finalidade</dt><dd>{caso.descricao}</dd></div>
      </dl>

      {#if erro && !decisao}
        <p class="erro" role="alert">{erro}</p>
      {/if}
      {#if caso.status === 'RASCUNHO' || caso.status === 'REJEITADO'}
        <div class="acoes">
          <a class="botao" href="#/casos-de-uso/{id}/editar">Editar</a>
          {#if caso.status === 'RASCUNHO'}
            <button class="primario" type="button" disabled={salvando} onclick={() => enviar('submeter')}>
              {salvando ? 'Submetendo…' : 'Submeter para análise'}
            </button>
          {/if}
        </div>
        {#if caso.status === 'REJEITADO'}
          <p class="nota">Edite e salve o caso para submetê-lo novamente.</p>
        {/if}
      {:else if caso.status === 'EM_ANALISE'}
        <div class="acoes">
          <button class="perigo" type="button" disabled={salvando} onclick={() => abrirRevisao('rejeitar')}>Rejeitar</button>
          <button class="primario" type="button" disabled={salvando} onclick={() => abrirRevisao('aprovar')}>Aprovar</button>
        </div>
      {/if}
    </section>

    <section class="painel cartao">
      <h2>Histórico de revisões</h2>
      {#if caso.revisoes_casos_de_uso.length}
        <ol class="historico">
          {#each caso.revisoes_casos_de_uso as revisao (revisao.id)}
            <li>
              <div class="linha-revisao">
                <span class="status" data-status={revisao.status}>{status[revisao.status] ?? revisao.status}</span>
                <time datetime={revisao.data_status}>{dataHora.format(new Date(revisao.data_status))}</time>
              </div>
              <dl>
                <dt>Nome do revisor</dt>
                <dd>{revisao.nome_revisor}</dd>
                <dt>Comentário</dt>
                <dd class="texto-longo">{revisao.comentario}</dd>
              </dl>
            </li>
          {/each}
        </ol>
      {:else}
        <p class="nota">Nenhuma decisão registrada.</p>
      {/if}
    </section>
  </div>
{/if}

<dialog
  bind:this={dialogo}
  aria-labelledby="titulo-revisao"
  onclose={fecharRevisao}
  oncancel={(evento) => { if (salvando) evento.preventDefault() }}
>
  <h2 id="titulo-revisao">{decisao === 'aprovar' ? 'Aprovar caso de uso' : 'Rejeitar caso de uso'}</h2>
  <form onsubmit={revisar}>
    <label>Nome do revisor <span aria-hidden="true">*</span>
      <input type="text" bind:value={nomeRevisor} required maxlength="150" />
    </label>
    <label>Comentário <span aria-hidden="true">*</span>
      <textarea bind:value={comentario} required rows="4"></textarea>
    </label>
    {#if erro && decisao}
      <p class="erro" role="alert">{erro}</p>
    {/if}
    <div class="acoes fim">
      <button type="button" disabled={salvando} onclick={() => dialogo.close()}>Cancelar</button>
      <button class={decisao === 'aprovar' ? 'primario' : 'rejeitar'} type="submit" disabled={salvando}>
        {salvando ? 'Registrando…' : decisao === 'aprovar' ? 'Confirmar aprovação' : 'Confirmar rejeição'}
      </button>
    </div>
  </form>
</dialog>
