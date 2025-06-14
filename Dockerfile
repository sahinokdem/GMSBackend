FROM node:18-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
        python3 python3-pip && \
    python3 -m venv /venv && \
    /venv/bin/pip install --no-cache-dir PyMuPDF==1.24.4 && \
    echo 'PATH=/venv/bin:$PATH' > /etc/profile.d/venv.sh && \
    rm -rf /var/lib/apt/lists/*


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
