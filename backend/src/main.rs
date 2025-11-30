use actix_web::{web, App, HttpServer};

mod models;
mod ai;
mod handlers;

use handlers::*;

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    println!("🚀 Starting Zoonose Study App Backend on http://localhost:8080");

    HttpServer::new(|| {
        App::new()
            .route("/api/health", web::get().to(health_check))
            .route("/api/questions/web", web::get().to(get_web_questions))
            .route("/api/chat", web::post().to(chat_endpoint))
            .route("/api/edital/analyze", web::post().to(analyze_edital))
            .route("/api/edital/questions", web::post().to(generate_questions_from_edital))
            .route("/api/study-plan", web::post().to(generate_study_plan))
    })
    .bind("127.0.0.1:8080")?
    .run()
    .await
}
