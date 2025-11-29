use actix_web::{web, HttpResponse, Result};
use crate::models::*;
use crate::ai;
use sqlx::PgPool;
use std::collections::HashMap;

pub async fn health_check() -> Result<HttpResponse> {
    Ok(HttpResponse::Ok().json(ApiResponse::new(
        serde_json::json!({
            "status": "healthy",
            "timestamp": chrono::Utc::now()
        }),
        "Servidor funcionando corretamente"
    )))
}

pub async fn get_adaptive_questions(
    pool: web::Data<PgPool>,
    web::Query(params): web::Query<HashMap<String, String>>,
) -> Result<HttpResponse> {
    let user_id = params.get("user_id").unwrap_or(&"default".to_string()).clone();
    
    // Simular busca de questões adaptativas
    let questions = vec![
        Question {
            id: uuid::Uuid::new_v4(),
            question: "Qual é o agente etiológico da Raiva?".to_string(),
            options: vec![
                "Vírus RNA".to_string(),
                "Bactéria".to_string(), 
                "Fungo".to_string(),
                "Protozoário".to_string()
            ],
            correct_answer: 0,
            explanation: "A Raiva é causada por um vírus do gênero Lyssavirus, família Rhabdoviridae, que é um vírus RNA.".to_string(),
            topic: "Raiva".to_string(),
            difficulty: "Médio".to_string(),
            source: Some("Manual de Zoonoses".to_string()),
            created_at: chrono::Utc::now(),
        }
    ];
    
    Ok(HttpResponse::Ok().json(ApiResponse::new(questions, "Questões adaptativas geradas")))
}

pub async fn generate_questions(
    pool: web::Data<PgPool>,
    request: web::Json<QuestionRequest>,
) -> Result<HttpResponse> {
    let questions = ai::generate_questions(&request.topic, &request.difficulty, request.count).await;
    
    Ok(HttpResponse::Ok().json(ApiResponse::new(questions, "Questões geradas com sucesso")))
}

pub async fn chat_endpoint(
    pool: web::Data<PgPool>,
    message: web::Json<ChatMessage>,
) -> Result<HttpResponse> {
    let response = ai::process_chat_message(&message.message, message.context.clone()).await;
    
    Ok(HttpResponse::Ok().json(ApiResponse::new(response, "Resposta do chatbot")))
}

pub async fn generate_study_plan(
    pool: web::Data<PgPool>,
    web::Query(params): web::Query<HashMap<String, String>>,
) -> Result<HttpResponse> {
    let user_id = params.get("user_id").unwrap_or(&"default".to_string()).clone();
    let days_available = params.get("days").and_then(|d| d.parse().ok()).unwrap_or(30);
    
    let study_plan = ai::generate_study_plan(&user_id, days_available).await;
    
    Ok(HttpResponse::Ok().json(ApiResponse::new(study_plan, "Plano de estudos gerado")))
}

pub async fn get_user_progress(
    pool: web::Data<PgPool>,
    web::Query(params): web::Query<HashMap<String, String>>,
) -> Result<HttpResponse> {
    let user_id = params.get("user_id").unwrap_or(&"default".to_string()).clone();
    
    let progress = UserProgress {
        user_id: user_id.clone(),
        total_questions: 150,
        correct_answers: 120,
        weak_topics: vec!["Leishmaniose".to_string(), "Legislação".to_string()],
        strong_topics: vec!["Raiva".to_string(), "Controle de Vetores".to_string()],
        last_studied: chrono::Utc::now(),
    };
    
    Ok(HttpResponse::Ok().json(ApiResponse::new(progress, "Progresso do usuário")))
}

pub async fn get_topics() -> Result<HttpResponse> {
    let topics = vec![
        "Vigilância Epidemiológica",
        "Controle de Vetores",
        "Doenças de Notificação Compulsória",
        "Raiva Animal e Humana",
        "Leishmaniose Visceral e Tegumentar",
        "Febre Amarela Silvestre e Urbana",
        "Leptospirose",
        "Brucelose",
        "Tuberculose Animal",
        "Esporotricose",
        "Dengue, Zika e Chikungunya",
        "Hantavirose",
        "Psitacose",
        "Toxoplasmose",
        "Legislação Sanitária",
        "Sistema Único de Saúde (SUS)",
        "Programa Nacional de Imunizações",
        "Bem-estar Animal",
        "Ética Profissional",
    ];
    
    Ok(HttpResponse::Ok().json(ApiResponse::new(topics, "Tópicos de zoonoses")))
}
