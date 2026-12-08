<script>
  import { onMount } from 'svelte'
  import { api } from './api.js'
  import { status } from './rotulos.js'

  const filtros = [['', 'Todos'], ...Object.entries(status)]
  let filtro = $state('')
  let casos = $state([])
  let carregando = $state(true)
  let erro = $state('')
  let ultimaConsulta = 0

  onMount(() => carregar())

  async function carregar(novoFiltro = filtro) {
    const numeroConsulta = ++ultimaConsulta
    filtro = novoFiltro
    carregando = true
    erro = ''
    const consulta = filtro ? `?status=${filtro}` : ''

    try {
      const resultado = await api(`/casos-de-uso${consulta}`)
      if (numeroConsulta === ultimaConsulta) casos = resultado
    } catch (falha) {
      if (numeroConsulta === ultimaConsulta) erro = falha.message
    } finally {
      if (numeroConsulta === ultimaConsulta) carregando = false
    }
  }
</script>

<div class="titulo-pagina">
  <div>
    <h1>Casos de Uso</h1>
    <p>Consulte os usos de IA e acompanhe suas revisões.</p>
  </div>
  <a class="botao primario" href="#/casos-de-uso/novo"><span aria-hidden="true">+</span> Novo Caso</a>
</div>

<section class="painel" aria-label="Lista de casos de uso">
  <div class="barra-filtros">
    <span id="rotulo-filtro">Filtrar por status</span>
    <div class="filtros" role="group" aria-labelledby="rotulo-filtro">
      {#each filtros as [valor, rotulo]}
        <button type="button" aria-pressed={filtro === valor} onclick={() => carregar(valor)}>{rotulo}</button>
      {/each}
    </div>
  </div>

  {#if carregando}
    <p class="estado" role="status">Carregando casos de uso…</p>
  {:else if erro}
    <div class="estado">
      <p role="alert">{erro}</p>
      <button type="button" onclick={() => carregar()}>Tentar novamente</button>
    </div>
  {:else if casos.length === 0}
    <p class="estado">{filtro ? 'Nenhum caso de uso com este status.' : 'Nenhum caso de uso cadastrado.'}</p>
  {:else}
    <div class="tabela-rolagem tabela-casos">
      <table>
        <thead>
          <tr><th scope="col">Título</th><th scope="col">Área</th><th scope="col">Ferramenta</th><th scope="col">Status</th></tr>
        </thead>
        <tbody>
          {#each casos as caso (caso.id)}
            <tr>
              <th scope="row"><a class="link-caso" href="#/casos-de-uso/{caso.id}">{caso.titulo}</a></th>
              <td>{caso.areas.nome}</td>
              <td>{caso.ferramentas.nome}</td>
              <td><span class="status" data-status={caso.status}>{status[caso.status] ?? caso.status}</span></td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <ul class="lista-movel">
      {#each casos as caso (caso.id)}
        <li>
          <a class="link-caso" href="#/casos-de-uso/{caso.id}">{caso.titulo}</a>
          <dl class="informacoes">
            <div><dt>Área</dt><dd>{caso.areas.nome}</dd></div>
            <div><dt>Ferramenta</dt><dd>{caso.ferramentas.nome}</dd></div>
          </dl>
          <span class="status" data-status={caso.status}>{status[caso.status] ?? caso.status}</span>
        </li>
      {/each}
    </ul>
  {/if}
</section>
