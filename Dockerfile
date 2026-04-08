# Stage 1: Build frontend
FROM node:20-alpine AS build
WORKDIR /app

COPY client/package*.json client/
RUN cd client && npm ci

COPY client/ client/
COPY .env.example .env
RUN cd client && npm run build

# Stage 2: Production server
FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY server/ server/
COPY --from=build /app/client/dist client/dist

RUN mkdir -p data

ENV NODE_ENV=production
ENV PORT=3001
EXPOSE 3001

CMD ["node", "server/index.js"]
