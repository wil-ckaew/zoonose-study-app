FROM rustlang/rust:nightly AS builder
WORKDIR /app

COPY Cargo.toml ./
RUN mkdir src && echo "fn main() {}" > src/main.rs
RUN cargo build --release || true

COPY . .
RUN cargo build --release 2>&1 && ls -la /app/target/release/ | grep -v "\.d$" | grep -v "deps"

FROM debian:bookworm-slim
WORKDIR /app

COPY --from=builder /app/target/release/zoonose-backend /app/zoonose-backend

EXPOSE 8080

CMD ["./zoonose-backend"]
