# Usa Node.js 24 na etapa que compila a aplicação Svelte.
FROM node:24-bookworm-slim AS build

# Define a pasta de trabalho dentro da imagem.
WORKDIR /app

# Copia os arquivos de dependências primeiro, para que o Docker possa reutilizar o cache da instalação.
COPY package.json package-lock.json ./

# Instala as versões do package-lock.json, incluindo o Vite e o Svelte.
RUN npm ci

# Copia a página de entrada da aplicação e a configuração do Vite.
COPY index.html vite.config.js ./
# Copia os componentes, scripts e estilos da aplicação.
COPY src ./src
# Copia os arquivos públicos, como imagens.
COPY public ./public

# Gera os arquivos estáticos da aplicação na pasta dist.
RUN npm run build

# Usa a imagem oficial do Nginx para servir os arquivos gerados.
FROM nginx:alpine AS runtime

# Copia o HTML, o CSS, o JavaScript e as imagens para a pasta pública do Nginx.
COPY --from=build /app/dist /usr/share/nginx/html

# Configura o Nginx para servir o frontend e encaminhar as chamadas de API ao backend.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Documenta a porta interna do Nginx. O Compose publica essa porta como 5173.
EXPOSE 80

# Mantém o Nginx em primeiro plano para que o Docker acompanhe o processo do servidor.
CMD ["nginx", "-g", "daemon off;"]
