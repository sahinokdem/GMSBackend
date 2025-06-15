# ---------- Node + Python base ----------
FROM node:18-slim

# PEP 668 kilidini kapat – pip sistem wide kurabilsin
ENV DEBIAN_FRONTEND=noninteractive \
    PIP_BREAK_SYSTEM_PACKAGES=1

# ---------- Sistem & Python bağımlılıkları ----------
RUN apt-get update && \
    apt-get install -y --no-install-recommends python3 python3-pip && \
    pip install --no-cache-dir PyMuPDF==1.24.4 && \
    apt-get clean && rm -rf /var/lib/apt/lists/*

# ---------- Çalışma dizini ----------
WORKDIR /app

# ---------- Node bağımlılıkları ----------
COPY package*.json ./
RUN npm ci --omit=dev        # ihtiyacın varsa npm ci yerine npm install
RUN npm install -g prisma

# ---------- Kod ----------
COPY . .
RUN npx prisma generate

# ---------- Entrypoint ----------
COPY entrypoint.sh .
RUN chmod +x entrypoint.sh
ENTRYPOINT ["/bin/sh", "./entrypoint.sh"]

EXPOSE 5000
