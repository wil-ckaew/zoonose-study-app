mod models;
mod handlers;
mod ai;
mod database;

use actix_web::{web, App, HttpServer, middleware::Logger};
use std::env;
use dotenv::dotenv;

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    dotenv().ok();
    env_logger::init();

    let database_url = env::var("DATABASE_URL")
        .expect("DATABASE_URL must be set");
    
    let pool = database::create_pool(&database_url).await
        .expect("Failed to create database pool");

    let host = env::var("HOST").unwrap_or_else(|_| "127.0.0.1".to_string());
    let port = env::var("PORT").unwrap_or_else(|_| "8080".to_string()).parse().unwrap();

    println!("🚀 Servidor iniciado em http://{}:{}", host, port);

    HttpServer::new(move || {
        App::new()
            .app_data(web::Data::new(pool.clone()))
            .wrap(Logger::default())
            .service(
                web::scope("/api")
                    .route("/health", web::get().to(handlers::health_check))
                    .route("/questions/adaptive", web::get().to(handlers::get_adaptive_questions))
                    .route("/questions/generate", web::post().to(handlers::generate_questions))
                    .route("/chat", web::post().to(handlers::chat_endpoint))
                    .route("/study-plan", web::get().to(handlers::generate_study_plan))
                    .route("/progress", web::get().to(handlers::get_user_progress))
                    .route("/topics", web::get().to(handlers::get_topics))
            )
    })
    .bind((host.as_str(), port))?
    .run()
    .await
}
