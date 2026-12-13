# Build stage
FROM node:22-alpine AS builder
WORKDIR /app

# Install pnpm (the version of "packageManager" in package.json)
RUN corepack enable && corepack prepare pnpm@10.33.0 --activate

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Analytics (optional). Umami is on only when both values are set at build
# time (Vite puts them in the client code). Leave them out to build with no analytics.
ARG VITE_UMAMI_SRC
ARG VITE_UMAMI_WEBSITE_ID
ENV VITE_UMAMI_SRC=$VITE_UMAMI_SRC
ENV VITE_UMAMI_WEBSITE_ID=$VITE_UMAMI_WEBSITE_ID

# Copy source and build
COPY . .
RUN pnpm build

# Production stage
FROM node:22-alpine AS runner
WORKDIR /app

# Install pnpm (the version of "packageManager" in package.json)
RUN corepack enable && corepack prepare pnpm@10.33.0 --activate

# Copy only necessary files
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/pnpm-lock.yaml ./pnpm-lock.yaml

# Install production dependencies only
RUN pnpm install --prod --frozen-lockfile

# Expose the port
EXPOSE 3000

# Start the SSR server
CMD ["pnpm", "start"]
