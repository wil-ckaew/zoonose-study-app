use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Question {
    pub id: Uuid,
    pub question: String,
    pub options: Vec<String>,
    pub correct_answer: usize,
    pub explanation: String,
    pub topic: String,
    pub difficulty: String,
    pub source: Option<String>,
    pub created_at: chrono::DateTime<chrono::Utc>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct QuestionRequest {
    pub topic: String,
    pub difficulty: String,
    pub count: i32,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct StudySession {
    pub user_id: String,
    pub questions_answered: i32,
    pub correct_answers: i32,
    pub topics_coverage: std::collections::HashMap<String, f64>,
    pub session_duration: i32, // em minutos
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ChatMessage {
    pub message: String,
    pub context: Option<String>,
    pub user_id: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ChatResponse {
    pub response: String,
    pub sources: Vec<String>,
    pub suggested_questions: Vec<Question>,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct UserProgress {
    pub user_id: String,
    pub total_questions: i32,
    pub correct_answers: i32,
    pub weak_topics: Vec<String>,
    pub strong_topics: Vec<String>,
    pub last_studied: chrono::DateTime<chrono::Utc>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct StudyPlan {
    pub user_id: String,
    pub topics: Vec<StudyTopic>,
    pub recommended_daily_time: i32,
    pub priority_order: Vec<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct StudyTopic {
    pub name: String,
    pub priority: i32,
    pub estimated_time: i32, // em minutos
    pub resources: Vec<String>,
    pub completed: bool,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ApiResponse<T> {
    pub success: bool,
    pub data: T,
    pub message: String,
}

impl<T> ApiResponse<T> {
    pub fn new(data: T, message: &str) -> Self {
        Self {
            success: true,
            data,
            message: message.to_string(),
        }
    }
    
    pub fn error(message: &str) -> ApiResponse<()> {
        ApiResponse {
            success: false,
            data: (),
            message: message.to_string(),
        }
    }
}
