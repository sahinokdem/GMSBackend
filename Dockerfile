FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

RUN npm install -g prisma

COPY . .

RUN npx prisma generate

COPY entrypoint.sh .
RUN chmod +x entrypoint.sh

EXPOSE 5000

ENTRYPOINT ["/bin/sh", "./entrypoint.sh"]
