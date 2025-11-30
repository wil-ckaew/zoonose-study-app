use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Question {
    pub id: String,
    pub question: String,
    pub options: Vec<String>,
    pub correct_answer: i32,
    pub explanation: String,
    pub topic: String,
    pub difficulty: String,
    pub subject: String,
    pub source: Option<String>,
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
    pub estimated_time: i32,
    pub resources: Vec<String>,
    pub completed: bool,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ChatMessage {
    pub message: String,
    pub context: Option<String>,
    pub concurso_type: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Edital {
    pub id: String,
    pub name: String,
    pub institution: String,
    pub year: i32,
    pub topics: Vec<String>,
    pub file_url: Option<String>,
    pub content: Option<String>,
    pub concurso_type: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct EditalAnalysis {
    pub edital_id: String,
    pub main_topics: Vec<String>,
    pub question_count: i32,
    pub estimated_study_time: i32,
    pub priority_topics: Vec<String>,
}
