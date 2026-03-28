# Stage 1: Dependencies
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm ci

# Stage 2: Builder
FROM node:20-alpine AS builder
WORKDIR /app

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy source code
COPY . .

# Set environment variables for build
ENV NEXT_TELEMETRY_DISABLED=1

# Build the application
RUN npm run build

# Stage 3: Runner
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Copy package.json
COPY --from=builder /app/package.json ./package.json

# Install only production dependencies
RUN npm install --omit=dev && npm cache clean --force

# Copy necessary files from builder
COPY --from=builder /app/public ./public

# Copy .next build output
COPY --from=builder /app/.next ./.next

ENV HOSTNAME="0.0.0.0"

CMD ["npm", "start"]
