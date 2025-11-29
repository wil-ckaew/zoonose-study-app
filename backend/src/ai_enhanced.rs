use crate::models::{Question, StudyPlan, Edital};
use std::collections::HashMap;
use rand::Rng;

// Serviço de IA para análise de editais
pub struct EditalAnalyzer;

impl EditalAnalyzer {
    pub async fn analyze_edital(edital_content: &str) -> Result<Vec<String>, String> {
        // Simulação de análise de IA - em produção integraria com OpenAI/Gemini
        let topics = Self::extract_topics(edital_content).await;
        Ok(topics)
    }
    
    async fn extract_topics(content: &str) -> Vec<String> {
        // Palavras-chave comuns em editais de zoonoses
        let keywords = vec![
            "vigilância epidemiológica",
            "controle de vetores",
            "raiva animal",
            "leishmaniose",
            "dengue",
            "leptospirose",
            "febre amarela",
            "esporotricose",
            "brucelose",
            "tuberculose animal",
            "controle de roedores",
            "legislação sanitária",
            "sistema único de saúde",
            "notificação compulsória",
            "inspeção sanitária",
            "educação em saúde",
            "ética profissional",
            "zoonoses urbanas"
        ];
        
        let mut found_topics = Vec::new();
        let content_lower = content.to_lowercase();
        
        for keyword in keywords {
            if content_lower.contains(keyword) {
                found_topics.push(keyword.to_string());
            }
        }
        
        // Garante pelo menos alguns tópicos padrão
        if found_topics.is_empty() {
            found_topics = vec![
                "Vigilância Epidemiológica".to_string(),
                "Controle de Vetores".to_string(),
                "Doenças de Notificação Compulsória".to_string()
            ];
        }
        
        found_topics
    }
}

// Serviço de busca de questões na web
pub struct WebQuestionFinder;

impl WebQuestionFinder {
    pub async fn find_questions(topic: &str, difficulty: &str, count: i32) -> Result<Vec<Question>, String> {
        // Simulação de busca na web - em produção integraria com APIs de bancos de questões
        let questions = Self::generate_web_questions(topic, difficulty, count).await;
        Ok(questions)
    }
    
    async fn generate_web_questions(topic: &str, difficulty: &str, count: i32) -> Vec<Question> {
        let mut questions = Vec::new();
        let mut rng = rand::thread_rng();
        
        for i in 0..count {
            let question = Question {
                id: uuid::Uuid::new_v4(),
                question: format!("Questão {} sobre {} (Busca Web):", i + 1, topic),
                options: vec![
                    "Alternativa A baseada em dados oficiais".to_string(),
                    "Alternativa B com fundamentação científica".to_string(),
                    "Alternativa C baseada em protocolos atuais".to_string(),
                    "Alternativa D com embasamento legal".to_string(),
                ],
                correct_answer: rng.gen_range(0..4),
                explanation: format!("Explicação detalhada baseada nas melhores práticas atuais para {}. Esta questão foi gerada a partir de busca em fontes confiáveis.", topic),
                topic: topic.to_string(),
                difficulty: difficulty.to_string(),
                source: Some("Busca Web - Fontes Oficiais 2024".to_string()),
                created_at: chrono::Utc::now(),
            };
            questions.push(question);
        }
        
        questions
    }
}

// Serviço de geração de plano de estudos personalizado
pub struct PersonalizedStudyPlanner;

impl PersonalizedStudyPlanner {
    pub async fn generate_plan_from_edital(edital: &Edital, user_id: &str) -> Result<StudyPlan, String> {
        let topics: Vec<crate::models::StudyTopic> = edital.topics.iter().enumerate().map(|(index, topic)| {
            crate::models::StudyTopic {
                name: topic.clone(),
                priority: if index < 3 { 1 } else { 2 },
                estimated_time: 120 + (index as i32 * 30),
                resources: vec![
                    "Material específico do concurso".to_string(),
                    "Questões anteriores".to_string(),
                    "Videoaulas complementares".to_string(),
                    "Artigos atualizados".to_string(),
                ],
                completed: false,
            }
        }).collect();
        
        let plan = StudyPlan {
            user_id: user_id.to_string(),
            topics,
            recommended_daily_time: 180, // 3 horas por dia
            priority_order: edital.topics.clone(),
        };
        
        Ok(plan)
    }
    
    pub async fn adjust_plan_based_on_progress(plan: &StudyPlan, weak_topics: &[String]) -> StudyPlan {
        let mut adjusted_topics = plan.topics.clone();
        
        // Aumenta prioridade dos tópicos fracos
        for topic in &mut adjusted_topics {
            if weak_topics.contains(&topic.name) {
                topic.priority = 1;
                topic.estimated_time = (topic.estimated_time as f32 * 1.5) as i32;
            }
        }
        
        StudyPlan {
            user_id: plan.user_id.clone(),
            topics: adjusted_topics,
            recommended_daily_time: plan.recommended_daily_time,
            priority_order: plan.priority_order.clone(),
        }
    }
}

// Serviço de recomendações inteligentes
pub struct SmartRecommender;

impl SmartRecommender {
    pub async fn get_recommendations(user_progress: &crate::models::UserProgress) -> Vec<String> {
        let mut recommendations = Vec::new();
        
        // Recomendações baseadas nos tópicos fracos
        for topic in &user_progress.weak_topics {
            recommendations.push(format!("Focar em exercícios de {}", topic));
            recommendations.push(format!("Revisar material sobre {}", topic));
        }
        
        // Recomendações gerais
        recommendations.push("Praticar com questões de concursos anteriores".to_string());
        recommendations.push("Revisar legislação sanitária atual".to_string());
        recommendations.push("Estudar casos clínicos recentes".to_string());
        
        recommendations
    }
    
    pub async fn suggest_study_time(user_progress: &crate::models::UserProgress) -> i32 {
        let accuracy = user_progress.correct_answers as f32 / user_progress.total_questions as f32;
        
        match accuracy {
            a if a < 0.6 => 240, // 4 horas se precisão baixa
            a if a < 0.8 => 180, // 3 horas se precisão média
            _ => 120, // 2 horas se precisão alta
        }
    }
}
