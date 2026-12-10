FROM node:22-bookworm-slim AS ui
WORKDIR /ui
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build
FROM node:22-bookworm-slim
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --omit=dev
COPY backend/src ./src
COPY backend/eng.traineddata ./eng.traineddata
COPY --from=ui /ui/dist ./public
ENV NODE_ENV=production CONTENTLENS_AI_ENABLED=false PORT=10000
EXPOSE 10000
CMD ["node","src/server.js"]
