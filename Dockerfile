# ==============================================================================
# Stage 1: Builder (installs all deps including TypeScript and compiles dist/)
# ==============================================================================
FROM node:24-alpine AS builder

WORKDIR /app

# Match exact project pnpm version
RUN npm install -g pnpm@12.4.2

# Copy manifests first for cached dependency installation
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# Copy source files (filtered by .dockerignore) and compile TypeScript -> dist/
COPY . .
RUN pnpm build

# ==============================================================================
# Stage 2: Runner (lean production image with ONLY dist/ and prod dependencies)
# ==============================================================================
FROM node:24-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Match exact project pnpm version to install production-only dependencies
RUN npm install -g pnpm@12.4.2

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --prod --frozen-lockfile

# Copy only compiled JavaScript from Stage 1 (excludes src/, tsconfig, devDeps)
COPY --from=builder /app/dist ./dist

# Ensure writable runtime directories for Winston logs & Multer uploads under non-root user
RUN mkdir -p logs uploads/profile \
  && chown -R node:node /app

USER node

EXPOSE 8080

CMD ["node", "dist/server.js"]
