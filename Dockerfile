FROM node:18-slim

# ---------- Sistem + Python ----------
RUN apt-get update && apt-get install -y \
    python3 python3-pip \
  && pip install --upgrade pip \
  && rm -rf /var/lib/apt/lists/*

# PyMuPDF wheel (derlemesiz)
RUN pip install --no-cache-dir PyMuPDF==1.24.4

# ---------- Çalışma dizini ----------
WORKDIR /app

# ---------- Node bağımlılıkları ----------
COPY package*.json ./
# lock dosyan varsa:
# COPY package-lock.json ./
RUN npm ci --omit=dev   # veya: npm install --production

# ---------- Uygulama kodu ----------
COPY . .
RUN npx prisma generate

# ---------- Entrypoint ----------
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
ENTRYPOINT ["/entrypoint.sh"]

EXPOSE 5000
