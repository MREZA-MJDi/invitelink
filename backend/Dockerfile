FROM node:20-alpine
ENV NODE_ENV=production
WORKDIR /app
RUN apk add --no-cache openssl
COPY package*.json ./
RUN npm install
COPY prisma ./prisma
RUN npx prisma generate && npm prune --omit=dev
COPY src ./src
USER node
EXPOSE 4000
CMD ["node", "src/server.js"]
