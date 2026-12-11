FROM oven/bun:1.3 AS builder
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install
COPY . .
RUN bun run build

FROM oven/bun:1.3-alpine AS env-cli
WORKDIR /opt/import-meta-env
RUN bun add @import-meta-env/cli@0.7.4

FROM nginx:stable-alpine3.21
RUN apk add --no-cache libstdc++ libgcc
COPY --from=env-cli /usr/local/bin/bun /usr/local/bin/bun
COPY --from=env-cli /opt/import-meta-env/node_modules/@import-meta-env/cli/bin/import-meta-env.js /opt/import-meta-env/cli.js
COPY runtime.env.example /opt/import-meta-env/runtime.env.example
COPY public/import-meta-env.js /opt/import-meta-env/import-meta-env.js
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --chmod=755 runtime-env.sh /docker-entrypoint.d/40-runtime-env.sh
# Fail on a dist built without the plugin. Generated file lives in /tmp for read-only rootfs.
RUN grep -rqF "globalThis.import_meta_env" /usr/share/nginx/html/assets \
  && ln -sf /tmp/import-meta-env.js /usr/share/nginx/html/import-meta-env.js
EXPOSE 80
