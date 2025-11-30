use actix_web::{web, HttpResponse, Result};
use crate::models::*;
use crate::ai;
use std::collections::HashMap;

#[derive(Debug, serde::Deserialize)]
pub struct WebQuestionsQuery {
    pub subject: String,
    pub topic: Option<String>,
    pub count: Option<i32>,
}

pub async fn health_check() -> Result<HttpResponse> {
    Ok(HttpResponse::Ok().json(serde_json::json!({
        "status": "ok",
        "message": "Zoonose Study App Backend is running!"
    })))
}

pub async fn get_web_questions(query: web::Query<WebQuestionsQuery>) -> Result<HttpResponse> {
    let _subject = &query.subject;
    let topic = query.topic.as_deref().unwrap_or("geral");
    let count = query.count.unwrap_or(10);
    
    let questions = ai::generate_questions(topic, "Médio", count).await;
    
    Ok(HttpResponse::Ok().json(serde_json::json!({
        "success": true,
        "data": questions,
        "message": format!("{} questões sobre {}", questions.len(), topic)
    })))
}

pub async fn chat_endpoint(
    message: web::Json<ChatMessage>,
) -> Result<HttpResponse> {
    let context = message.context.clone().unwrap_or_default();
    let concurso_type = message.concurso_type.clone();
    let response = ai::process_chat_message(&message.message, Some(context), concurso_type).await;
    
    Ok(HttpResponse::Ok().json(serde_json::json!({
        "success": true,
        "data": {
            "response": response,
            "context": "study"
        },
        "message": "Resposta do chatbot"
    })))
}

pub async fn analyze_edital(
    edital: web::Json<Edital>,
) -> Result<HttpResponse> {
    let analysis = ai::analyze_edital(&edital).await;
    
    Ok(HttpResponse::Ok().json(serde_json::json!({
        "success": true,
        "data": analysis,
        "message": "Edital analisado com sucesso"
    })))
}

pub async fn generate_questions_from_edital(
    edital: web::Json<Edital>,
) -> Result<HttpResponse> {
    let questions = ai::generate_questions_from_edital(&edital, 10).await;
    
    Ok(HttpResponse::Ok().json(serde_json::json!({
        "success": true,
        "data": questions,
        "message": format!("{} questões geradas do edital", questions.len())
    })))
}

pub async fn generate_study_plan(
    plan_request: web::Json<HashMap<String, String>>,
) -> Result<HttpResponse> {
    let default_user = "default".to_string();
    let user_id = plan_request.get("user_id").unwrap_or(&default_user);
    let days_available = plan_request.get("days_available")
        .and_then(|d| d.parse().ok())
        .unwrap_or(30);
    
    let study_plan = ai::generate_study_plan(user_id, days_available).await;
    
    Ok(HttpResponse::Ok().json(serde_json::json!({
        "success": true,
        "data": study_plan,
        "message": "Plano de estudos gerado"
    })))
}
