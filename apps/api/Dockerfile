FROM golang:1.26-alpine AS build
WORKDIR /src
COPY apps/api/ .
RUN CGO_ENABLED=0 go build -trimpath -o /out/api ./cmd/server

FROM alpine:3.23
COPY LICENSE /usr/share/licenses/meishi-bako/LICENSE
COPY --from=build /out/api /usr/local/bin/api
USER 65532:65532
ENV API_ADDR=0.0.0.0:8080
EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/api"]
