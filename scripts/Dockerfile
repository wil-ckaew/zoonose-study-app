FROM rustlang/rust:nightly AS builder
WORKDIR /app

COPY Cargo.toml ./
RUN mkdir src && echo "fn main() {}" > src/main.rs
RUN cargo build --release || true

COPY . .
RUN cargo build --release

FROM debian:bookworm-slim
WORKDIR /app

COPY --from=builder /app/target/release/zoonose-backend /app/zoonose-backend

EXPOSE 8080

CMD ["./zoonose-backend"]
