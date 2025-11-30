'use client'

import { useState, useEffect } from 'react'
import { Brain, Target, TrendingUp, MessageCircle, BookOpen, Clock, Send, Download, Upload, Search, FileText, Bookmark, Play, ArrowLeft, Award, BarChart3, Library, GraduationCap, Calculator, Code, Globe, Book, TestTube, Scale, Users, FileUp, FileSearch, Zap, Crown, Star, Rocket, Shield, Heart, Sparkles, Stethoscope, Microscope, Activity, Pill, Syringe, HeartPulse, Building2, Laptop, Database, Network, ShieldCheck, Smartphone, Wifi, Cloud, Server, Cpu, Keyboard, Mouse, Monitor } from 'lucide-react'

interface Question {
  id: string
  question: string
  options: string[]
  correct_answer: number
  explanation: string
  topic: string
  difficulty: string
  subject: string
  source?: string
}

interface StudySession {
  id: string
  subject: string
  questions: Question[]
  currentQuestionIndex: number
  score: number
  completed: boolean
  startTime: Date
  endTime?: Date
  sessionType: 'basic' | 'advanced' | 'edital'
}

interface Subject {
  id: string
  name: string
  icon: JSX.Element
  description: string
  color: string
  topics: string[]
  weight: number
}

interface Edital {
  id: string
  name: string
  institution: string
  year: number
  topics: string[]
  file_url?: string
  content?: string
  concurso_type: string
  analyzed?: boolean
}

interface ConcursoType {
  id: string
  name: string
  icon: JSX.Element
  description: string
  color: string
  subjects: string[]
  common_subjects: string[]
}

interface ChatMessage {
  text: string
  isUser: boolean
}

interface AIContext {
  currentSubject?: string
  currentEdital?: Edital
  chatHistory: string[]
}

export default function MultiSubjectInterface() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [questionsAnswered, setQuestionsAnswered] = useState(0)
  const [activeTab, setActiveTab] = useState<'concurso' | 'study' | 'progress' | 'edital'>('concurso')
  const [isLoadingWebQuestions, setIsLoadingWebQuestions] = useState(false)
  const [activeStudySession, setActiveStudySession] = useState<StudySession | null>(null)
  const [showStudyModal, setShowStudyModal] = useState(false)
  const [showContinueModal, setShowContinueModal] = useState(false)
  const [selectedSubject, setSelectedSubject] = useState<string>('')
  const [selectedConcurso, setSelectedConcurso] = useState<string>('')
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [isLoadingChat, setIsLoadingChat] = useState(false)
  const [uploadedEditais, setUploadedEditais] = useState<Edital[]>([])
  const [isAnalyzingEdital, setIsAnalyzingEdital] = useState(false)
  const [editalContent, setEditalContent] = useState('')
  const [editalName, setEditalName] = useState('')
  const [editalInstitution, setEditalInstitution] = useState('')
  const [editalYear, setEditalYear] = useState(new Date().getFullYear())
  const [analysisResult, setAnalysisResult] = useState<any>(null)
  const [webEditais, setWebEditais] = useState<Edital[]>([])
  const [aiContext, setAiContext] = useState<AIContext>({ chatHistory: [] })

  // Banco de questões base por matéria - DIFERENTES para básico e avançado
  const basicQuestionBank: Record<string, Question[]> = {
    zoonoses: [
      {
        id: 'zoo_basic_1',
        question: 'O que são zoonoses?',
        options: [
          'Doenças transmitidas entre animais e humanos',
          'Doenças apenas de animais',
          'Doenças apenas de humanos', 
          'Doenças transmitidas por plantas'
        ],
        correct_answer: 0,
        explanation: 'Zoonoses são doenças naturalmente transmissíveis entre animais vertebrados e seres humanos.',
        topic: 'Conceitos Básicos',
        subject: 'zoonoses',
        difficulty: 'Fácil',
        source: 'Manual de Zoonoses'
      },
      {
        id: 'zoo_basic_2',
        question: 'Qual é o principal vetor da dengue?',
        options: [
          'Aedes aegypti',
          'Anopheles darlingi',
          'Lutzomyia longipalpis',
          'Culex quinquefasciatus'
        ],
        correct_answer: 0,
        explanation: 'O Aedes aegypti é o principal vetor da dengue, chikungunya e zika vírus.',
        topic: 'Vetores',
        subject: 'zoonoses',
        difficulty: 'Fácil',
        source: 'Ministério da Saúde'
      },
      {
        id: 'zoo_basic_3',
        question: 'Qual doença é transmitida pela Leptospira?',
        options: [
          'Leptospirose',
          'Dengue',
          'Malária',
          'Febre Amarela'
        ],
        correct_answer: 0,
        explanation: 'A leptospirose é causada pela bactéria Leptospira, transmitida principalmente pela urina de roedores.',
        topic: 'Doenças Bacterianas',
        subject: 'zoonoses',
        difficulty: 'Fácil',
        source: 'Guia de Vigilância'
      }
    ],
    'vigilancia-sanitaria': [
      {
        id: 'vs_basic_1',
        question: 'O que é vigilância sanitária?',
        options: [
          'Controle de produtos e serviços que afetam a saúde',
          'Apenas fiscalização de alimentos',
          'Controle de doenças infecciosas',
          'Monitoramento de hospitais'
        ],
        correct_answer: 0,
        explanation: 'Vigilância sanitária é o conjunto de ações capaz de eliminar ou prevenir riscos à saúde.',
        topic: 'Conceitos Básicos',
        subject: 'vigilancia-sanitaria',
        difficulty: 'Fácil',
        source: 'ANVISA'
      },
      {
        id: 'vs_basic_2',
        question: 'Qual órgão é responsável pela vigilância sanitária federal?',
        options: [
          'ANVISA',
          'Ministério da Saúde',
          'Vigilância Municipal',
          'Secretaria Estadual'
        ],
        correct_answer: 0,
        explanation: 'A ANVISA (Agência Nacional de Vigilância Sanitária) é responsável pela vigilância sanitária em nível federal.',
        topic: 'Legislação',
        subject: 'vigilancia-sanitaria',
        difficulty: 'Fácil',
        source: 'Lei 9.782/1999'
      }
    ],
    'epidemiologia': [
      {
        id: 'epi_basic_1',
        question: 'O que é um caso índice em epidemiologia?',
        options: [
          'Primeiro caso identificado de uma doença',
          'Último caso de uma doença',
          'Caso mais grave',
          'Caso assintomático'
        ],
        correct_answer: 0,
        explanation: 'Caso índice é o primeiro caso de uma doença identificado em uma investigação epidemiológica.',
        topic: 'Conceitos Epidemiológicos',
        subject: 'epidemiologia',
        difficulty: 'Fácil',
        source: 'Epidemiologia Básica'
      }
    ]
  }

  const advancedQuestionBank: Record<string, Question[]> = {
    zoonoses: [
      {
        id: 'zoo_adv_1',
        question: 'Qual a diferença entre reservatório e vetor em zoonoses?',
        options: [
          'Reservatório mantém o agente, vetor transmite',
          'São sinônimos',
          'Reservatório transmite, vetor mantém',
          'Ambos apenas transmitem'
        ],
        correct_answer: 0,
        explanation: 'Reservatório é o organismo que mantém o agente infeccioso na natureza, enquanto vetor é o que transmite entre hospedeiros.',
        topic: 'Epidemiologia',
        subject: 'zoonoses',
        difficulty: 'Difícil',
        source: 'Epidemiologia Avançada'
      },
      {
        id: 'zoo_adv_2',
        question: 'Como a vigilância epidemiológica atua no controle de zoonoses?',
        options: [
          'Monitoramento, investigação e medidas preventivas',
          'Apenas tratamento de casos',
          'Só notificação de casos',
          'Apenas controle químico'
        ],
        correct_answer: 0,
        explanation: 'A vigilância epidemiológica envolve monitoramento contínuo, investigação de surtos e implementação de medidas preventivas.',
        topic: 'Vigilância',
        subject: 'zoonoses',
        difficulty: 'Difícil',
        source: 'Guia de Vigilância'
      },
      {
        id: 'zoo_adv_3',
        question: 'Quais as principais medidas de controle da raiva urbana?',
        options: [
          'Vacinação animal e controle de populações',
          'Apenas vacinação humana',
          'Isolamento de casos',
          'Uso de antibióticos'
        ],
        correct_answer: 0,
        explanation: 'O controle da raiva urbana baseia-se na vacinação de cães e gatos e no controle de populações de animais errantes.',
        topic: 'Controle de Doenças',
        subject: 'zoonoses',
        difficulty: 'Difícil',
        source: 'Manual de Controle de Zoonoses'
      }
    ],
    'vigilancia-sanitaria': [
      {
        id: 'vs_adv_1',
        question: 'Quais os requisitos da RDC 216/2004 para BPF?',
        options: [
          'Higiene, controle de qualidade e documentação',
          'Apenas limpeza dos equipamentos',
          'Só controle de temperatura',
          'Apenas treinamento de funcionários'
        ],
        correct_answer: 0,
        explanation: 'A RDC 216/2004 estabelece requisitos completos incluindo higiene, controle de qualidade, documentação e treinamento.',
        topic: 'Legislação',
        subject: 'vigilancia-sanitaria',
        difficulty: 'Difícil',
        source: 'RDC 216/2004'
      },
      {
        id: 'vs_adv_2',
        question: 'Como é realizada a fiscalização em estabelecimentos de saúde?',
        options: [
          'Verificação de documentos, estrutura e processos',
          'Apenas verificação visual',
          'Só coleta de amostras',
          'Apenas entrevistas'
        ],
        correct_answer: 0,
        explanation: 'A fiscalização envolve verificação documental, avaliação da estrutura física e análise dos processos de trabalho.',
        topic: 'Fiscalização',
        subject: 'vigilancia-sanitaria',
        difficulty: 'Difícil',
        source: 'Manual de Fiscalização'
      }
    ]
  }

  const concursoTypes: ConcursoType[] = [
    {
      id: 'zoonoses',
      name: 'Agente de Zoonoses',
      icon: <Users className="w-6 h-6" />,
      description: 'Concursos para agente de controle de zoonoses e endemias',
      color: 'bg-green-500',
      subjects: ['zoonoses', 'legislacao-sanitaria', 'epidemiologia'],
      common_subjects: ['matematica', 'portugues', 'ti', 'conhecimentos-gerais']
    },
    {
      id: 'vigilancia-sanitaria',
      name: 'Vigilância Sanitária',
      icon: <Shield className="w-6 h-6" />,
      description: 'Concursos para vigilância sanitária e saúde pública',
      color: 'bg-blue-500',
      subjects: ['vigilancia-sanitaria', 'legislacao-sanitaria', 'saude-publica'],
      common_subjects: ['matematica', 'portugues', 'ti', 'conhecimentos-gerais']
    },
    {
      id: 'agente-saude',
      name: 'Agente de Saúde',
      icon: <HeartPulse className="w-6 h-6" />,
      description: 'Concursos para agente comunitário de saúde',
      color: 'bg-red-500',
      subjects: ['saude-publica', 'epidemiologia', 'programas-saude'],
      common_subjects: ['matematica', 'portugues', 'ti', 'conhecimentos-gerais']
    }
  ]

  const allSubjects: Record<string, Subject> = {
    'zoonoses': {
      id: 'zoonoses',
      name: 'Zoonoses',
      icon: <Users className="w-6 h-6" />,
      description: 'Doenças transmitidas entre animais e humanos',
      color: 'bg-green-500',
      topics: ['Vigilância Epidemiológica', 'Controle de Vetores', 'Raiva Animal', 'Leishmaniose', 'Dengue', 'Leptospirose'],
      weight: 40
    },
    'vigilancia-sanitaria': {
      id: 'vigilancia-sanitaria',
      name: 'Vigilância Sanitária',
      icon: <Shield className="w-6 h-6" />,
      description: 'Controle e fiscalização de produtos e serviços',
      color: 'bg-blue-600',
      topics: ['Legislação Sanitária', 'Boas Práticas', 'Inspeção Sanitária', 'RDC 216/2004', 'Processos Administrativos'],
      weight: 45
    },
    'epidemiologia': {
      id: 'epidemiologia',
      name: 'Epidemiologia',
      icon: <Activity className="w-6 h-6" />,
      description: 'Estudo da distribuição e determinantes das doenças',
      color: 'bg-purple-500',
      topics: ['Vigilância Epidemiológica', 'Indicadores de Saúde', 'Investigação de Surtos', 'Medidas de Prevenção'],
      weight: 35
    },
    'legislacao-sanitaria': {
      id: 'legislacao-sanitaria',
      name: 'Legislação Sanitária',
      icon: <Scale className="w-6 h-6" />,
      description: 'Leis e normas do sistema de saúde brasileiro',
      color: 'bg-orange-500',
      topics: ['Lei 8.080/90', 'Lei 8.142/90', 'Regulamentação Sanitária', 'Processos Legais'],
      weight: 30
    },
    'saude-publica': {
      id: 'saude-publica',
      name: 'Saúde Pública',
      icon: <Heart className="w-6 h-6" />,
      description: 'Políticas e programas de saúde coletiva',
      color: 'bg-red-500',
      topics: ['SUS', 'Programas de Saúde', 'Atenção Básica', 'Vigilância em Saúde'],
      weight: 35
    }
  }

  // IA Avançada para gerar questões dinâmicas - CORRIGIDO O TIPO
  const generateDynamicQuestions = async (subject: string, count: number, difficulty: 'basic' | 'advanced' | 'edital', context?: string): Promise<Question[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Para sessões do tipo 'edital', usar questões básicas como fallback
        const baseQuestions = difficulty === 'basic' || difficulty === 'edital' 
          ? basicQuestionBank[subject] || [] 
          : advancedQuestionBank[subject] || []
        
        const topics = allSubjects[subject]?.topics || ['Geral']
        const dynamicQuestions: Question[] = []

        for (let i = 0; i < count; i++) {
          const topic = topics[i % topics.length]
          const questionNumber = baseQuestions.length + i + 1
          
          dynamicQuestions.push({
            id: `${subject}_${difficulty}_dynamic_${questionNumber}`,
            question: `Questão ${questionNumber} sobre ${topic} ${context ? `(Contexto: ${context})` : ''}:`,
            options: [
              'Alternativa correta - fundamentada na legislação',
              'Alternativa incorreta - conceito equivocado',
              'Alternativa incorreta - informação desatualizada',
              'Alternativa incorreta - aplicação errônea'
            ],
            correct_answer: 0,
            explanation: `Explicação detalhada sobre ${topic} considerando os aspectos mais relevantes para o cargo. ${context ? `Contexto específico: ${context}` : ''}`,
            topic: topic,
            difficulty: difficulty === 'basic' || difficulty === 'edital' ? 'Médio' : 'Difícil',
            subject: subject,
            source: 'Sistema IA - Questões Dinâmicas'
          })
        }

        resolve([...baseQuestions, ...dynamicQuestions])
      }, 1500)
    })
  }

  // IA para gerar questões a partir do edital
  const generateQuestionsFromEdital = async (edital: Edital, count: number = 15): Promise<Question[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const questions: Question[] = []
        const topics = edital.topics.length > 0 ? edital.topics : ['Conhecimentos Gerais', 'Legislação Aplicada']

        for (let i = 0; i < count; i++) {
          const topic = topics[i % topics.length]
          questions.push({
            id: `edital_${edital.id}_${i}`,
            question: `Com base no edital "${edital.name}" da ${edital.institution}, sobre ${topic}:`,
            options: [
              'Alternativa conforme estabelece o edital e legislação',
              'Alternativa que contradiz as disposições do edital',
              'Alternativa com informação parcialmente correta',
              'Alternativa com conceito não abordado no edital'
            ],
            correct_answer: 0,
            explanation: `Esta questão foi desenvolvida especificamente para o edital ${edital.name} (${edital.year}), abordando o tópico "${topic}" que é fundamental conforme análise do conteúdo.`,
            topic: topic,
            difficulty: 'Médio',
            subject: 'edital',
            source: `Edital ${edital.institution} - ${edital.year}`
          })
        }
        resolve(questions)
      }, 2000)
    })
  }

  // IA Avançada para Chatbot
  const advancedChatAI = async (message: string, context: AIContext): Promise<string> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const messageLower = message.toLowerCase()
        let response = ''

        // Análise contextual avançada
        if (context.currentEdital) {
          if (messageLower.includes('simulado') || messageLower.includes('questão') || messageLower.includes('questao')) {
            response = `Com base no edital "${context.currentEdital.name}" que você enviou, posso gerar um simulado personalizado com questões específicas sobre: ${context.currentEdital.topics.join(', ')}. Deseja que eu crie um simulado agora?`
          }
          else if (messageLower.includes('conteúdo') || messageLower.includes('conteudo') || messageLower.includes('ensina')) {
            response = `Analisando o edital "${context.currentEdital.name}", identifiquei os principais tópicos: ${context.currentEdital.topics.join(', ')}. Posso explicar qualquer um desses tópicos ou gerar questões específicas.`
          }
          else {
            response = `Estou analisando seu edital "${context.currentEdital.name}". Posso ajudar criando simulados, explicando conteúdos ou tirando dúvidas sobre o que está descrito no documento. Sobre o que você gostaria de saber?`
          }
        }
        else if (context.currentSubject) {
          const subject = allSubjects[context.currentSubject]
          if (subject) {
            if (messageLower.includes('dica') || messageLower.includes('como estudar')) {
              response = `Para ${subject.name}, foque em: ${subject.topics.join(', ')}. Recomendo praticar com simulados específicos e revisar a legislação aplicada.`
            }
            else if (messageLower.includes('questão') || messageLower.includes('questao') || messageLower.includes('simulado')) {
              response = `Posso criar um simulado personalizado de ${subject.name} com questões sobre ${subject.topics.join(', ')}. Quer um simulado básico ou avançado?`
            }
            else {
              response = `Sobre ${subject.name}, posso ajudar com: explicações de conceitos, dicas de estudo, simulados personalizados. No que posso ser útil?`
            }
          }
        }

        // Respostas gerais inteligentes
        if (!response) {
          if (messageLower.includes('oi') || messageLower.includes('olá') || messageLower.includes('ola')) {
            response = `Olá! Sou seu assistente de estudos inteligente. Posso ajudar com: 
- Análise de editais e criação de simulados personalizados
- Explicações de conteúdos específicos
- Questões dinâmicas baseadas no seu progresso
- Dicas de estudo personalizadas

Como posso ajudar você hoje?`
          }
          else if (messageLower.includes('edital') && messageLower.includes('analisar')) {
            response = 'Para analisar um edital, vá na aba "Editais" e cole o conteúdo. Minha IA vai identificar os tópicos principais e criar questões específicas!'
          }
          else if (messageLower.includes('simulado') || messageLower.includes('praticar')) {
            response = 'Posso criar simulados inteligentes! Escolha uma matéria na aba "Simulados" e selecione entre básico (conceitos fundamentais) ou avançado (questões complexas).'
          }
          else {
            response = `Entendi sua pergunta sobre "${message}". Como assistente de estudos inteligente, posso:
1. Analisar editais e criar questões personalizadas
2. Explicar conceitos complexos de forma simples
3. Criar simulados adaptados ao seu nível
4. Dar dicas de estudo baseadas em edital

Em que posso ajudar especificamente?`
          }
        }

        // Atualizar contexto da conversa
        setAiContext(prev => ({
          ...prev,
          chatHistory: [...prev.chatHistory, `Usuário: ${message}`, `IA: ${response}`].slice(-10) // Manter últimas 10 mensagens
        }))

        resolve(response)
      }, 1000)
    })
  }

  const startStudySession = async (subject: string, sessionType: 'basic' | 'advanced' | 'edital', edital?: Edital) => {
    setIsLoadingWebQuestions(true)
    
    try {
      let questions: Question[] = []
      
      if (sessionType === 'edital' && edital) {
        questions = await generateQuestionsFromEdital(edital, 15)
      } else {
        // CORREÇÃO: sessionType agora é compatível com a função
        questions = await generateDynamicQuestions(subject, 15, sessionType)
      }
      
      if (questions.length > 0) {
        const session: StudySession = {
          id: Date.now().toString(),
          subject,
          questions,
          currentQuestionIndex: 0,
          score: 0,
          completed: false,
          startTime: new Date(),
          sessionType
        }
        
        setActiveStudySession(session)
        setCurrentQuestion(questions[0])
        setCurrentQuestionIndex(0)
        setSelectedAnswer(null)
        setShowStudyModal(true)
      }
    } catch (error) {
      console.error('Erro ao iniciar sessão:', error)
    } finally {
      setIsLoadingWebQuestions(false)
    }
  }

  const continueStudySession = async () => {
    if (!activeStudySession) return
    
    setIsLoadingWebQuestions(true)
    setShowContinueModal(false)
    
    try {
      let newQuestions: Question[] = []
      
      if (activeStudySession.sessionType === 'edital') {
        const currentEdital = uploadedEditais.find(e => 
          activeStudySession.questions.some(q => q.id.includes(e.id))
        )
        if (currentEdital) {
          newQuestions = await generateQuestionsFromEdital(currentEdital, 15)
        }
      } else {
        // CORREÇÃO: sessionType agora é compatível
        newQuestions = await generateDynamicQuestions(
          activeStudySession.subject, 
          15, 
          activeStudySession.sessionType
        )
      }
      
      if (newQuestions.length > 0) {
        const continuedSession: StudySession = {
          ...activeStudySession,
          id: Date.now().toString(),
          questions: newQuestions,
          currentQuestionIndex: 0,
          score: 0,
          completed: false,
          startTime: new Date()
        }
        
        setActiveStudySession(continuedSession)
        setCurrentQuestion(newQuestions[0])
        setCurrentQuestionIndex(0)
        setSelectedAnswer(null)
      }
    } catch (error) {
      console.error('Erro ao continuar sessão:', error)
    } finally {
      setIsLoadingWebQuestions(false)
    }
  }

  const handleAnswer = (answerIndex: number) => {
    if (!activeStudySession || !currentQuestion || selectedAnswer !== null) return
    
    setSelectedAnswer(answerIndex)
    const isCorrect = answerIndex === currentQuestion.correct_answer
    
    if (isCorrect) {
      setScore(prev => prev + 1)
    }
    
    setQuestionsAnswered(prev => prev + 1)
    
    setTimeout(() => {
      if (activeStudySession && currentQuestionIndex < activeStudySession.questions.length - 1) {
        const nextIndex = currentQuestionIndex + 1
        setCurrentQuestionIndex(nextIndex)
        setCurrentQuestion(activeStudySession.questions[nextIndex])
        setSelectedAnswer(null)
      } else {
        const completedSession = {
          ...activeStudySession,
          completed: true,
          endTime: new Date(),
          score: activeStudySession.score + (isCorrect ? 1 : 0)
        }
        
        setActiveStudySession(completedSession)
        setShowContinueModal(true)
      }
    }, 2000)
  }

  const analyzeEdital = async () => {
    if (!editalContent.trim()) return

    setIsAnalyzingEdital(true)
    try {
      // Simulação de análise avançada de edital
      setTimeout(() => {
        // Análise inteligente do conteúdo
        const contentLower = editalContent.toLowerCase()
        const detectedTopics: string[] = []
        
        if (contentLower.includes('zoonose') || contentLower.includes('vetor') || contentLower.includes('controle')) {
          detectedTopics.push('Controle de Zoonoses', 'Vigilância Epidemiológica')
        }
        if (contentLower.includes('sanitária') || contentLower.includes('sanitaria') || contentLower.includes('anvisa')) {
          detectedTopics.push('Vigilância Sanitária', 'Legislação Sanitária')
        }
        if (contentLower.includes('epidemiológica') || contentLower.includes('epidemiologica')) {
          detectedTopics.push('Epidemiologia', 'Investigação de Surtos')
        }
        if (contentLower.includes('saúde pública') || contentLower.includes('saude publica')) {
          detectedTopics.push('Saúde Pública', 'Políticas de Saúde')
        }
        
        // CORREÇÃO: Usando Array.from para evitar problema com Set
        const uniqueTopics = Array.from(new Set(detectedTopics.length > 0 ? detectedTopics : 
          ['Conhecimentos Gerais', 'Legislação Aplicada', 'Matérias Específicas']))
        
        const analysis = {
          main_topics: uniqueTopics.slice(0, 6),
          question_count: 20,
          estimated_study_time: 120,
          confidence: 'Alta'
        }
        
        setAnalysisResult(analysis)
        
        const newEdital: Edital = {
          id: Date.now().toString(),
          name: editalName || 'Edital Analisado',
          institution: editalInstitution || 'Instituição Não Especificada',
          year: editalYear,
          topics: analysis.main_topics,
          content: editalContent,
          concurso_type: selectedConcurso,
          analyzed: true
        }
        
        setUploadedEditais(prev => [newEdital, ...prev])
        
        // Atualizar contexto do chatbot com o novo edital
        setAiContext(prev => ({
          ...prev,
          currentEdital: newEdital
        }))
        
        setIsAnalyzingEdital(false)
        
        // Limpar formulário
        setEditalContent('')
        setEditalName('')
        setEditalInstitution('')
        
      }, 3000)
      
    } catch (error) {
      console.error('Erro ao analisar edital:', error)
      alert('Erro ao analisar edital. Tente novamente.')
      setIsAnalyzingEdital(false)
    }
  }

  const loadWebEditais = async (concursoId: string) => {
    try {
      const mockEditais: Edital[] = [
        {
          id: 'web_1',
          name: 'Concurso Agente de Zoonoses 2024',
          institution: 'Prefeitura Municipal de São Paulo',
          year: 2024,
          topics: ['Vigilância Epidemiológica', 'Controle de Vetores', 'Legislação Sanitária'],
          concurso_type: 'zoonoses'
        },
        {
          id: 'web_2',
          name: 'Concurso Vigilância Sanitária 2024',
          institution: 'Prefeitura do Rio de Janeiro',
          year: 2024,
          topics: ['Legislação Sanitária', 'Boas Práticas', 'Fiscalização'],
          concurso_type: 'vigilancia-sanitaria'
        }
      ]
      setWebEditais(mockEditais.filter(edital => edital.concurso_type === concursoId))
    } catch (error) {
      console.error('Erro ao carregar editais:', error)
    }
  }

  const handleConcursoSelect = (concursoId: string) => {
    setSelectedConcurso(concursoId)
    setActiveTab('study')
    loadWebEditais(concursoId)
  }

  const handleSubjectSelect = (subjectId: string) => {
    setSelectedSubject(subjectId)
    setAiContext(prev => ({
      ...prev,
      currentSubject: subjectId,
      currentEdital: undefined // Limpar edital quando muda matéria
    }))
  }

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim() || isLoadingChat) return

    const userMessage = chatInput
    setChatInput('')
    setChatMessages(prev => [...prev, { text: userMessage, isUser: true }])
    setIsLoadingChat(true)

    try {
      const response = await advancedChatAI(userMessage, aiContext)
      setChatMessages(prev => [...prev, { text: response, isUser: false }])
    } catch (error) {
      console.error('Erro no chat:', error)
      setChatMessages(prev => [...prev, { 
        text: 'Desculpe, estou com problemas técnicos. Por favor, tente novamente.', 
        isUser: false 
      }])
    } finally {
      setIsLoadingChat(false)
    }
  }

  const getConcursoSubjects = () => {
    if (!selectedConcurso) return []
    const concurso = concursoTypes.find(c => c.id === selectedConcurso)
    if (!concurso) return []
    
    const specificSubjects = concurso.subjects.map(subjectId => allSubjects[subjectId]).filter(Boolean)
    const commonSubjects = concurso.common_subjects.map(subjectId => allSubjects[subjectId]).filter(Boolean)
    
    return [...specificSubjects, ...commonSubjects]
  }

  const accuracy = questionsAnswered > 0 ? (score / questionsAnswered) * 100 : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <Crown className="text-yellow-500" size={32} />
                Sistema Inteligente de Estudos
              </h1>
              <p className="text-gray-600 mt-2">
                IA Avançada para sua preparação - Questões Dinâmicas e Personalizadas
              </p>
            </div>
            
            <div className="flex gap-4">
              <div className="text-center bg-blue-50 rounded-lg p-3 min-w-[100px]">
                <div className="text-2xl font-bold text-blue-600">{score}</div>
                <div className="text-sm text-blue-500">Acertos</div>
              </div>
              <div className="text-center bg-green-50 rounded-lg p-3 min-w-[100px]">
                <div className="text-2xl font-bold text-green-600">
                  {Math.round(accuracy)}%
                </div>
                <div className="text-sm text-green-500">Precisão</div>
              </div>
              <div className="text-center bg-purple-50 rounded-lg p-3 min-w-[100px]">
                <div className="text-2xl font-bold text-purple-600">
                  {questionsAnswered}
                </div>
                <div className="text-sm text-purple-500">Respondidas</div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-gray-200 mt-6 overflow-x-auto">
            <button
              onClick={() => setActiveTab('concurso')}
              className={`flex items-center gap-2 px-4 py-2 font-medium whitespace-nowrap ${
                activeTab === 'concurso'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Rocket size={18} />
              Meu Concurso
            </button>
            <button
              onClick={() => setActiveTab('study')}
              disabled={!selectedConcurso}
              className={`flex items-center gap-2 px-4 py-2 font-medium whitespace-nowrap ${
                activeTab === 'study'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              } ${!selectedConcurso ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <BookOpen size={18} />
              Simulados IA
            </button>
            <button
              onClick={() => setActiveTab('edital')}
              disabled={!selectedConcurso}
              className={`flex items-center gap-2 px-4 py-2 font-medium whitespace-nowrap ${
                activeTab === 'edital'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              } ${!selectedConcurso ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <FileText size={18} />
              Análise IA
            </button>
            <button
              onClick={() => setActiveTab('progress')}
              className={`flex items-center gap-2 px-4 py-2 font-medium whitespace-nowrap ${
                activeTab === 'progress'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <TrendingUp size={18} />
              Progresso
            </button>
          </div>
        </div>

        {/* Conteúdo baseado na aba ativa */}
        {activeTab === 'concurso' && (
          <ConcursoSelector 
            concursoTypes={concursoTypes}
            selectedConcurso={selectedConcurso}
            onConcursoSelect={handleConcursoSelect}
          />
        )}

        {activeTab === 'study' && selectedConcurso && (
          <StudyInterface
            subjects={getConcursoSubjects()}
            selectedSubject={selectedSubject}
            onSubjectSelect={handleSubjectSelect}
            onStartStudy={startStudySession}
            isLoading={isLoadingWebQuestions}
            chatMessages={chatMessages}
            chatInput={chatInput}
            setChatInput={setChatInput}
            isLoadingChat={isLoadingChat}
            onChatSubmit={handleChatSubmit}
            uploadedEditais={uploadedEditais}
          />
        )}

        {activeTab === 'edital' && selectedConcurso && (
          <EditalInterface
            uploadedEditais={uploadedEditais}
            webEditais={webEditais}
            editalContent={editalContent}
            setEditalContent={setEditalContent}
            editalName={editalName}
            setEditalName={setEditalName}
            editalInstitution={editalInstitution}
            setEditalInstitution={setEditalInstitution}
            editalYear={editalYear}
            setEditalYear={setEditalYear}
            isAnalyzingEdital={isAnalyzingEdital}
            analysisResult={analysisResult}
            onAnalyzeEdital={analyzeEdital}
            onGenerateQuestions={startStudySession}
            selectedConcurso={selectedConcurso}
            concursoTypes={concursoTypes}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressDashboard
            accuracy={accuracy}
            questionsAnswered={questionsAnswered}
            score={score}
          />
        )}

        {showStudyModal && activeStudySession && (
          <StudyModal
            session={activeStudySession}
            currentQuestion={currentQuestion}
            currentQuestionIndex={currentQuestionIndex}
            selectedAnswer={selectedAnswer}
            onAnswer={handleAnswer}
            onClose={() => {
              setShowStudyModal(false)
              setActiveStudySession(null)
            }}
          />
        )}

        {showContinueModal && (
          <ContinueModal
            onContinue={continueStudySession}
            onClose={() => setShowContinueModal(false)}
            isLoading={isLoadingWebQuestions}
            sessionType={activeStudySession?.sessionType}
          />
        )}
      </div>
    </div>
  )
}

// Componente para seleção de concurso
function ConcursoSelector({ concursoTypes, selectedConcurso, onConcursoSelect }: any) {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-3">Qual é o seu concurso?</h2>
        <p className="text-gray-600 text-lg">
          Selecione o tipo de concurso para personalizar seus estudos
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {concursoTypes.map((concurso: any) => (
          <div
            key={concurso.id}
            className={`border-2 rounded-2xl p-6 cursor-pointer transition-all transform hover:scale-105 hover:shadow-lg ${
              selectedConcurso === concurso.id
                ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                : 'border-gray-200 hover:border-blue-300'
            }`}
            onClick={() => onConcursoSelect(concurso.id)}
          >
            <div className={`${concurso.color} w-16 h-16 rounded-xl flex items-center justify-center text-white mb-4 mx-auto`}>
              {concurso.icon}
            </div>
            
            <h3 className="text-xl font-bold text-gray-800 mb-2 text-center">{concurso.name}</h3>
            <p className="text-gray-600 text-sm mb-4 text-center">{concurso.description}</p>
            
            <div className="flex justify-center">
              <div className="bg-gray-100 rounded-full px-3 py-1">
                <span className="text-xs text-gray-700">
                  {concurso.subjects.length + concurso.common_subjects.length} matérias
                </span>
              </div>
            </div>

            <button className={`w-full mt-4 py-2 rounded-lg transition-colors font-medium ${
              selectedConcurso === concurso.id
                ? 'bg-blue-500 text-white hover:bg-blue-600'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}>
              {selectedConcurso === concurso.id ? 'Selecionado ✓' : 'Selecionar Concurso'}
            </button>
          </div>
        ))}
      </div>

      {selectedConcurso && (
        <div className="mt-8 p-4 bg-green-50 rounded-lg border border-green-200">
          <div className="flex items-center gap-2 text-green-800">
            <Star className="w-5 h-5" />
            <span className="font-semibold">Concurso selecionado!</span>
          </div>
          <p className="text-green-700 text-sm mt-1">
            Agora você pode acessar simulados personalizados e análise de editais.
          </p>
        </div>
      )}
    </div>
  )
}

// Componente para interface de estudos
function StudyInterface({ 
  subjects, 
  selectedSubject, 
  onSubjectSelect, 
  onStartStudy, 
  isLoading,
  chatMessages,
  chatInput,
  setChatInput,
  isLoadingChat,
  onChatSubmit,
  uploadedEditais
}: any) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Coluna de Matérias */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <BookOpen className="text-blue-600" size={24} />
            <h2 className="text-2xl font-bold text-gray-800">Simulados Inteligentes</h2>
          </div>
          
          <p className="text-gray-600 mb-6">
            Selecione uma matéria e escolha o tipo de simulado. Questões <strong>diferentes</strong> entre básico e avançado!
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {subjects.map((subject: any) => (
              <div
                key={subject.id}
                className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                  selectedSubject === subject.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
                onClick={() => onSubjectSelect(subject.id)}
              >
                <div className="flex items-center gap-3">
                  <div className={`${subject.color} w-10 h-10 rounded-lg flex items-center justify-center text-white`}>
                    {subject.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{subject.name}</h3>
                    <p className="text-sm text-gray-600">{subject.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {selectedSubject && (
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="font-bold text-lg text-gray-800 mb-4">
                Simulados de {subjects.find((s: any) => s.id === selectedSubject)?.name}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => onStartStudy(selectedSubject, 'basic')}
                  disabled={isLoading}
                  className="bg-green-500 hover:bg-green-600 text-white py-3 px-4 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <BookOpen size={18} />
                  Simulado Básico
                  {isLoading && <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>}
                </button>
                
                <button
                  onClick={() => onStartStudy(selectedSubject, 'advanced')}
                  disabled={isLoading}
                  className="bg-blue-500 hover:bg-blue-600 text-white py-3 px-4 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Target size={18} />
                  Simulado Avançado
                  {isLoading && <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>}
                </button>

                {uploadedEditais.length > 0 && (
                  <button
                    onClick={() => onStartStudy(selectedSubject, 'edital', uploadedEditais[0])}
                    disabled={isLoading}
                    className="bg-purple-500 hover:bg-purple-600 text-white py-3 px-4 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <FileText size={18} />
                    Por Edital
                    {isLoading && <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>}
                  </button>
                )}
              </div>

              <div className="mt-4 text-sm text-gray-600">
                <p>• <strong>Básico:</strong> Conceitos fundamentais e questões introdutórias</p>
                <p>• <strong>Avançado:</strong> Questões complexas e aplicação prática</p>
                <p>• <strong>Por Edital:</strong> Questões específicas baseadas no edital analisado</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Coluna do Chatbot */}
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <Brain className="text-purple-600" size={24} />
          <h2 className="text-xl font-bold text-gray-800">Assistente IA</h2>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4 h-96 mb-4 overflow-y-auto">
          {chatMessages.length === 0 ? (
            <div className="text-center text-gray-500 h-full flex items-center justify-center">
              <div>
                <Brain className="mx-auto mb-2 text-gray-400" size={32} />
                <p>Faça uma pergunta sobre a matéria selecionada!</p>
              </div>
            </div>
          ) : (
            chatMessages.map((message: ChatMessage, index: number) => (
              <div
                key={index}
                className={`mb-3 ${message.isUser ? 'text-right' : 'text-left'}`}
              >
                <div
                  className={`inline-block px-4 py-2 rounded-lg max-w-[80%] ${
                    message.isUser
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-800'
                  }`}
                >
                  {message.text}
                </div>
              </div>
            ))
          )}
          {isLoadingChat && (
            <div className="text-left mb-3">
              <div className="inline-block px-4 py-2 rounded-lg bg-gray-200 text-gray-800">
                <div className="flex items-center gap-2">
                  <div className="animate-pulse">Analisando</div>
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={onChatSubmit} className="flex gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Pergunte sobre a matéria..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isLoadingChat}
          />
          <button
            type="submit"
            disabled={isLoadingChat || !chatInput.trim()}
            className="bg-blue-500 hover:bg-blue-600 text-white rounded-lg px-4 py-2 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  )
}

// Componente para análise de edital
function EditalInterface({
  uploadedEditais,
  webEditais,
  editalContent,
  setEditalContent,
  editalName,
  setEditalName,
  editalInstitution,
  setEditalInstitution,
  editalYear,
  setEditalYear,
  isAnalyzingEdital,
  analysisResult,
  onAnalyzeEdital,
  onGenerateQuestions,
  selectedConcurso,
  concursoTypes
}: any) {
  const [activeEditalTab, setActiveEditalTab] = useState<'upload' | 'web'>('upload')

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <FileText className="text-blue-600" size={24} />
            <h2 className="text-2xl font-bold text-gray-800">Análise Inteligente de Edital</h2>
          </div>

          {/* Tabs para Upload vs Web */}
          <div className="flex border-b border-gray-200 mb-6">
            <button
              onClick={() => setActiveEditalTab('upload')}
              className={`flex items-center gap-2 px-4 py-2 font-medium ${
                activeEditalTab === 'upload'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Upload size={18} />
              Upload de Edital
            </button>
            <button
              onClick={() => setActiveEditalTab('web')}
              className={`flex items-center gap-2 px-4 py-2 font-medium ${
                activeEditalTab === 'web'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Search size={18} />
              Editais da Web
            </button>
          </div>

          {activeEditalTab === 'upload' ? (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome do Edital
                  </label>
                  <input
                    type="text"
                    value={editalName}
                    onChange={(e) => setEditalName(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ex: Concurso Agente de Zoonoses 2024"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Instituição
                  </label>
                  <input
                    type="text"
                    value={editalInstitution}
                    onChange={(e) => setEditalInstitution(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ex: Prefeitura Municipal"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ano do Edital
                </label>
                <input
                  type="number"
                  value={editalYear}
                  onChange={(e) => setEditalYear(parseInt(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cole o conteúdo do edital aqui:
                </label>
                <textarea
                  value={editalContent}
                  onChange={(e) => setEditalContent(e.target.value)}
                  rows={12}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Cole todo o texto do edital aqui. A IA irá analisar e identificar os tópicos principais automaticamente."
                />
              </div>

              <button
                onClick={onAnalyzeEdital}
                disabled={isAnalyzingEdital || !editalContent.trim()}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 px-4 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isAnalyzingEdital ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Analisando com IA...
                  </>
                ) : (
                  <>
                    <Brain size={18} />
                    Analisar Edital com IA
                  </>
                )}
              </button>
            </div>
          ) : (
            <div>
              <h3 className="font-semibold text-gray-800 mb-4">
                Editais Encontrados para {concursoTypes.find((c: any) => c.id === selectedConcurso)?.name}
              </h3>
              
              {webEditais.length > 0 ? (
                <div className="space-y-4">
                  {webEditais.map((edital: any) => (
                    <div key={edital.id} className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-800">{edital.name}</h4>
                      <p className="text-sm text-gray-600">{edital.institution} - {edital.year}</p>
                      <div className="flex gap-2 mt-2">
                        {edital.topics.slice(0, 3).map((topic: string, index: number) => (
                          <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                            {topic}
                          </span>
                        ))}
                      </div>
                      <button
                        onClick={() => onGenerateQuestions('edital', 'edital', edital)}
                        className="mt-3 bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded text-sm"
                      >
                        Gerar Simulado
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-500 py-8">
                  <Search size={32} className="mx-auto mb-2" />
                  <p>Nenhum edital encontrado para este concurso.</p>
                </div>
              )}
            </div>
          )}

          {analysisResult && (
            <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-semibold text-green-800 mb-2 flex items-center gap-2">
                <Zap size={18} />
                Análise Concluída!
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-green-700">Tópicos Identificados:</h4>
                  <ul className="text-sm text-green-600 mt-1">
                    {analysisResult.main_topics.map((topic: string, index: number) => (
                      <li key={index}>• {topic}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-green-700">Recomendações:</h4>
                  <p className="text-sm text-green-600 mt-1">
                    {analysisResult.question_count} questões podem ser geradas
                    <br />
                    Tempo estimado: {analysisResult.estimated_study_time}min
                    <br />
                    Confiança: {analysisResult.confidence}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h3 className="font-bold text-gray-800 mb-4">Editais Analisados</h3>
        
        {uploadedEditais.length > 0 ? (
          <div className="space-y-4">
            {uploadedEditais.map((edital: any) => (
              <div key={edital.id} className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-800">{edital.name}</h4>
                <p className="text-sm text-gray-600">{edital.institution} - {edital.year}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {edital.topics.slice(0, 4).map((topic: string, index: number) => (
                    <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                      {topic}
                    </span>
                  ))}
                  {edital.topics.length > 4 && (
                    <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                      +{edital.topics.length - 4}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => onGenerateQuestions('edital', 'edital', edital)}
                  className="w-full mt-3 bg-purple-500 hover:bg-purple-600 text-white py-2 px-4 rounded text-sm"
                >
                  Criar Simulado
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 py-8">
            <FileText size={32} className="mx-auto mb-2" />
            <p>Nenhum edital analisado ainda.</p>
            <p className="text-sm">Faça upload de um edital para começar.</p>
          </div>
        )}
      </div>
    </div>
  )
}

// Componente para dashboard de progresso
function ProgressDashboard({ accuracy, questionsAnswered, score }: any) {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <TrendingUp className="text-blue-600" size={24} />
        <h2 className="text-2xl font-bold text-gray-800">Meu Progresso</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-blue-50 rounded-xl p-6 text-center">
          <div className="text-3xl font-bold text-blue-600">{questionsAnswered}</div>
          <div className="text-blue-500 font-medium">Questões Respondidas</div>
        </div>
        
        <div className="bg-green-50 rounded-xl p-6 text-center">
          <div className="text-3xl font-bold text-green-600">{score}</div>
          <div className="text-green-500 font-medium">Acertos</div>
        </div>
        
        <div className="bg-purple-50 rounded-xl p-6 text-center">
          <div className="text-3xl font-bold text-purple-600">{Math.round(accuracy)}%</div>
          <div className="text-purple-500 font-medium">Taxa de Acerto</div>
        </div>
      </div>

      <div className="bg-gray-50 rounded-xl p-6">
        <h3 className="font-bold text-gray-800 mb-4">Recomendações de Estudo</h3>
        
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
            <Target className="text-green-500" size={20} />
            <div>
              <h4 className="font-medium text-gray-800">Continue com os simulados</h4>
              <p className="text-sm text-gray-600">Sua taxa de acerto está boa! Mantenha o ritmo.</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
            <BookOpen className="text-blue-500" size={20} />
            <div>
              <h4 className="font-medium text-gray-800">Revise questões erradas</h4>
              <p className="text-sm text-gray-600">Foque nas explicações para melhorar seu desempenho.</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
            <Brain className="text-purple-500" size={20} />
            <div>
              <h4 className="font-medium text-gray-800">Use o assistente IA</h4>
              <p className="text-sm text-gray-600">Tire dúvidas específicas sobre os conteúdos.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Modal de estudo
function StudyModal({
  session,
  currentQuestion,
  currentQuestionIndex,
  selectedAnswer,
  onAnswer,
  onClose
}: any) {
  if (!currentQuestion) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800">
              Simulado {session.sessionType === 'basic' ? 'Básico' : session.sessionType === 'advanced' ? 'Avançado' : 'Por Edital'}
            </h3>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              ✕
            </button>
          </div>

          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Questão {currentQuestionIndex + 1} de {session.questions.length}</span>
              <span className={`px-2 py-1 rounded ${
                currentQuestion.difficulty === 'Fácil' ? 'bg-green-100 text-green-800' :
                currentQuestion.difficulty === 'Médio' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {currentQuestion.difficulty}
              </span>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestionIndex + 1) / session.questions.length) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="mb-6">
            <h4 className="text-lg font-medium text-gray-800 mb-4">{currentQuestion.question}</h4>
            
            <div className="space-y-3">
              {currentQuestion.options.map((option: string, index: number) => (
                <button
                  key={index}
                  onClick={() => onAnswer(index)}
                  disabled={selectedAnswer !== null}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    selectedAnswer === null
                      ? 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                      : selectedAnswer === index
                      ? index === currentQuestion.correct_answer
                        ? 'border-green-500 bg-green-50'
                        : 'border-red-500 bg-red-50'
                      : index === currentQuestion.correct_answer
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200'
                  } ${selectedAnswer !== null ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      selectedAnswer === null
                        ? 'border-gray-300'
                        : selectedAnswer === index
                        ? index === currentQuestion.correct_answer
                          ? 'border-green-500 bg-green-500 text-white'
                          : 'border-red-500 bg-red-500 text-white'
                        : index === currentQuestion.correct_answer
                        ? 'border-green-500 bg-green-500 text-white'
                        : 'border-gray-300'
                    }`}>
                      {selectedAnswer !== null && index === currentQuestion.correct_answer && '✓'}
                      {selectedAnswer === index && index !== currentQuestion.correct_answer && '✕'}
                    </div>
                    <span>{option}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {selectedAnswer !== null && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h5 className="font-medium text-gray-800 mb-2">Explicação:</h5>
              <p className="text-gray-600">{currentQuestion.explanation}</p>
              {currentQuestion.source && (
                <p className="text-sm text-gray-500 mt-2">Fonte: {currentQuestion.source}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Modal de continuar
function ContinueModal({ onContinue, onClose, isLoading, sessionType }: any) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        <div className="text-center">
          <Award className="mx-auto text-yellow-500 mb-4" size={48} />
          
          <h3 className="text-2xl font-bold text-gray-800 mb-2">
            Simulado Concluído!
          </h3>
          
          <p className="text-gray-600 mb-6">
            Você completou este bloco de questões {sessionType === 'basic' ? 'básicas' : sessionType === 'advanced' ? 'avançadas' : 'do edital'}. 
            Deseja continuar com mais 15 questões?
          </p>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 border border-gray-300 text-gray-700 py-3 px-4 rounded-lg font-medium transition-colors hover:bg-gray-50"
            >
              Parar por Aqui
            </button>
            
            <button
              onClick={onContinue}
              disabled={isLoading}
              className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-3 px-4 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  Carregando...
                </>
              ) : (
                <>
                  <Play size={18} />
                  Continuar (+15)
                </>
              )}
            </button>
          </div>
          
          <p className="text-sm text-gray-500 mt-4">
            Novas questões serão geradas dinamicamente pela IA
          </p>
        </div>
      </div>
    </div>
  )
}
