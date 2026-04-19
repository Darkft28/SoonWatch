FROM node:20-alpine

RUN apk add --no-cache openssl

WORKDIR /app

COPY package*.json ./
RUN npm install

# Copy prisma schema
COPY prisma ./prisma

# Copy source
COPY tsconfig.json ./
COPY src ./src
COPY entrypoint.sh ./

RUN chmod +x entrypoint.sh

# Generate Prisma client
RUN npx prisma generate

EXPOSE 3001

ENTRYPOINT ["./entrypoint.sh"]
