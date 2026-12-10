# Define uma base Linux com Node.js 24, compartilhada pela compilação e pela execução.
FROM node:24-bookworm-slim AS base

# Instala o OpenSSL para o Prisma e limpa o cache do apt para reduzir a imagem.
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*

# Define a pasta de trabalho das próximas instruções e do comando de inicialização.
WORKDIR /app

# Abre a etapa que prepara e compila o backend.
FROM base AS build

# Copia primeiro os arquivos de dependências para reaproveitar o cache do Docker quando só o código mudar.
COPY package.json package-lock.json ./

# Instala as versões do package-lock.json, incluindo ferramentas usadas durante a compilação.
RUN npm ci

# Copia o esquema do banco e as migrações.
COPY prisma ./prisma
# Coloca a configuração do Prisma na raiz da aplicação.
COPY prisma7.config.ts ./

# Copia a configuração do NestJS e do compilador TypeScript.
COPY nest-cli.json tsconfig.json tsconfig.build.json ./
# Copia o código-fonte da API.
COPY src ./src

# Gera o cliente Prisma a partir do esquema e compila o TypeScript para a pasta dist.
RUN npm exec -- prisma generate --config prisma7.config.ts && npm run build

# Remove ferramentas de desenvolvimento, mantendo as dependências de execução e o Prisma CLI.
RUN npm prune --omit=dev

# Inicia a imagem final a partir da mesma base Linux.
FROM base AS runtime

# Ativa o modo de produção para a aplicação Node.js.
ENV NODE_ENV=production

# Copia os arquivos que definem os scripts npm, o formato dos módulos e a configuração do Prisma.
COPY --from=build /app/package.json /app/prisma7.config.ts ./
# Copia as dependências usadas em execução.
COPY --from=build /app/node_modules ./node_modules
# Copia a API compilada.
COPY --from=build /app/dist ./dist
# Copia o esquema e as migrações para aplicá-las na inicialização.
COPY --from=build /app/prisma ./prisma

# Executa a aplicação com o usuário sem privilégios fornecido pela imagem do Node.js.
USER node

# Documenta a porta interna em que a API escuta. O Compose publica essa porta.
EXPOSE 3000

# Aplica as migrações pendentes e, se der certo, inicia o Node como processo principal.
CMD ["sh", "-c", "npm run db:migrate && exec node dist/main.js"]
