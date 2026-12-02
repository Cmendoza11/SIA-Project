FROM node:22-bookworm-slim
WORKDIR /app
ENV CYPRESS_INSTALL_BINARY=0
ENV HUSKY=0
ENV NODE_OPTIONS=--max-old-space-size=2048
COPY package*.json ./
COPY packages ./packages
COPY translations ./translations
RUN npm install
RUN npm run compile:db && npm run compile
RUN mkdir -p media public && npm run build

EXPOSE 3000
CMD ["npm", "run", "start"]
