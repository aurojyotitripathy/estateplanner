# ...existing code...
FROM node:20-alpine

WORKDIR /app

# allow selecting build mode (default production)
ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

# Copy package files and install deps.
COPY package*.json ./

# install dev deps only when building for development; otherwise omit dev deps
RUN sh -c 'if [ "$NODE_ENV" = "development" ]; then npm ci; else npm ci --omit=dev; fi'

# Copy source for dev (compose mounts project over this during development)
COPY . .

EXPOSE 5000

CMD ["npm", "run", "dev"]
# ...existing code...