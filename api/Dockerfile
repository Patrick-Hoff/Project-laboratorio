# ------------------------------------------------------------
# 1) IMAGEM BASE
# Toda imagem começa a partir de outra. Aqui usamos a imagem oficial
# do Node 22 na variante "alpine" (Linux minimalista, ~50MB).
# Fixar a versão (22) evita que o build quebre quando sair um Node novo.
# ------------------------------------------------------------
FROM node:22-alpine

# ------------------------------------------------------------
# 2) PASTA DE TRABALHO
# Cria (se não existir) e entra na pasta /app dentro do container.
# Todos os comandos seguintes (COPY, RUN, CMD) acontecem aqui.
# ------------------------------------------------------------
WORKDIR /app

# ------------------------------------------------------------
# 3) DEPENDÊNCIAS PRIMEIRO (truque de cache)
# O Docker monta a imagem em "camadas" e reaproveita as que não mudaram.
# Copiando só o package*.json antes do resto do código, o "npm ci"
# só roda de novo quando as dependências mudarem — e não a cada
# alteração em um controller.
# ------------------------------------------------------------
COPY package*.json ./

# "npm ci" instala exatamente o que está no package-lock.json.
# "--omit=dev" pula as devDependencies (não precisamos delas em produção).
RUN npm ci --omit=dev

# ------------------------------------------------------------
# 4) CÓDIGO DA APLICAÇÃO
# Copia o restante dos arquivos. O que estiver no .dockerignore
# (node_modules, .env, etc.) fica de fora.
# ------------------------------------------------------------
COPY . .

# Pasta usada pelo multer para salvar as fotos de perfil.
# Damos a posse ao usuário "node" para que ele consiga gravar nela.
RUN mkdir -p public/uploads && chown -R node:node public/uploads

# ------------------------------------------------------------
# 5) SEGURANÇA: não rodar como root
# A imagem oficial do Node já vem com um usuário "node" sem privilégios.
# ------------------------------------------------------------
USER node

# ------------------------------------------------------------
# 6) VARIÁVEIS DE AMBIENTE E PORTA
# EXPOSE é só documentação: avisa que a app escuta na 8081.
# Quem realmente "abre" a porta é o "-p" do docker run.
# ------------------------------------------------------------
ENV NODE_ENV=production
EXPOSE 8081

# ------------------------------------------------------------
# 7) COMANDO DE INICIALIZAÇÃO
# O que roda quando o container sobe. Formato de lista (JSON)
# faz o Node receber os sinais de parada (Ctrl+C / docker stop).
# ------------------------------------------------------------
CMD ["node", "index.js"]
