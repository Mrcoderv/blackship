FROM golang:1.27-alpine AS builder
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /server ./apps/app_directory/cmd

FROM alpine:3.22
RUN apk add --no-cache ca-certificates tzdata
WORKDIR /app
COPY --from=builder /server ./server
COPY migrations ./migrations
ENV APP_PORT=3000
EXPOSE 3000
CMD ["./server", "app:serve"]
