# ========== TABULA RASA ==========
FROM node:18-slim

# PEP 668 derdini kapatıyoruz ve etkileşimli prompt’ları susturuyoruz
ENV DEBIAN_FRONTEND=noninteractive \
    PIP_BREAK_SYSTEM_PACKAGES=1

# ------------ Python + PyMuPDF ------------
RUN apt-get update && \
    apt-get install -y --no-install-recommends python3 python3-pip && \
    pip install --no-cache-dir PyMuPDF==1.24.4 && \
    rm -rf /var/lib/apt/lists/*

# ------------ Node ------------
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev           # prod bağımlılıkları
RUN npm install -g prisma

# ------------ Kod ------------
COPY . .
RUN npx prisma generate

# ------------ Entrypoint ------------
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
ENTRYPOINT ["/entrypoint.sh"]

EXPOSE 5000
