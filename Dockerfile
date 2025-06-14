FROM node:18-slim

# ---------- Sistem + Python ----------
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
        python3 \
        python3-pip \
        python3-pymupdf \
    && rm -rf /var/lib/apt/lists/*

# ---------- Çalışma dizini ----------
WORKDIR /app

# Node bağımlılıkları
COPY package*.json ./
RUN npm ci --omit=dev
RUN npm install -g prisma

# Kod
COPY . .
RUN npx prisma generate

# Entrypoint
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
ENTRYPOINT ["/entrypoint.sh"]

EXPOSE 5000
