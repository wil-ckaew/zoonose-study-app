use actix_web::{web, HttpResponse, Result};
use crate::models::*;
use crate::ai_enhanced::{EditalAnalyzer, WebQuestionFinder, PersonalizedStudyPlanner, SmartRecommender};
use sqlx::PgPool;
use std::collections::HashMap;

// Novos endpoints para funcionalidades avançadas

pub async fn analyze_edital(
    pool: web::Data<PgPool>,
    edital_data: web::Json<Edital>,
) -> Result<HttpResponse> {
    let topics = EditalAnalyzer::analyze_edital(&edital_data.name).await
        .map_err(|e| actix_web::error::ErrorBadRequest(e))?;
    
    let analyzed_edital = Edital {
        id: edital_data.id.clone(),
        name: edital_data.name.clone(),
        institution: edital_data.institution.clone(),
        year: edital_data.year,
        topics,
        file_url: edital_data.file_url.clone(),
    };
    
    Ok(HttpResponse::Ok().json(ApiResponse::new(analyzed_edital, "Edital analisado com sucesso")))
}

pub async fn search_web_questions(
    pool: web::Data<PgPool>,
    web::Query(params): web::Query<HashMap<String, String>>,
) -> Result<HttpResponse> {
    let topic = params.get("topic").unwrap_or(&"zoonoses".to_string());
    let difficulty = params.get("difficulty").unwrap_or(&"Médio".to_string());
    let count = params.get("count").and_then(|c| c.parse().ok()).unwrap_or(5);
    
    let questions = WebQuestionFinder::find_questions(topic, difficulty, count).await
        .map_err(|e| actix_web::error::ErrorBadRequest(e))?;
    
    Ok(HttpResponse::Ok().json(ApiResponse::new(questions, "Questões da web encontradas")))
}

pub async fn generate_personalized_plan(
    pool: web::Data<PgPool>,
    edital: web::Json<Edital>,
) -> Result<HttpResponse> {
    let user_id = "default"; // Em produção, viria do auth
    let plan = PersonalizedStudyPlanner::generate_plan_from_edital(&edital, user_id).await
        .map_err(|e| actix_web::error::ErrorBadRequest(e))?;
    
    Ok(HttpResponse::Ok().json(ApiResponse::new(plan, "Plano personalizado gerado")))
}

pub async fn get_smart_recommendations(
    pool: web::Data<PgPool>,
    web::Query(params): web::Query<HashMap<String, String>>,
) -> Result<HttpResponse> {
    let user_id = params.get("user_id").unwrap_or(&"default".to_string());
    
    // Buscar progresso do usuário (simulado)
    let user_progress = UserProgress {
        user_id: user_id.clone(),
        total_questions: 150,
        correct_answers: 120,
        weak_topics: vec!["Leishmaniose".to_string(), "Legislação".to_string()],
        strong_topics: vec!["Raiva".to_string(), "Controle de Vetores".to_string()],
        last_studied: chrono::Utc::now(),
    };
    
    let recommendations = SmartRecommender::get_recommendations(&user_progress).await;
    let study_time = SmartRecommender::suggest_study_time(&user_progress).await;
    
    let response = serde_json::json!({
        "recommendations": recommendations,
        "suggested_study_time": study_time,
        "user_progress": user_progress
    });
    
    Ok(HttpResponse::Ok().json(ApiResponse::new(response, "Recomendações inteligentes")))
}

pub async fn upload_edital_file(
    pool: web::Data<PgPool>,
    payload: web::Payload,
) -> Result<HttpResponse> {
    // Simulação de upload de arquivo
    // Em produção, integraria com serviço de armazenamento
    
    let response = serde_json::json!({
        "message": "Arquivo recebido para análise",
        "file_id": uuid::Uuid::new_v4().to_string(),
        "status": "processing"
    });
    
    Ok(HttpResponse::Ok().json(ApiResponse::new(response, "Upload realizado com sucesso")))
}
