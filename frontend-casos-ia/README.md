# Registro de usos de IA

Front-end em Svelte 5, JavaScript e CSS. A aplicação cadastra áreas, ferramentas e casos de uso e consulta o histórico de decisões na API NestJS.

## Executar no Windows

Use Node.js 22.12 ou superior na linha 22, com npm. O front-end precisa que o backend e o banco estejam em execução. Por padrão, a API deve estar em `http://127.0.0.1:3000`.

Na pasta `frontend-casos-ia`, rode:

```powershell
npm.cmd install
npm.cmd run dev
```

Acesse [http://localhost:5173](http://localhost:5173). Para conferir a compilação, rode `npm.cmd run build`. Para abrir a compilação localmente, rode `npm.cmd run preview` e acesse [http://localhost:4173](http://localhost:4173).

Se o backend estiver em outra porta, copie `.env.example` para `.env.local`, ajuste `BACKEND_URL` e reinicie o Vite. O Vite encaminha as chamadas de `/api` ao NestJS durante o desenvolvimento e a prévia. Em uma hospedagem estática, configure o servidor para fazer o mesmo encaminhamento, removendo o prefixo `/api`.

## Preparar o backend local

Se o backend já estiver rodando com um banco configurado, prossiga direto para o front-end. Para um ambiente novo de desenvolvimento, na raiz do repositório, rode `docker compose up -d postgres`. Na pasta `backend-casos-ia`, copie `.env.example` para `.env` e preencha a variável `DATABASE_URL` com a conexão do PostgreSQL configurado no Compose.

Na pasta do backend, use os comandos abaixo para preparar um banco de desenvolvimento vazio e iniciar a API.

```powershell
npm.cmd ci
npx.cmd prisma generate --config prisma7.config.ts
npx.cmd prisma db push --config prisma7.config.ts
npm.cmd run start:dev
```

## Onde começar a ler

| Arquivo | O que faz |
| --- | --- |
| `src/App.svelte` | Exibe o cabeçalho e escolhe a tela a partir do trecho da URL depois de `#`. |
| `src/Casos.svelte` | Lista e filtra os casos de uso. |
| `src/FormularioCaso.svelte` | Cadastra ou edita um caso. |
| `src/DetalheCaso.svelte` | Exibe detalhes, envia o caso para análise e registra decisões. |
| `src/Cadastro.svelte` | Usa a mesma tela de listagem e formulário para áreas e ferramentas. |
| `src/api.js` | Usa `fetch` para chamar a API e apresenta as mensagens de erro. |
| `src/app.css` | Define a paleta, as tabelas, os formulários e o layout responsivo. |

Em um arquivo `.svelte`, o bloco `<script>` contém a lógica e o HTML abaixo descreve a tela. `$state` guarda valores que mudam na interface, `$derived` calcula valores a partir de outros e `bind:value` liga um campo ao JavaScript.

## Fluxo de revisão

Crie uma área e uma ferramenta antes de cadastrar o primeiro caso. Um caso novo fica em **Rascunho** até ser submetido. Em **Em análise**, a aprovação ou rejeição exige nome e comentário. Para reenviar um caso rejeitado, edite e salve para voltar a **Rascunho**, depois use **Submeter para análise**. O histórico apresenta as decisões que a API retorna, com data, nome e comentário.

## Uso de IA

O Codex foi usado para ler o protótipo e o documento de requisitos, conferir o contrato da API, implementar o front-end e verificar os fluxos no navegador. A implementação usa as rotas encontradas no código do backend e a paleta e o logotipo do [site da Do IT.AI](https://doitai.com.br/).
