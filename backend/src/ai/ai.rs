use crate::models::{Question, ChatResponse, StudyPlan, StudyTopic};
use std::collections::HashMap;
use rand::seq::SliceRandom;
use rand::Rng;

pub async fn generate_questions(topic: &str, difficulty: &str, count: i32) -> Vec<Question> {
    // Simular geração de questões por IA
    // Em produção, integraria com OpenAI ou modelo local
    
    let mut questions = Vec::new();
    let mut rng = rand::thread_rng();
    
    for i in 0..count {
        let question = Question {
            id: uuid::Uuid::new_v4(),
            question: format!("Questão {} sobre {}: Qual é a principal medida de prevenção?", i + 1, topic),
            options: vec![
                "Vacinação".to_string(),
                "Isolamento".to_string(),
                "Uso de antibióticos".to_string(),
                "Controle de vetores".to_string(),
            ],
            correct_answer: rng.gen_range(0..4),
            explanation: format!("Explicação detalhada sobre {} e suas medidas preventivas.", topic),
            topic: topic.to_string(),
            difficulty: difficulty.to_string(),
            source: Some("Base de Conhecimento em Zoonoses".to_string()),
            created_at: chrono::Utc::now(),
        };
        questions.push(question);
    }
    
    questions
}

pub async fn process_chat_message(message: &str, context: Option<String>) -> ChatResponse {
    // Simular processamento de IA para chatbot
    let response = match message.to_lowercase().as_str() {
        "o que é raiva?" => "A raiva é uma doença viral que afeta o sistema nervoso central de mamíferos, transmitida principalmente pela mordida de animais infectados. É quase 100% fatal quando os sintomas aparecem.",
        "como prevenir leishmaniose?" => "A leishmaniose pode ser prevenida através do controle de flebotomíneos (mosquito-palha), uso de repelentes, telas em janelas e cuidado com animais domésticos.",
        "quais doenças são de notificação compulsória?" => "Dentre as zoonoses de notificação compulsória estão: Raiva, Leishmaniose, Febre Amarela, Leptospirose, Hantavirose, Esporotricose e outras.",
        _ => "Como assistente especializado em zoonoses, posso ajudar com informações sobre doenças, prevenção, legislação e controle de vetores. Por favor, faça uma pergunta específica."
    };
    
    ChatResponse {
        response: response.to_string(),
        sources: vec![
            "Manual de Vigilância Epidemiológica".to_string(),
            "Guia de Zoonoses do Ministério da Saúde".to_string(),
        ],
        suggested_questions: generate_suggested_questions(message).await,
    }
}

async fn generate_suggested_questions(topic: &str) -> Vec<Question> {
    // Gerar questões sugeridas baseadas no tópico da conversa
    generate_questions(topic, "Médio", 2).await
}

pub async fn generate_study_plan(user_id: &str, days_available: i32) -> StudyPlan {
    let topics = vec![
        ("Vigilância Epidemiológica", 1, 120),
        ("Raiva Animal e Humana", 1, 180),
        ("Leishmaniose", 2, 240),
        ("Controle de Vetores", 2, 180),
        ("Febre Amarela", 3, 150),
        ("Legislação Sanitária", 3, 210),
        ("Leptospirose", 4, 120),
        ("Sistema Único de Saúde (SUS)", 4, 180),
    ];
    
    let study_topics: Vec<StudyTopic> = topics.iter().map(|(name, priority, time)| {
        StudyTopic {
            name: name.to_string(),
            priority: *priority,
            estimated_time: *time,
            resources: vec![
                format!("Manual de {}", name),
                "Videoaulas complementares".to_string(),
                "Questões de concurso".to_string(),
            ],
            completed: false,
        }
    }).collect();
    
    StudyPlan {
        user_id: user_id.to_string(),
        topics: study_topics,
        recommended_daily_time: 120, // 2 horas por dia
        priority_order: topics.iter().map(|(name, _, _)| name.to_string()).collect(),
    }
}

// Simulador de IA local para classificação de tópicos
pub fn classify_topic_strength(correct_answers: i32, total_questions: i32) -> String {
    let percentage = correct_answers as f64 / total_questions as f64;
    
    if percentage >= 0.8 {
        "Forte".to_string()
    } else if percentage >= 0.6 {
        "Médio".to_string()
    } else {
        "Fraco".to_string()
    }
}
