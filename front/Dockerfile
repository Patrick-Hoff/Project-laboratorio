# "AS build" dá um nome à etapa para referenciarmos depois.
FROM node:22-alpine AS build

WORKDIR /app

# Mesmo truque de cache da API: dependências primeiro.
# Aqui SEM --omit=dev, porque o vite (devDependency) é quem faz o build.
COPY package*.json ./
RUN npm ci

COPY . .

# Variáveis VITE_* são "gravadas" no JavaScript NA HORA DO BUILD
# (o navegador não tem acesso a variáveis de ambiente).
# ARG recebe o valor via: docker build --build-arg VITE_API_URL=...
# Se nada for passado, usa o valor padrão abaixo.
ARG VITE_API_URL=http://localhost:8081
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

FROM nginx:alpine

# Nossa configuração do Nginx (necessária para o React Router).
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia SÓ o resultado do build da etapa 1 para a pasta do Nginx.
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

# A imagem do nginx já define o CMD que inicia o servidor;
# não precisamos repetir.