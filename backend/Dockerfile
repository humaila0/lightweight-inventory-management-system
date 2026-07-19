FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install --omit=dev

COPY src ./src

RUN mkdir -p data

EXPOSE 3001

CMD ["node", "src/server.js"]
