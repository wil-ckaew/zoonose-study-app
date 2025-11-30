use crate::models::{Question, StudyPlan, StudyTopic, EditalAnalysis, Edital};
use std::collections::HashMap;

pub async fn generate_questions(topic: &str, difficulty: &str, count: i32) -> Vec<Question> {
    let mut questions = Vec::new();
    
    // Banco de questões por tópico
    let question_templates: HashMap<&str, Vec<&str>> = [
        ("zoonoses", vec![
            "Qual é o agente etiológico da {}?",
            "Qual é o principal vetor da {}?",
            "Quais são os sintomas da {} em humanos?",
            "Como é feito o controle da {}?",
            "Qual é o período de incubação da {}?"
        ]),
        ("vigilancia-sanitaria", vec![
            "Qual a principal legislação sobre {}?",
            "Como é realizada a inspeção de {}?",
            "Quais são os requisitos para {}?",
            "Qual órgão regulamenta a {}?",
            "Quais as penalidades por descumprir as normas de {}?"
        ]),
        ("programacao", vec![
            "Em Java, como funciona o {}?",
            "Qual a diferença entre {} e {}?",
            "Como implementar {} em Python?",
            "Qual a complexidade do algoritmo de {}?",
            "Como otimizar o código para {}?"
        ]),
        ("redes", vec![
            "Como funciona o protocolo {}?",
            "Qual a diferença entre {} e {}?",
            "Como configurar um {}?",
            "Quais são os tipos de {}?",
            "Como solucionar problemas de {}?"
        ]),
        ("banco-dados", vec![
            "Como criar uma tabela para {}?",
            "Qual a diferença entre {} e {}?",
            "Como otimizar uma query de {}?",
            "Quais são os tipos de {}?",
            "Como fazer backup de {}?"
        ])
    ].iter().cloned().collect();

    let template_key = if question_templates.contains_key(topic) {
        topic
    } else if topic.contains("zoonose") {
        "zoonoses"
    } else if topic.contains("program") {
        "programacao"
    } else if topic.contains("rede") {
        "redes"
    } else if topic.contains("banco") {
        "banco-dados"
    } else {
        "vigilancia-sanitaria"
    };

    // Criar um vetor permanente para o fallback
    let default_templates = vec![
        "Qual é a principal característica do {}?",
        "Como funciona o {}?",
        "Quais são os benefícios do {}?",
        "Qual a importância do {}?",
        "Como implementar {}?"
    ];

    let templates = question_templates.get(template_key).unwrap_or(&default_templates);

    for i in 0..count {
        let i_usize = i as usize;
        let template = templates[i_usize % templates.len()];
        let question_text = if template.contains("{}") {
            template.replace("{}", topic)
        } else {
            template.to_string()
        };

        let question = Question {
            id: format!("web_{}_{}", topic, i + 1),
            question: question_text,
            options: vec![
                "Alternativa A - Correta".to_string(),
                "Alternativa B - Incorreta".to_string(),
                "Alternativa C - Incorreta".to_string(),
                "Alternativa D - Incorreta".to_string(),
            ],
            correct_answer: 0,
            explanation: format!("Explicação detalhada sobre {} baseada nas melhores práticas e legislação atual.", topic),
            topic: topic.to_string(),
            difficulty: difficulty.to_string(),
            subject: "concurso".to_string(),
            source: Some("Sistema de Estudos - Banco de Questões Web".to_string()),
        };
        questions.push(question);
    }
    
    questions
}

pub async fn process_chat_message(message: &str, context: Option<String>, concurso_type: Option<String>) -> String {
    let message_lower = message.to_lowercase();
    let _context_str = context.unwrap_or_default();
    let concurso_str = concurso_type.unwrap_or_default();
    
    // Respostas específicas por tipo de concurso
    if !concurso_str.is_empty() {
        match concurso_str.as_str() {
            "zoonoses" => {
                if message_lower.contains("raiva") {
                    return "Na área de Zoonoses, a Raiva é uma doença viral que afeta o sistema nervoso. Como agente, você deve conhecer: transmissão, sintomas, prevenção e protocolos de notificação.".to_string();
                }
                if message_lower.contains("leishmaniose") {
                    return "A Leishmaniose é transmitida por flebotomíneos. Como agente de zoonoses, foque em: identificação do vetor, sintomas nas formas visceral e tegumentar, e medidas de controle.".to_string();
                }
                if message_lower.contains("vetor") {
                    return "No controle de vetores para zoonoses, é essencial conhecer: ciclo de vida, habitats, métodos de controle químico e biológico, e educação da população.".to_string();
                }
            },
            "vigilancia-sanitaria" => {
                if message_lower.contains("inspeção") || message_lower.contains("inspecao") {
                    return "Na vigilância sanitária, as inspeções seguem protocolos específicos para estabelecimentos de saúde, alimentos e serviços. Conheça a RDC 216/2004.".to_string();
                }
                if message_lower.contains("anvisa") {
                    return "A ANVISA é responsável pela vigilância sanitária no Brasil. Suas principais atribuições incluem: registro de medicamentos, controle de alimentos, fiscalização de serviços de saúde.".to_string();
                }
            },
            "analista-ti" | "tecnico-ti" => {
                if message_lower.contains("programação") || message_lower.contains("programacao") {
                    return "Para concursos de TI, programação é fundamental. Estude: algoritmos, estruturas de dados, orientação a objetos, Java, Python e SQL.".to_string();
                }
                if message_lower.contains("rede") {
                    return "Em redes de computadores, foque em: protocolo TCP/IP, configuração de roteadores, segurança de rede, topologias e troubleshooting.".to_string();
                }
                if message_lower.contains("banco de dados") {
                    return "Para banco de dados: modelagem relacional, SQL, normalização, transações e performance são tópicos essenciais.".to_string();
                }
            },
            "enfermagem" => {
                if message_lower.contains("sistematização") {
                    return "A Sistematização da Assistência de Enfermagem (SAE) é fundamental. Conheça as etapas: histórico, diagnóstico, planejamento, implementação e avaliação.".to_string();
                }
                if message_lower.contains("medicamento") {
                    return "Na administração de medicamentos, atenção aos 5 certos: paciente certo, medicamento certo, dose certa, via certa, horário certo.".to_string();
                }
            },
            "agente-comunitario" => {
                if message_lower.contains("psf") {
                    return "O Programa Saúde da Família (PSF) é a estratégia principal da atenção básica. Conheça: atribuições do ACS, territorialização, visita domiciliar.".to_string();
                }
                if message_lower.contains("sus") {
                    return "O SUS tem como princípios: universalidade, integralidade, equidade, descentralização, regionalização e participação social.".to_string();
                }
            },
            _ => {}
        }
    }
    
    // Respostas gerais
    if message_lower.contains("oi") || message_lower.contains("olá") || message_lower.contains("ola") {
        return format!("Olá! Como posso ajudar você nos estudos para {}?", if !concurso_str.is_empty() { &concurso_str } else { "seu concurso" });
    }
    
    if message_lower.contains("peso") || message_lower.contains("importante") {
        return "As matérias com maior peso geralmente são as específicas do cargo. Foque primeiro nelas, depois nas disciplinas básicas.".to_string();
    }
    
    if message_lower.contains("estudar") || message_lower.contains("como estudar") {
        return "Recomendo: 1) Fazer muitas questões, 2) Revisar os erros, 3) Estudar a teoria dos tópicos mais cobrados, 4) Praticar redação se for o caso.".to_string();
    }
    
    if message_lower.contains("edital") {
        return "Analise o edital com atenção: identifique os tópicos que mais caem, o peso de cada matéria e os conteúdos específicos do cargo.".to_string();
    }
    
    if message_lower.contains("lei") || message_lower.contains("legislação") || message_lower.contains("legislacao") {
        return "Para legislação: estude a lei seca, entendimentos dos tribunais e questões comentadas. Foque nas leis específicas do seu cargo.".to_string();
    }
    
    if message_lower.contains("questão") || message_lower.contains("questao") {
        return "Para resolver questões: leia com atenção, elimine alternativas absurdas, cuidado com palavras como 'sempre', 'nunca', 'somente'.".to_string();
    }
    
    format!("Entendi sua pergunta sobre '{}'. Para {}, recomendo focar nos tópicos específicos do edital e praticar com questões anteriores. Posso ajudar com explicações mais detalhadas sobre algum tópico específico?", 
           message, 
           if !concurso_str.is_empty() { format!("o concurso de {}", concurso_str) } else { "seu concurso".to_string() })
}

pub async fn generate_study_plan(user_id: &str, _days_available: i32) -> StudyPlan {
    let topics = vec![
        StudyTopic {
            name: "Vigilância Epidemiológica".to_string(),
            priority: 1,
            estimated_time: 120,
            resources: vec![
                "Manual de Vigilância Epidemiológica".to_string(),
                "Questões de concursos anteriores".to_string(),
            ],
            completed: false,
        },
        StudyTopic {
            name: "Controle de Vetores".to_string(),
            priority: 1,
            estimated_time: 90,
            resources: vec![
                "Guia de Controle de Vetores".to_string(),
                "Protocolos do Ministério da Saúde".to_string(),
            ],
            completed: false,
        },
    ];
    
    StudyPlan {
        user_id: user_id.to_string(),
        topics,
        recommended_daily_time: 120,
        priority_order: vec![
            "Vigilância Epidemiológica".to_string(),
            "Controle de Vetores".to_string(),
        ],
    }
}

// Nova função para análise de edital com foco em concursos
pub async fn analyze_edital(edital: &Edital) -> EditalAnalysis {
    let content = edital.content.as_deref().unwrap_or("");
    let concurso_type = edital.concurso_type.as_deref().unwrap_or("");
    
    // Mapeamento de palavras-chave por tipo de concurso
    let mut keyword_groups = HashMap::new();
    
    keyword_groups.insert("zoonoses", vec![
        "vigilância epidemiológica", "vigilancia epidemiologica", "controle de vetores", "raiva", "leishmaniose",
        "dengue", "leptospirose", "febre amarela", "esporotricose", "brucelose",
        "tuberculose", "zoonoses", "sanitária", "sanitaria", "notificação compulsória", "notificacao compulsoria",
        "sistema único de saúde", "sistema unico de saude", "sus", "vetores", "roedores", "insetos"
    ]);
    
    keyword_groups.insert("vigilancia-sanitaria", vec![
        "vigilância sanitária", "vigilancia sanitaria", "inspeção", "inspecao", "RDC", "portaria", "bpf", "boas práticas", "boas praticas",
        "anvisa", "alimentos", "medicamentos", "estabelecimentos", "licença", "licenca",
        "sanitária", "sanitaria", "fiscalização", "fiscalizacao", "normas", "regulamento"
    ]);
    
    keyword_groups.insert("agente-comunitario", vec![
        "saúde da família", "saude da familia", "PSF", "atenção básica", "atencao basica", "comunitário", "comunitario", "visitador",
        "educação em saúde", "educacao em saude", "prevenção", "prevencao", "promoção da saúde", "promocao da saude", "território", "territorio",
        "cadastramento", "SIS", "prontuário", "prontuario", "acolhimento"
    ]);
    
    keyword_groups.insert("enfermagem", vec![
        "enfermagem", "sistematização", "sistematizacao", "assistência", "assistencia", "medicamentos", "farmacologia",
        "anatomia", "fisiologia", "semiologia", "procedimentos", "ética", "etica", "SAE"
    ]);
    
    keyword_groups.insert("analista-ti", vec![
        "programação", "programacao", "java", "python", "banco de dados", "sql", "redes", "protocolos",
        "segurança", "seguranca", "algoritmos", "estruturas de dados", "orientação a objetos", "orientacao a objetos"
    ]);
    
    keyword_groups.insert("tecnico-ti", vec![
        "sistemas operacionais", "windows", "linux", "hardware", "montagem", "manutenção", "manutencao",
        "pacote office", "word", "excel", "powerpoint", "redes", "configuração", "configuracao"
    ]);
    
    let content_lower = content.to_lowercase();
    let mut found_topics = Vec::new();
    
    // Busca palavras-chave específicas do tipo de concurso
    if let Some(keywords) = keyword_groups.get(concurso_type) {
        for keyword in keywords {
            if content_lower.contains(keyword) {
                found_topics.push(keyword.to_string());
            }
        }
    }
    
    // Se não encontrou tópicos específicos, usar tópicos gerais
    if found_topics.is_empty() {
        found_topics = vec![
            "legislação aplicada".to_string(),
            "conhecimentos específicos".to_string(),
            "português".to_string(),
            "matemática".to_string(),
            "informática".to_string(),
        ];
    }
    
    // Remove duplicatas e limita a 6 tópicos principais
    found_topics.sort();
    found_topics.dedup();
    found_topics.truncate(6);
    
    // Determinar prioridades baseadas na frequência
    let mut priority_topics = Vec::new();
    for topic in &found_topics {
        let count = content_lower.matches(topic).count();
        if count > 1 {
            priority_topics.push(topic.clone());
        }
    }
    
    EditalAnalysis {
        edital_id: edital.id.clone(),
        main_topics: found_topics,
        question_count: (content.len() / 500 * 5).max(20).min(100) as i32,
        estimated_study_time: (content.len() / 500 * 60).max(120).min(600) as i32,
        priority_topics,
    }
}

// Gerar questões baseadas no edital analisado
pub async fn generate_questions_from_edital(edital: &Edital, count: i32) -> Vec<Question> {
    let analysis = analyze_edital(edital).await;
    let mut questions = Vec::new();
    
    for (i, topic) in analysis.main_topics.iter().enumerate() {
        if i >= count as usize {
            break;
        }
        
        let question = Question {
            id: format!("edital_{}_{}", edital.id, i + 1),
            question: format!("De acordo com o edital '{}' da {}, sobre {}:", edital.name, edital.institution, topic),
            options: vec![
                "Alternativa A conforme estabelece a legislação".to_string(),
                "Alternativa B de acordo com as normas técnicas".to_string(),
                "Alternativa C baseada nas melhores práticas".to_string(),
                "Alternativa D fundamentada na doutrina".to_string(),
            ],
            correct_answer: 0,
            explanation: format!("Esta questão foi elaborada especificamente para o edital '{}' do ano {}, focando no tópico '{}' que é fundamental para o cargo.", 
                               edital.name, edital.year, topic),
            topic: topic.clone(),
            difficulty: "Médio".to_string(),
            subject: "edital".to_string(),
            source: Some(format!("Edital {} - {} - {}", edital.institution, edital.year, edital.concurso_type.as_deref().unwrap_or("concurso"))),
        };
        questions.push(question);
    }
    
    questions
}
