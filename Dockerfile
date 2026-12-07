# Stage 1: Build the TypeScript application

FROM node:22.14.0-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src

RUN npm run build

# Stage 2: Production image
FROM node:22.14.0-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

COPY package.json package-lock.json ./

# Install only production dependencies
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist

# Copy Swagger documentation
COPY --from=builder /app/src/docs ./src/docs

EXPOSE 3000

CMD ["npm", "start"]
