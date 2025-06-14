# ---------- Node + Python + derleyiciler ----------
FROM node:18-alpine

# ---------- Sistem paketleri ----------
RUN apk add --no-cache \
    python3 \
    py3-pip \
    build-base \
    musl-dev \
    freetype-dev \
    jpeg-dev \
    zlib-dev

# ---------- Çalışma dizini ----------
WORKDIR /app

# ---------- Node bağımlılıkları ----------
COPY package*.json ./
RUN npm install
RUN npm install -g prisma

# ---------- Python bağımlılıkları ----------
RUN pip install --no-cache-dir PyMuPDF==1.24.4

# ---------- Uygulama kodu ----------
COPY . .
RUN npx prisma generate

# ---------- Entrypoint ----------
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
ENTRYPOINT ["/entrypoint.sh"]

# (entrypoint.sh içinde en sonda zaten: exec node dist/main.js)
# ---------- Port ----------
EXPOSE 5000
