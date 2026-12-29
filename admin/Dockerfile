# syntax=docker/dockerfile:1
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
# @react-pdf/renderer 3.0 declares React 17 at most, but the app uses React 18.
RUN npm ci --legacy-peer-deps --no-audit --no-fund
COPY . .
# REACT_APP_* values from .env are baked into the browser bundle here.
RUN test -f .env || { echo 'admin/.env is missing: copy .env.example'; exit 1; }
ENV GENERATE_SOURCEMAP=false NODE_OPTIONS=--max-old-space-size=2048
RUN npm run build

FROM nginx:1.28-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
