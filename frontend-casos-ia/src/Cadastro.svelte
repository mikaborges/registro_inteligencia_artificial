<script>
  import { onMount } from 'svelte'
  import { api } from './api.js'

  let { tipo, item, confirmarAcao } = $props()

  let ferramenta = $derived(tipo === 'ferramentas')
  let tituloLista = $derived(ferramenta ? 'Ferramentas' : 'Áreas')
  let nova = $derived(ferramenta ? 'Nova Ferramenta' : 'Nova Área')
  let editar = $derived(ferramenta ? 'Editar ferramenta' : 'Editar área')
  let caminho = $derived(`/${tipo}`)
  let id = $derived(item && item !== 'novo' ? item : undefined)
  let caminhoItem = $derived(id ? `${caminho}/${id}` : caminho)

  let registros = $state([])
  let nome = $state('')
  let fornecedor = $state('')
  let descricao = $state('')
  let carregando = $state(true)
  let carregado = $state(false)
  let salvando = $state(false)
  let erro = $state('')

  onMount(() => carregar())

  async function carregar() {
    carregando = true
    erro = ''
    try {
      if (id) {
        const registro = await api(caminhoItem)
        nome = registro.nome
        fornecedor = registro.fornecedor ?? ''
        descricao = registro.descricao ?? ''
      } else if (!item) {
        registros = await api(caminho)
      }
      carregado = true
    } catch (falha) {
      erro = falha.message
    } finally {
      carregando = false
    }
  }

  async function salvar(evento) {
    evento.preventDefault()
    if (salvando) return
    erro = ''

    const dados = { nome: nome.trim(), descricao: descricao.trim() || null }
    if (ferramenta) dados.fornecedor = fornecedor.trim() || null
    if (!dados.nome) {
      erro = 'Preencha o nome.'
      return
    }

    const rotaAtual = window.location.hash
    salvando = true
    try {
      await api(caminhoItem, id ? 'PATCH' : 'POST', dados)
      if (window.location.hash === rotaAtual) {
        const entidade = ferramenta ? 'Ferramenta' : 'Área'
        confirmarAcao(`${entidade} ${id ? 'atualizada' : 'cadastrada'}.`, tipo)
      }
    } catch (falha) {
      erro = falha.message
    } finally {
      salvando = false
    }
  }
</script>

{#if item}
  <a class="voltar" href="#{caminho}">← {tituloLista}</a>
{/if}

<div class="titulo-pagina">
  <div>
    <h1>{item ? (id ? editar : nova) : tituloLista}</h1>
    {#if !item}
      <p>{ferramenta ? 'Gerencie as ferramentas de IA usadas pela empresa.' : 'Gerencie as áreas responsáveis pelos casos de uso.'}</p>
    {/if}
  </div>
  {#if !item}
    <a class="botao primario" href="#{caminho}/novo"><span aria-hidden="true">+</span> {nova}</a>
  {/if}
</div>

{#if !carregado}
  <section class="painel estado">
    {#if carregando}
      <p role="status">Carregando…</p>
    {:else}
      <p role="alert">{erro}</p>
      <button type="button" onclick={carregar}>Tentar novamente</button>
    {/if}
  </section>
{:else if item}
  <section class="painel cartao formulario">
    <form onsubmit={salvar}>
      <label>Nome <span aria-hidden="true">*</span>
        <input bind:value={nome} required maxlength="150" placeholder={ferramenta ? 'Ex.: ChatGPT' : 'Ex.: Atendimento'} />
      </label>
      {#if ferramenta}
        <label>Fornecedor <span class="opcional">(opcional)</span>
          <input bind:value={fornecedor} maxlength="150" placeholder="Ex.: OpenAI" />
        </label>
      {/if}
      <label>Descrição <span class="opcional">(opcional)</span>
        <textarea bind:value={descricao} rows="4"></textarea>
      </label>
      {#if erro}
        <p class="erro" role="alert">{erro}</p>
      {/if}
      <div class="acoes fim">
        <a class="botao" href="#{caminho}">Cancelar</a>
        <button class="primario" type="submit" disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar'}</button>
      </div>
    </form>
  </section>
{:else}
  <section class="painel" aria-label={tituloLista}>
    {#if registros.length === 0}
      <p class="estado">{ferramenta ? 'Nenhuma ferramenta cadastrada.' : 'Nenhuma área cadastrada.'}</p>
    {:else}
      <div class="tabela-rolagem">
        <table>
          <thead>
            <tr>
              <th scope="col">Nome</th>
              {#if ferramenta}<th scope="col">Fornecedor</th>{/if}
              <th scope="col">Descrição</th>
              <th scope="col" class="coluna-acao">Ações</th>
            </tr>
          </thead>
          <tbody>
            {#each registros as registro (registro.id)}
              <tr>
                <th scope="row">{registro.nome}</th>
                {#if ferramenta}<td>{registro.fornecedor || '—'}</td>{/if}
                <td class="texto-longo">{registro.descricao || '—'}</td>
                <td class="coluna-acao">
                  <a class="botao" href="#{caminho}/{registro.id}" aria-label="Editar {registro.nome}">Editar</a>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </section>
{/if}
