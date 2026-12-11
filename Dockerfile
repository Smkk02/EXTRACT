
FROM node:22-bookworm-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    python3 \
    python3-venv \
    ca-certificates \
    curl \
    unzip \
    && python3 -m venv /opt/yt-dlp \
    && /opt/yt-dlp/bin/pip install --no-cache-dir -U yt-dlp \
    && curl -fsSL https://deno.land/install.sh | sh \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

ENV PATH="/root/.deno/bin:/opt/yt-dlp/bin:${PATH}"
ENV NODE_ENV=production

COPY package.json ./

RUN npm install --omit=dev

COPY server.js ./

RUN mkdir -p public

COPY index.html style.css app.js quicksilver.js success-animation.js sitemap.xml robots.txt ./public/
COPY quicksilver.css ./public/

EXPOSE 3000

CMD ["npm", "start"]
