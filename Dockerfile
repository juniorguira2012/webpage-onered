FROM node:20-slim AS build

WORKDIR /app
<<<<<<< HEAD
COPY package*.json ./
RUN npm ci
COPY . .
=======

# Tu truco para bypass de caché (Actualízalo al subir a Git)
ENV CACHE_BYPASS=20261015v1.8.0

# Limpiamos y clonamos
RUN rm -rf ./* && git clone https://github.com/juniorguira2012/webpage-onered.git .

# 1. Instalamos dependencias
RUN npm install

# 2. ¡PASO CRUCIAL!: Construir el proyecto de Vite
# Esto genera la carpeta /dist con las imágenes y el código nuevo
>>>>>>> d5f47b2 (Nuevo banner, server, panel administrativo)
RUN npm run build

FROM node:20-slim AS runtime

WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/server.js ./server.js
COPY --from=build /app/server ./server
COPY --from=build /app/dist ./dist

EXPOSE 3000
CMD ["node", "server.js"]