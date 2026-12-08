<script>
  import Casos from './Casos.svelte'
  import DetalheCaso from './DetalheCaso.svelte'
  import FormularioCaso from './FormularioCaso.svelte'
  import Cadastro from './Cadastro.svelte'

  const paginas = [
    ['casos-de-uso', 'Casos de Uso'],
    ['areas', 'Áreas'],
    ['ferramentas', 'Ferramentas'],
  ]

  let rota = $state(window.location.hash.slice(2) || 'casos-de-uso')
  let confirmacao = $state(null)
  let dialogoConfirmacao
  let [pagina, item, acao] = $derived(rota.split('/'))

  function atualizarRota() {
    rota = window.location.hash.slice(2) || 'casos-de-uso'
    if (confirmacao?.destino === rota) {
      dialogoConfirmacao.showModal()
    } else {
      confirmacao = null
      dialogoConfirmacao.close()
    }
    window.scrollTo(0, 0)
  }

  function confirmarAcao(mensagem, destino = rota) {
    confirmacao = { mensagem, destino }
    if (destino === rota) {
      dialogoConfirmacao.showModal()
    } else {
      window.location.hash = `/${destino}`
    }
  }

</script>

<svelte:window onhashchange={atualizarRota} />

<header class="topo">
  <div class="limite topo-conteudo">
    <a href="#/casos-de-uso" class="marca" aria-label="Do IT.AI — Casos de Uso">
      <img src="/doitai.png" alt="Do IT.AI" width="48" height="48" />
      <span>Registro de usos de IA</span>
    </a>

    <nav aria-label="Menu principal">
      {#each paginas as [caminho, rotulo]}
        <a href="#/{caminho}" aria-current={pagina === caminho ? 'page' : undefined}>{rotulo}</a>
      {/each}
    </nav>
  </div>
</header>

<main class="limite">
  <!-- A chave reinicia a tela ao navegar para outro item. -->
  {#key rota}
    {#if pagina === 'casos-de-uso'}
      {#if item === 'novo' || acao === 'editar'}
        <FormularioCaso id={acao === 'editar' ? item : undefined} {confirmarAcao} />
      {:else if item}
        <DetalheCaso id={item} {confirmarAcao} />
      {:else}
        <Casos />
      {/if}
    {:else if pagina === 'areas' || pagina === 'ferramentas'}
      <Cadastro tipo={pagina} {item} {confirmarAcao} />
    {:else}
      <h1>Página não encontrada</h1>
      <a href="#/casos-de-uso">Voltar para Casos de Uso</a>
    {/if}
  {/key}
</main>

<dialog
  bind:this={dialogoConfirmacao}
  aria-labelledby="titulo-confirmacao"
  onclose={() => { if (!dialogoConfirmacao.open) confirmacao = null }}
>
  <h2 id="titulo-confirmacao">{confirmacao?.mensagem}</h2>
  <form method="dialog">
    <div class="acoes fim">
      <button class="primario" type="submit">OK</button>
    </div>
  </form>
</dialog>
