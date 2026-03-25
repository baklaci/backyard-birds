FROM node:22-alpine AS builder
LABEL version="1.0"

WORKDIR /app
COPY .env ./.env.production



COPY . /app
COPY .env /app/client/.env.production

WORKDIR /app

RUN yarn build:docker


FROM nginx
EXPOSE 3000
RUN mkdir /etc/nginx/templates
COPY nginx/default.conf.template /etc/nginx/templates

COPY --from=builder /app/dist /usr/share/nginx/html
