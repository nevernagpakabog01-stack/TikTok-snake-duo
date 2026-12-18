FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --no-optional --legacy-peer-deps
COPY . .
CMD ["node", "server.js"]
