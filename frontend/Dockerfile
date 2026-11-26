###############################################################################
# Build stage — installs dependencies and produces the static bundle in /app/dist
###############################################################################
FROM node:22-alpine AS build

WORKDIR /app

# Copy manifests first so this layer is cached until dependencies change
COPY package.json package-lock.json ./
RUN npm ci

# Copy the rest of the source and build
COPY . .
RUN npm run build


###############################################################################
# Runtime stage — tiny nginx image serving the static bundle (SPA aware)
###############################################################################
FROM nginx:alpine AS runtime

# SPA fallback + gzip + cache headers
COPY nginx.conf /etc/nginx/conf.d/default.conf

# The built site (index.html, assets/, favicon.svg, _redirects, ...)
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
