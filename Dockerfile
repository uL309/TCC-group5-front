# ==========================================
# Stage 1: Build
# ==========================================
FROM node:20-alpine AS build

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies INSIDE the container (not copying node_modules)
# This ensures platform-specific binaries like esbuild are correct
RUN npm ci --legacy-peer-deps

# Copy source code
COPY . .

# Build the Angular application for production
RUN npm run build -- --configuration=production

# ==========================================
# Stage 2: Production with Nginx
# ==========================================
FROM nginx:1.27-alpine

# Copy custom nginx config
COPY nginx.conf /etc/nginx/nginx.conf

# Copy built application from build stage
COPY --from=build /app/dist/air-track/browser /usr/share/nginx/html

# Copy entrypoint script for runtime environment injection
COPY entrypoint.sh /entrypoint.sh

# Fix line endings (Windows CRLF to Linux LF) and set permissions
RUN dos2unix /entrypoint.sh 2>/dev/null || sed -i 's/\r$//' /entrypoint.sh && \
    chmod +x /entrypoint.sh

# Create non-root user
RUN addgroup -g 101 -S nginx && \
    adduser -S -D -H -u 101 -h /var/cache/nginx -s /sbin/nologin -G nginx -g nginx nginx || true

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:4200/health || exit 1

# Expose port
EXPOSE 4200

# Use entrypoint to inject runtime config and start nginx
ENTRYPOINT ["/entrypoint.sh"]