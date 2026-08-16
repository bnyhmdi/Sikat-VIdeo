# SikatVideo Backend Dockerfile
FROM node:20-alpine

# Install Python3, FFmpeg, and CA certificates for media extraction
RUN apk add --no-cache \
    python3 \
    py3-pip \
    ffmpeg \
    ca-certificates \
    curl

# Create app directory
WORKDIR /usr/src/app

# Install npm dependencies
COPY package*.json ./
RUN npm ci --only=production

# Install latest yt-dlp binary system-wide
RUN curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp && \
    chmod a+rx /usr/local/bin/yt-dlp

# Copy source code
COPY . .

# Create necessary runtime directories
RUN mkdir -p downloads logs data bin

# Expose API port
EXPOSE 3000

# Set environment
ENV NODE_ENV=production
ENV PORT=3000

# Start server
CMD ["node", "server.js"]
