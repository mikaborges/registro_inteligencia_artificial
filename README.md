# Registro de usos de IA

Aplicação web para registrar como as áreas de uma empresa usam ferramentas de inteligência artificial e acompanhar a revisão interna de cada caso.

## Como iniciar com Docker Compose

**Pré-requisitos.** Docker com o plugin Docker Compose (incluído no Docker Desktop), Docker em execução e as portas locais `5173`, `3000` e `5432` livres. No Windows, use o Git Bash, incluído no Git para Windows, para executar os comandos deste README. A primeira execução precisa de internet para baixar as imagens e as dependências. O Compose já fornece a configuração do banco para a execução em contêineres.

1. Abra o Git Bash na pasta do projeto, onde está o arquivo [docker-compose.yml](docker-compose.yml).
2. Construa as imagens e inicie os serviços em segundo plano.

   ```bash
   docker compose up --build -d
   ```

3. Confira se os três serviços aparecem em execução. Aguarde até que `postgres` e `backend` apareçam como `healthy`. O frontend inicia depois que a API estiver pronta.

   ```bash
   docker compose ps --all
   ```

4. Abra a interface em [http://localhost:5173](http://localhost:5173). O banco começa vazio na primeira execução. Cadastre uma **Área** e uma **Ferramenta** pelo menu e depois crie um caso em **Casos de Uso**, selecionando os dois cadastros. No detalhe do caso, submeta o rascunho e registre uma aprovação ou rejeição para ver a decisão no histórico.

| Serviço | Acesso local |
| --- | --- |
| Frontend | [http://localhost:5173](http://localhost:5173) |
| API NestJS | [http://localhost:3000/casos-de-uso](http://localhost:3000/casos-de-uso) para consultar os casos |
| PostgreSQL | `localhost:5432` |

Se algum serviço parar durante a inicialização, consulte os logs.

```bash
docker compose logs --tail=100 postgres backend frontend
```

Para encerrar a aplicação, execute `docker compose down`. O volume `pgdata` mantém os registros, inclusive o histórico de revisões, para a próxima execução. Para preservar os dados, mantenha o volume ao desligar os serviços.

## Planejamento e regras de negócio

Organizei o planejamento em anotações pontuais. Desenhei um diagrama de estados para visualizar o caminho da criação até a decisão e o que acontece quando um caso rejeitado precisa voltar para análise. Também anotei quais ações ficam disponíveis em cada status, como permitir a edição somente em rascunho ou após uma rejeição.

```mermaid
stateDiagram-v2
    state "Rascunho" as RASCUNHO
    state "Em análise" as EM_ANALISE
    state "Aprovado" as APROVADO
    state "Rejeitado" as REJEITADO

    [*] --> RASCUNHO: Criar caso
    RASCUNHO --> RASCUNHO: Editar
    RASCUNHO --> EM_ANALISE: Submeter
    EM_ANALISE --> APROVADO: Aprovar
    EM_ANALISE --> REJEITADO: Rejeitar
    REJEITADO --> RASCUNHO: Editar e salvar
```

- Para criar um caso, informe título, descrição, uma área e uma ferramenta já cadastradas, além do tipo de informação (pública, interna, pessoal ou confidencial). O caso começa em `RASCUNHO`.
- Só casos em `RASCUNHO` podem ser submetidos. Só casos em `EM_ANALISE` podem receber uma decisão.
- Uma aprovação ou rejeição exige nome do revisor e comentário. O backend atualiza o status e grava a decisão com data e hora na mesma operação. O detalhe do caso exibe as decisões anteriores em ordem cronológica.
- A edição é permitida em `RASCUNHO` e `REJEITADO`. Ao salvar a edição de um caso rejeitado, ele volta a `RASCUNHO`, conserva as revisões anteriores e pode ser submetido novamente. Casos aprovados ficam disponíveis para consulta.
- O cadastro de ferramentas serve para associá-las aos casos de uso, sem integração com serviços de IA.

## Estrutura do projeto

- **Backend.** A API REST em NestJS e TypeScript organiza áreas, ferramentas e casos de uso em módulos. Os controllers recebem as requisições, os DTOs validam os dados de entrada e os services aplicam as regras de negócio. O módulo Prisma centraliza a conexão com o PostgreSQL. [Código do backend](backend-casos-ia/src)
- **Frontend.** Os componentes Svelte organizam o menu, as telas de cadastro e o fluxo de revisão. O Vite compila os arquivos e o Nginx os serve no Docker e encaminha as chamadas de `/api/` para a API NestJS. [Código do frontend](frontend-casos-ia/src)
- **Banco de dados.** O PostgreSQL guarda os cadastros e o histórico. As chaves estrangeiras ligam cada caso a uma área e a uma ferramenta, e cada revisão ao seu caso. O banco também restringe os status e tipos de informação aceitos e tem um índice para a consulta por status. [Schema Prisma](backend-casos-ia/prisma/schema.prisma) · [Migração SQL](backend-casos-ia/prisma/migrations/0_init/migration.sql)

### Onde encontrar cada ação na interface

O menu no topo dá acesso a **Casos de Uso**, **Áreas** e **Ferramentas**.

- **Casos de Uso** é a tela inicial. O botão **Novo Caso** fica junto ao título da página e abre o formulário de cadastro. Os filtros por status ficam acima da lista, que mostra título, área, ferramenta e status de cada caso. Clique no título de um caso para abrir o detalhe.
- **Detalhe do caso** mostra o título e o status no topo. Os botões **Editar**, **Submeter para análise**, **Aprovar** e **Rejeitar** aparecem no painel **Informações do caso** conforme o status. Aprovar ou rejeitar abre um formulário para informar o nome do revisor e o comentário. O painel **Histórico de revisões** fica ao lado das informações em telas largas e abaixo delas em telas estreitas.
- **Áreas** e **Ferramentas** exibem seus respectivos cadastros. Use **Nova Área** ou **Nova Ferramenta** para criar um registro, ou **Editar** na lista para atualizar um cadastro existente.

### Diagrama do banco de dados

```mermaid
erDiagram
    areas ||--o{ casos_de_uso : "é responsável por"
    ferramentas ||--o{ casos_de_uso : "é usada em"
    casos_de_uso ||--o{ revisoes_casos_de_uso : "tem"

    areas {
        integer id PK
        varchar(150) nome
        text descricao "opcional"
    }

    ferramentas {
        integer id PK
        varchar(150) nome
        varchar(150) fornecedor "opcional"
        text descricao "opcional"
    }

    casos_de_uso {
        integer id PK
        varchar(200) titulo
        text descricao
        integer area_id FK
        integer ferramenta_id FK
        varchar(20) tipo_informacao
        varchar(20) status
    }

    revisoes_casos_de_uso {
        integer id PK
        integer caso_de_uso_id FK
        timestamp data_status
        varchar(20) status
        varchar(150) nome_revisor
        text comentario
    }
```

### Migrações do banco

O projeto usa **Prisma Migrate** para versionar o esquema do banco. A migração inicial `0_init` cria as quatro tabelas, as chaves estrangeiras, as restrições de valores e o índice de status. [Diretório de migrações](backend-casos-ia/prisma/migrations)

Na primeira execução, o serviço PostgreSQL inicializa o banco `registro_uso_ia`. Assim que o PostgreSQL estiver pronto, o contêiner do backend executa `npm run db:migrate`, que usa `prisma migrate deploy --config prisma7.config.ts` para aplicar as migrações pendentes antes de iniciar a API. O mesmo comando de inicialização pelo Compose cuida desse processo nos próximos usos, reaproveitando o volume existente.

## Executar os testes unitários

Para executar os testes localmente, use Node.js 24 (a mesma versão dos Dockerfiles) e npm. As duas suítes usam Vitest. O backend simula o acesso ao banco e o frontend simula as respostas da API, então os contêineres podem ficar desligados.

### Backend

No Git Bash, a partir da raiz do projeto, instale as dependências, gere o cliente Prisma local e execute os testes.

```bash
cd backend-casos-ia
npm ci
npx prisma generate --config prisma7.config.ts
npm test
```

### Frontend

Abra outra janela do Git Bash na raiz do projeto, instale as dependências e execute os testes.

```bash
cd frontend-casos-ia
npm ci
npm test
```

Execute `npm run test:watch` na pasta do backend ou do frontend para repetir os testes conforme você salva alterações.

## Uso de LLMs e ferramentas de apoio

- Fiz os endpoints de Ferramentas para entender como o NestJS funciona e como usá-lo no projeto.
- Pedi ao Codex que implementasse as entidades de Casos de Uso e Áreas seguindo o padrão que eu havia feito em Ferramentas. Depois, revisei as implementações e adaptei trechos para deixar o código mais fácil de entender.
- No frontend, escrevi um prompt para orientar a criação da interface, descrevendo cada tela, os elementos que ela deveria conter e como eu queria os botões, as cores e a imagem.
- Pedi ajuda ao Codex para executar os testes unitários do backend e do frontend e testar a cada funcionalidade do projeto que eu fiz (chamando os endpoints do backend e testando as telas do frontend). Após o codex testar tudo, fiz testes manuais.

## Fontes de estudo

- [Aprenda Docker Compose em 15 minutos | Tutorial Docker Compose](https://www.youtube.com/watch?v=D_ha0g9yS2E)
- [Curso Intensivo de Svelte – Aprenda SvelteJS em 1 Vídeo](https://www.youtube.com/watch?v=SVNTizLyuvo)
- [O que é NestJS? – Alura](https://www.alura.com.br/artigos/o-que-e-nestjs)
- [curso.dev](https://curso.dev/)
