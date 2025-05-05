FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

RUN npm install -g prisma

COPY . .

RUN npx prisma generate

RUN npx prisma migrate dev --name init

EXPOSE 5000

CMD ["npm","run","dev"]