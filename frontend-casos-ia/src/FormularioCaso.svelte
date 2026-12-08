<script>
  import { onMount } from 'svelte'
  import { api } from './api.js'
  import { tipos } from './rotulos.js'

  let { id, confirmarAcao } = $props()
  let formulario = $state({
    titulo: '',
    descricao: '',
    area_id: undefined,
    ferramenta_id: undefined,
    tipo_informacao: '',
  })
  let areas = $state([])
  let ferramentas = $state([])
  let carregando = $state(true)
  let podeEditar = $state(false)
  let rejeitado = $state(false)
  let salvando = $state(false)
  let erro = $state('')
  let voltar = $derived(id ? `#/casos-de-uso/${id}` : '#/casos-de-uso')

  onMount(() => carregar())

  async function carregar() {
    carregando = true
    erro = ''
    try {
      const [listaAreas, listaFerramentas, caso] = await Promise.all([
        api('/areas'),
        api('/ferramentas'),
        id ? api(`/casos-de-uso/${id}`) : null,
      ])
      areas = listaAreas
      ferramentas = listaFerramentas

      if (caso) {
        rejeitado = caso.status === 'REJEITADO'
        if (caso.status !== 'RASCUNHO' && !rejeitado) {
          erro = 'Somente casos em rascunho ou rejeitados podem ser editados.'
          return
        }
        formulario = {
          titulo: caso.titulo,
          descricao: caso.descricao,
          area_id: caso.area_id,
          ferramenta_id: caso.ferramenta_id,
          tipo_informacao: caso.tipo_informacao,
        }
      }
      podeEditar = true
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

    const dados = {
      ...formulario,
      titulo: formulario.titulo.trim(),
      descricao: formulario.descricao.trim(),
    }

    if (!dados.titulo || !dados.descricao) {
      erro = 'Preencha o título e a finalidade do caso.'
      return
    }

    const rotaAtual = window.location.hash
    salvando = true
    try {
      const caso = await api(id ? `/casos-de-uso/${id}` : '/casos-de-uso', id ? 'PATCH' : 'POST', dados)
      if (window.location.hash === rotaAtual) {
        const mensagem = !id ? 'Caso salvo como rascunho.' : rejeitado ? 'Caso atualizado e salvo como rascunho.' : 'Caso atualizado.'
        confirmarAcao(mensagem, `casos-de-uso/${caso.id}`)
      }
    } catch (falha) {
      erro = falha.message
    } finally {
      salvando = false
    }
  }
</script>

<a class="voltar" href={voltar}>← {id ? 'Voltar ao caso' : 'Casos de Uso'}</a>
<div class="titulo-pagina">
  <div>
    <h1>{id ? 'Editar caso de uso' : 'Novo caso de uso'}</h1>
    <p>{rejeitado ? 'Ao salvar, o caso volta para Rascunho e poderá ser submetido novamente.' : 'Informe como a ferramenta de IA é utilizada.'}</p>
  </div>
</div>

<section class="painel cartao formulario">
  {#if carregando}
    <p role="status">Carregando formulário…</p>
  {/if}
  {#if erro}
    <p class="erro" role="alert">{erro}</p>
  {/if}
  {#if podeEditar}
    {#if !areas.length || !ferramentas.length}
      <p class="nota">
        Para salvar um caso, cadastre primeiro {#if !areas.length}<a href="#/areas/novo">uma área</a>{/if}{#if !areas.length && !ferramentas.length} e {/if}{#if !ferramentas.length}<a href="#/ferramentas/novo">uma ferramenta</a>{/if}.
      </p>
    {/if}
    <form onsubmit={salvar}>
      <label>Título <span aria-hidden="true">*</span>
        <input bind:value={formulario.titulo} required maxlength="200" placeholder="Ex.: Resumir solicitações de atendimento" />
      </label>
      <div class="campos-lado-a-lado">
        <label>Área <span aria-hidden="true">*</span>
          <select bind:value={formulario.area_id} required>
            <option value={undefined} disabled>Selecione uma área</option>
            {#each areas as area (area.id)}
              <option value={area.id}>{area.nome}</option>
            {/each}
          </select>
        </label>
        <label>Ferramenta <span aria-hidden="true">*</span>
          <select bind:value={formulario.ferramenta_id} required>
            <option value={undefined} disabled>Selecione uma ferramenta</option>
            {#each ferramentas as ferramenta (ferramenta.id)}
              <option value={ferramenta.id}>{ferramenta.nome}</option>
            {/each}
          </select>
        </label>
      </div>
      <label>Finalidade <span aria-hidden="true">*</span>
        <textarea bind:value={formulario.descricao} required rows="4" placeholder="Descreva para que a IA é usada"></textarea>
      </label>
      <fieldset>
        <legend>Tipo de informação <span aria-hidden="true">*</span></legend>
        <div class="radios">
          {#each Object.entries(tipos) as [valor, rotulo]}
            <label><input type="radio" name="tipo" bind:group={formulario.tipo_informacao} value={valor} required /> {rotulo}</label>
          {/each}
        </div>
      </fieldset>
      <div class="acoes fim">
        <a class="botao" href={voltar}>Cancelar</a>
        <button class="primario" type="submit" disabled={salvando || !areas.length || !ferramentas.length}>
          {salvando ? 'Salvando…' : id ? 'Salvar alterações' : 'Salvar como rascunho'}
        </button>
      </div>
    </form>
  {:else if erro}
    <a class="botao" href={voltar}>Voltar</a>
  {/if}
</section>
