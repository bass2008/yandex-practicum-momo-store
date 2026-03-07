FROM golang:1.23-alpine AS builder

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=linux go build -o momo-store ./cmd/api

FROM alpine:3.18

WORKDIR /app

COPY --from=builder /app/momo-store .

EXPOSE 8081

CMD ["./momo-store"]
