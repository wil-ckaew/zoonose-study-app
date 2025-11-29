'use client'

import { useState, useEffect } from 'react'
import { Brain, Target, TrendingUp, MessageCircle, BookOpen, Clock, Send, Download, Upload, Search, FileText, Bookmark, Play, ArrowLeft, Award, BarChart3 } from 'lucide-react'

interface Question {
  id: string
  question: string
  options: string[]
  correct_answer: number
  explanation: string
  topic: string
  difficulty: string
  source?: string
}

interface UserProgress {
  user_id: string
  total_questions: number
  correct_answers: number
  weak_topics: string[]
  strong_topics: string[]
  last_studied: string
}

interface StudyPlan {
  user_id: string
  topics: StudyTopic[]
  recommended_daily_time: number
  priority_order: string[]
}

interface StudyTopic {
  name: string
  priority: number
  estimated_time: number
  resources: string[]
  completed: boolean
}

interface ChatMessage {
  text: string
  isUser: boolean
}

interface Edital {
  id: string
  name: string
  institution: string
  year: number
  topics: string[]
  fileUrl?: string
}

interface StudySession {
  id: string
  editalId: string
  questions: Question[]
  currentQuestionIndex: number
  score: number
  completed: boolean
  startTime: Date
  endTime?: Date
}

export default function StudyInterface() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [questionsAnswered, setQuestionsAnswered] = useState(0)
  const [userProgress, setUserProgress] = useState<UserProgress | null>(null)
  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(null)
  const [activeTab, setActiveTab] = useState<'study' | 'progress' | 'plan' | 'edital' | 'search'>('study')
  const [currentEdital, setCurrentEdital] = useState<Edital | null>(null)
  const [isLoadingWebQuestions, setIsLoadingWebQuestions] = useState(false)
  const [activeStudySession, setActiveStudySession] = useState<StudySession | null>(null)
  const [showStudyModal, setShowStudyModal] = useState(false)

  // Banco de questões múltiplas para demonstração
  const questionBank: Question[] = [
    {
      id: '1',
      question: 'Qual é o agente etiológico da Raiva?',
      options: [
        'Vírus RNA',
        'Bactéria',
        'Fungo',
        'Protozoário'
      ],
      correct_answer: 0,
      explanation: 'A Raiva é causada por um vírus do gênero Lyssavirus, família Rhabdoviridae, que é um vírus RNA.',
      topic: 'Raiva',
      difficulty: 'Médio',
      source: 'Manual de Zoonoses'
    },
    {
      id: '2',
      question: 'Qual o principal vetor da Leishmaniose Visceral?',
      options: [
        'Aedes aegypti',
        'Flebotomíneos (mosquito-palha)',
        'Triatoma infestans (barbeiro)',
        'Anopheles'
      ],
      correct_answer: 1,
      explanation: 'A Leishmaniose Visceral é transmitida por flebotomíneos, conhecidos popularmente como mosquito-palha.',
      topic: 'Leishmaniose',
      difficulty: 'Médio',
      source: 'Guia de Vigilância Epidemiológica'
    },
    {
      id: '3',
      question: 'Qual destas doenças NÃO é considerada zoonose?',
      options: [
        'Dengue',
        'Raiva',
        'Leptospirose',
        'Hipertensão arterial'
      ],
      correct_answer: 3,
      explanation: 'Hipertensão arterial não é uma zoonose. Zoonoses são doenças transmitidas entre animais e humanos.',
      topic: 'Conceitos Básicos',
      difficulty: 'Fácil',
      source: 'Conceitos em Saúde Pública'
    },
    {
      id: '4',
      question: 'Qual o período de incubação médio da Raiva humana?',
      options: [
        '1-3 dias',
        '30-90 dias',
        '7-14 dias',
        '15-20 dias'
      ],
      correct_answer: 1,
      explanation: 'O período de incubação da Raiva varia de 30 a 90 dias, podendo ser mais curto ou mais longo em alguns casos.',
      topic: 'Raiva',
      difficulty: 'Difícil',
      source: 'Protocolos do Ministério da Saúde'
    },
    {
      id: '5',
      question: 'Qual a principal medida de prevenção da Leptospirose?',
      options: [
        'Vacinação em massa',
        'Controle de roedores e saneamento',
        'Uso de repelentes',
        'Isolamento de casos'
      ],
      correct_answer: 1,
      explanation: 'A prevenção da Leptospirose baseia-se principalmente no controle de roedores e medidas de saneamento ambiental.',
      topic: 'Leptospirose',
      difficulty: 'Médio',
      source: 'Manual de Zoonoses'
    }
  ]

  // Banco de editais de exemplo
  const editalBank: Edital[] = [
    {
      id: '1',
      name: 'Concurso Público para Agente de Zoonoses',
      institution: 'Prefeitura Municipal de São Paulo',
      year: 2024,
      topics: [
        'Vigilância Epidemiológica',
        'Controle de Vetores',
        'Raiva Animal',
        'Leishmaniose',
        'Legislação Sanitária',
        'Ética Profissional'
      ]
    },
    {
      id: '2',
      name: 'Processo Seletivo para Vigilante Sanitário',
      institution: 'Secretaria Estadual de Saúde - RJ',
      year: 2024,
      topics: [
        'Sistema Único de Saúde',
        'Doenças de Notificação Compulsória',
        'Inspeção Sanitária',
        'Controle de Alimentos',
        'Zoonoses Urbanas'
      ]
    },
    {
      id: '3',
      name: 'Edital para Técnico em Zoonoses',
      institution: 'Prefeitura Municipal de Belo Horizonte',
      year: 2023,
      topics: [
        'Epidemiologia das Zoonoses',
        'Métodos de Controle',
        'Educação em Saúde',
        'Técnicas Laboratoriais',
        'Normas do SUS'
      ]
    }
  ]

  const mockUserProgress: UserProgress = {
    user_id: 'default',
    total_questions: 150,
    correct_answers: 120,
    weak_topics: ['Leishmaniose', 'Legislação Sanitária'],
    strong_topics: ['Raiva', 'Controle de Vetores', 'Vigilância Epidemiológica'],
    last_studied: new Date().toISOString()
  }

  const mockStudyPlan: StudyPlan = {
    user_id: 'default',
    topics: [
      {
        name: 'Vigilância Epidemiológica',
        priority: 1,
        estimated_time: 120,
        resources: ['Manual de Vigilância', 'Videoaulas complementares'],
        completed: false
      },
      {
        name: 'Raiva Animal e Humana',
        priority: 1,
        estimated_time: 180,
        resources: ['Guia de Raiva', 'Casos clínicos'],
        completed: true
      },
      {
        name: 'Leishmaniose',
        priority: 2,
        estimated_time: 240,
        resources: ['Protocolos MS', 'Artigos científicos'],
        completed: false
      }
    ],
    recommended_daily_time: 120,
    priority_order: ['Vigilância Epidemiológica', 'Raiva Animal e Humana', 'Leishmaniose']
  }

  // Gerar questões personalizadas baseadas no edital
  const generateEditalQuestions = (edital: Edital): Question[] => {
    const questions: Question[] = []
    
    edital.topics.forEach((topic, index) => {
      questions.push({
        id: `edital-${edital.id}-${index + 1}`,
        question: `Sobre ${topic}, qual afirmação está CORRETA de acordo com o edital ${edital.institution}?`,
        options: [
          'A medida preventiva principal é a vacinação anual',
          'O controle é realizado apenas pelo governo federal',
          'Não há necessidade de notificação compulsória',
          'As ações são exclusivamente curativas'
        ],
        correct_answer: 0,
        explanation: `Baseado no edital ${edital.name}, a vacinação anual é uma das principais medidas preventivas para ${topic}.`,
        topic: topic,
        difficulty: index % 2 === 0 ? 'Médio' : 'Difícil',
        source: `Edital ${edital.institution} - ${edital.year}`
      })

      questions.push({
        id: `edital-${edital.id}-${index + 2}`,
        question: `De acordo com o edital, qual é o principal desafio no controle de ${topic} atualmente?`,
        options: [
          'Falta de recursos financeiros',
          'Resistência a inseticidas',
          'Mudanças climáticas',
          'Todos os anteriores'
        ],
        correct_answer: 3,
        explanation: `O edital ${edital.name} menciona que o controle de ${topic} enfrenta múltiplos desafios incluindo recursos, resistência e fatores ambientais.`,
        topic: topic,
        difficulty: 'Difícil',
        source: `Edital ${edital.institution} - ${edital.year}`
      })
    })

    return questions
  }

  // Iniciar sessão de estudo baseada no edital
  const startEditalStudySession = (edital: Edital) => {
    const questions = generateEditalQuestions(edital)
    const session: StudySession = {
      id: `session-${Date.now()}`,
      editalId: edital.id,
      questions: questions,
      currentQuestionIndex: 0,
      score: 0,
      completed: false,
      startTime: new Date()
    }
    
    setActiveStudySession(session)
    setShowStudyModal(true)
    setCurrentQuestion(questions[0])
  }

  const loadQuestion = async () => {
    try {
      setTimeout(() => {
        setCurrentQuestion(questionBank[currentQuestionIndex])
      }, 300)
    } catch (error) {
      console.error('Erro ao carregar questão:', error)
      setCurrentQuestion(questionBank[currentQuestionIndex])
    }
  }

  const loadUserProgress = async () => {
    try {
      setUserProgress(mockUserProgress)
    } catch (error) {
      console.error('Erro ao carregar progresso:', error)
      setUserProgress(mockUserProgress)
    }
  }

  const loadStudyPlan = async () => {
    try {
      setStudyPlan(mockStudyPlan)
    } catch (error) {
      console.error('Erro ao carregar plano de estudos:', error)
      setStudyPlan(mockStudyPlan)
    }
  }

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null) return

    setSelectedAnswer(index)
    if (currentQuestion && index === currentQuestion.correct_answer) {
      setScore(score + 1)
      
      // Atualizar score da sessão ativa
      if (activeStudySession) {
        setActiveStudySession(prev => prev ? {
          ...prev,
          score: prev.score + 1
        } : null)
      }
    }
    setQuestionsAnswered(questionsAnswered + 1)
  }

  const nextQuestion = () => {
    setSelectedAnswer(null)
    
    if (activeStudySession) {
      // Próxima questão na sessão ativa
      const nextIndex = activeStudySession.currentQuestionIndex + 1
      if (nextIndex < activeStudySession.questions.length) {
        setActiveStudySession(prev => prev ? {
          ...prev,
          currentQuestionIndex: nextIndex
        } : null)
        setCurrentQuestion(activeStudySession.questions[nextIndex])
      } else {
        // Finalizar sessão
        setActiveStudySession(prev => prev ? {
          ...prev,
          completed: true,
          endTime: new Date()
        } : null)
      }
    } else {
      // Próxima questão normal
      const nextIndex = (currentQuestionIndex + 1) % questionBank.length
      setCurrentQuestionIndex(nextIndex)
      loadQuestion()
    }
  }

  const previousQuestion = () => {
    setSelectedAnswer(null)
    
    if (activeStudySession && activeStudySession.currentQuestionIndex > 0) {
      const prevIndex = activeStudySession.currentQuestionIndex - 1
      setActiveStudySession(prev => prev ? {
        ...prev,
        currentQuestionIndex: prevIndex
      } : null)
      setCurrentQuestion(activeStudySession.questions[prevIndex])
    } else if (!activeStudySession) {
      const prevIndex = (currentQuestionIndex - 1 + questionBank.length) % questionBank.length
      setCurrentQuestionIndex(prevIndex)
      loadQuestion()
    }
  }

  // Buscar questões na web baseadas no edital
  const searchWebQuestions = async (topic: string) => {
    setIsLoadingWebQuestions(true)
    try {
      setTimeout(() => {
        const newQuestions: Question[] = [
          {
            id: 'web-1',
            question: `Sobre ${topic}, qual afirmação está CORRETA?`,
            options: [
              'É uma doença não transmissível',
              'Não possui medidas preventivas',
              'Pode ser controlada com vacinação',
              'Não afeta animais domésticos'
            ],
            correct_answer: 2,
            explanation: `Baseado nas melhores práticas para ${topic}, a vacinação é uma das principais medidas de controle.`,
            topic: topic,
            difficulty: 'Médio',
            source: 'Busca Web - Dados Atualizados 2024'
          },
          {
            id: 'web-2',
            question: `Qual o principal desafio no controle de ${topic} atualmente?`,
            options: [
              'Falta de recursos financeiros',
              'Resistência a inseticidas',
              'Mudanças climáticas',
              'Todos os anteriores'
            ],
            correct_answer: 3,
            explanation: `O controle de ${topic} enfrenta múltiplos desafios incluindo recursos, resistência e fatores ambientais.`,
            topic: topic,
            difficulty: 'Difícil',
            source: 'Busca Web - Estudos Recentes'
          }
        ]
        
        // Adiciona as novas questões ao banco
        questionBank.push(...newQuestions)
        setIsLoadingWebQuestions(false)
        alert(`🎯 ${newQuestions.length} novas questões sobre "${topic}" adicionadas!`)
      }, 2000)
    } catch (error) {
      console.error('Erro ao buscar questões:', error)
      setIsLoadingWebQuestions(false)
    }
  }

  // Analisar edital e gerar plano personalizado
  const analyzeEdital = async (edital: Edital) => {
    setCurrentEdital(edital)
    
    // Simula análise de IA do edital
    setTimeout(() => {
      const personalizedPlan: StudyPlan = {
        user_id: 'default',
        topics: edital.topics.map((topic, index) => ({
          name: topic,
          priority: index < 3 ? 1 : 2,
          estimated_time: 120 + (index * 30),
          resources: [
            'Material do edital',
            'Questões anteriores',
            'Videoaulas específicas',
            'Artigos atualizados'
          ],
          completed: false
        })),
        recommended_daily_time: 180,
        priority_order: edital.topics
      }
      
      setStudyPlan(personalizedPlan)
      alert(`📚 Plano de estudos personalizado gerado para o edital: ${edital.name}`)
    }, 1500)
  }

  const closeStudySession = () => {
    setShowStudyModal(false)
    setActiveStudySession(null)
    setCurrentQuestion(questionBank[0])
    setCurrentQuestionIndex(0)
  }

  useEffect(() => {
    loadQuestion()
    loadUserProgress()
    loadStudyPlan()
  }, [])

  const accuracy = questionsAnswered > 0 ? (score / questionsAnswered) * 100 : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <Brain className="text-blue-500" size={32} />
                Estudos Zoonoses IA
              </h1>
              <p className="text-gray-600 mt-2">
                Sistema inteligente de preparação para concursos de zoonoses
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
              onClick={() => setActiveTab('study')}
              className={`flex items-center gap-2 px-4 py-2 font-medium whitespace-nowrap ${
                activeTab === 'study'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <BookOpen size={18} />
              Estudo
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
            <button
              onClick={() => setActiveTab('plan')}
              className={`flex items-center gap-2 px-4 py-2 font-medium whitespace-nowrap ${
                activeTab === 'plan'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Target size={18} />
              Plano de Estudos
            </button>
            <button
              onClick={() => setActiveTab('edital')}
              className={`flex items-center gap-2 px-4 py-2 font-medium whitespace-nowrap ${
                activeTab === 'edital'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <FileText size={18} />
              Analisar Edital
            </button>
            <button
              onClick={() => setActiveTab('search')}
              className={`flex items-center gap-2 px-4 py-2 font-medium whitespace-nowrap ${
                activeTab === 'search'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Search size={18} />
              Buscar Questões Web
            </button>
          </div>
        </div>

        {/* Content based on active tab */}
        {activeTab === 'study' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Question Area */}
            <div className="lg:col-span-2">
              {currentQuestion ? (
                <div className="bg-white rounded-2xl shadow-xl p-6">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                        {currentQuestion.topic}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        currentQuestion.difficulty === 'Fácil' 
                          ? 'bg-green-100 text-green-800'
                          : currentQuestion.difficulty === 'Médio'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {currentQuestion.difficulty}
                      </span>
                    </div>
                    <div className="text-sm text-gray-500">
                      Questão {activeStudySession ? activeStudySession.currentQuestionIndex + 1 : currentQuestionIndex + 1} de {activeStudySession ? activeStudySession.questions.length : questionBank.length}
                    </div>
                  </div>
                  
                  <h2 className="text-xl font-semibold mb-6 text-gray-800 leading-relaxed">
                    {currentQuestion.question}
                  </h2>

                  <div className="space-y-3 mb-6">
                    {currentQuestion.options.map((option, index) => (
                      <button
                        key={index}
                        onClick={() => handleAnswer(index)}
                        disabled={selectedAnswer !== null}
                        className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${
                          selectedAnswer === null
                            ? 'border-gray-200 hover:border-blue-300 hover:bg-blue-50 hover:shadow-md'
                            : index === currentQuestion.correct_answer
                            ? 'border-green-500 bg-green-50 shadow-md'
                            : selectedAnswer === index
                            ? 'border-red-500 bg-red-50 shadow-md'
                            : 'border-gray-200'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-medium ${
                            selectedAnswer === null
                              ? 'border-gray-300 text-gray-500'
                              : index === currentQuestion.correct_answer
                              ? 'border-green-500 bg-green-500 text-white'
                              : selectedAnswer === index
                              ? 'border-red-500 bg-red-500 text-white'
                              : 'border-gray-300 text-gray-500'
                          }`}>
                            {String.fromCharCode(65 + index)}
                          </div>
                          <span className="text-gray-700">{option}</span>
                        </div>
                      </button>
                    ))}
                  </div>

                  {selectedAnswer !== null && (
                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                      <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                        <MessageCircle size={18} />
                        Explicação:
                      </h3>
                      <p className="text-gray-700 leading-relaxed mb-4">
                        {currentQuestion.explanation}
                      </p>
                      {currentQuestion.source && (
                        <p className="text-sm text-gray-500">
                          Fonte: {currentQuestion.source}
                        </p>
                      )}
                      
                      <div className="flex gap-3 mt-6">
                        <button
                          onClick={previousQuestion}
                          className="flex-1 bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors font-medium"
                        >
                          Questão Anterior
                        </button>
                        <button
                          onClick={nextQuestion}
                          className="flex-1 bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium"
                        >
                          Próxima Questão
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedAnswer === null && (
                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={previousQuestion}
                        disabled={activeStudySession ? activeStudySession.currentQuestionIndex === 0 : currentQuestionIndex === 0}
                        className="flex-1 bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Questão Anterior
                      </button>
                      <button
                        onClick={nextQuestion}
                        className="flex-1 bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium"
                      >
                        Pular Questão
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white rounded-2xl shadow-xl p-6 flex items-center justify-center h-64">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-gray-600">Carregando questão...</p>
                  </div>
                </div>
              )}
            </div>

            {/* Chatbot Sidebar */}
            <div className="lg:col-span-1">
              <ChatBot />
            </div>
          </div>
        )}

        {activeTab === 'progress' && userProgress && (
          <ProgressDashboard progress={userProgress} />
        )}

        {activeTab === 'plan' && studyPlan && (
          <StudyPlanView plan={studyPlan} />
        )}

        {activeTab === 'edital' && (
          <EditalAnalyzer 
            editais={editalBank} 
            onEditalSelect={analyzeEdital}
            onStartStudy={startEditalStudySession}
            currentEdital={currentEdital}
          />
        )}

        {activeTab === 'search' && (
          <WebQuestionSearch 
            onSearch={searchWebQuestions}
            isLoading={isLoadingWebQuestions}
          />
        )}
      </div>

      {/* Modal de Estudo do Edital */}
      {showStudyModal && activeStudySession && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Header do Modal */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Sessão de Estudo do Edital</h2>
                  <p className="opacity-90">
                    {editalBank.find(e => e.id === activeStudySession.editalId)?.name}
                  </p>
                </div>
                <button
                  onClick={closeStudySession}
                  className="text-white hover:text-gray-200 transition-colors"
                >
                  <ArrowLeft size={24} />
                </button>
              </div>
              
              {/* Progresso da Sessão */}
              <div className="mt-4">
                <div className="flex justify-between text-sm mb-2">
                  <span>Progresso</span>
                  <span>{activeStudySession.currentQuestionIndex + 1} / {activeStudySession.questions.length}</span>
                </div>
                <div className="w-full bg-white bg-opacity-20 rounded-full h-2">
                  <div 
                    className="bg-green-400 h-2 rounded-full transition-all duration-300"
                    style={{ 
                      width: `${((activeStudySession.currentQuestionIndex + 1) / activeStudySession.questions.length) * 100}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Conteúdo do Modal */}
            <div className="p-6 max-h-[60vh] overflow-y-auto">
              {!activeStudySession.completed ? (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                      {currentQuestion?.topic}
                    </span>
                    <span className="text-sm text-gray-500">
                      Acertos: {activeStudySession.score} / {activeStudySession.currentQuestionIndex}
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold mb-6 text-gray-800">
                    {currentQuestion?.question}
                  </h3>

                  <div className="space-y-3 mb-6">
                    {currentQuestion?.options.map((option, index) => (
                      <button
                        key={index}
                        onClick={() => handleAnswer(index)}
                        disabled={selectedAnswer !== null}
                        className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${
                          selectedAnswer === null
                            ? 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                            : index === currentQuestion.correct_answer
                            ? 'border-green-500 bg-green-50'
                            : selectedAnswer === index
                            ? 'border-red-500 bg-red-50'
                            : 'border-gray-200'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-medium ${
                            selectedAnswer === null
                              ? 'border-gray-300 text-gray-500'
                              : index === currentQuestion.correct_answer
                              ? 'border-green-500 bg-green-500 text-white'
                              : selectedAnswer === index
                              ? 'border-red-500 bg-red-500 text-white'
                              : 'border-gray-300 text-gray-500'
                          }`}>
                            {String.fromCharCode(65 + index)}
                          </div>
                          <span className="text-gray-700">{option}</span>
                        </div>
                      </button>
                    ))}
                  </div>

                  {selectedAnswer !== null && (
                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                      <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                        <MessageCircle size={18} />
                        Explicação:
                      </h4>
                      <p className="text-gray-700 leading-relaxed">
                        {currentQuestion?.explanation}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Award size={64} className="mx-auto text-yellow-500 mb-4" />
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">Sessão Concluída! 🎉</h3>
                  <p className="text-gray-600 mb-6">
                    Você completou o estudo do edital
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{activeStudySession.score}</div>
                      <div className="text-sm text-green-500">Acertos</div>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {Math.round((activeStudySession.score / activeStudySession.questions.length) * 100)}%
                      </div>
                      <div className="text-sm text-blue-500">Precisão</div>
                    </div>
                  </div>

                  <button
                    onClick={closeStudySession}
                    className="bg-blue-500 text-white px-8 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium"
                  >
                    Voltar ao Início
                  </button>
                </div>
              )}
            </div>

            {/* Footer do Modal */}
            {!activeStudySession.completed && (
              <div className="border-t border-gray-200 p-6">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">
                    Baseado no edital selecionado
                  </span>
                  <button
                    onClick={nextQuestion}
                    disabled={selectedAnswer === null}
                    className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {activeStudySession.currentQuestionIndex === activeStudySession.questions.length - 1 ? 'Finalizar Sessão' : 'Próxima Questão'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// Componente para análise de edital - ATUALIZADO
function EditalAnalyzer({ editais, onEditalSelect, onStartStudy, currentEdital }: { 
  editais: Edital[], 
  onEditalSelect: (edital: Edital) => void,
  onStartStudy: (edital: Edital) => void,
  currentEdital: Edital | null 
}) {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setUploadedFile(file)
      // Simular análise do arquivo
      setTimeout(() => {
        const newEdital: Edital = {
          id: 'uploaded-' + Date.now(),
          name: `Edital Analisado - ${file.name}`,
          institution: 'Instituição Detectada',
          year: 2024,
          topics: [
            'Vigilância Epidemiológica',
            'Controle de Vetores',
            'Doenças de Notificação Compulsória',
            'Legislação Sanitária'
          ]
        }
        onEditalSelect(newEdital)
        alert(`📄 Edital "${file.name}" analisado! A IA identificou os tópicos principais.`)
      }, 2000)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Upload de Edital */}
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h3 className="text-xl font-semibold mb-4 text-gray-800 flex items-center gap-2">
          <Upload size={24} />
          Enviar Edital para Análise
        </h3>
        
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center mb-4">
          <FileText size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600 mb-4">
            Faça upload do edital em PDF para análise inteligente
          </p>
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleFileUpload}
            className="hidden"
            id="edital-upload"
          />
          <label
            htmlFor="edital-upload"
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors cursor-pointer inline-block"
          >
            Selecionar Arquivo
          </label>
        </div>

        {uploadedFile && (
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <p className="text-green-700 font-medium">✅ {uploadedFile.name}</p>
            <p className="text-green-600 text-sm mt-1">Arquivo pronto para análise</p>
          </div>
        )}

        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-blue-800 mb-2">Como funciona:</h4>
          <ul className="text-blue-700 text-sm space-y-1">
            <li>• A IA analisa o edital e identifica os tópicos principais</li>
            <li>• Gera plano de estudos personalizado</li>
            <li>• Cria questões específicas para o concurso</li>
            <li>• Prepara sessões de estudo focadas</li>
          </ul>
        </div>
      </div>

      {/* Editais Pré-cadastrados */}
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h3 className="text-xl font-semibold mb-4 text-gray-800 flex items-center gap-2">
          <Bookmark size={24} />
          Editais Pré-cadastrados
        </h3>
        
        <div className="space-y-4">
          {editais.map((edital) => (
            <div
              key={edital.id}
              className={`border-2 rounded-xl p-4 transition-all ${
                currentEdital?.id === edital.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-semibold text-gray-800">{edital.name}</h4>
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
                  {edital.year}
                </span>
              </div>
              <p className="text-gray-600 text-sm mb-3">{edital.institution}</p>
              
              <div className="flex flex-wrap gap-1 mb-4">
                {edital.topics.slice(0, 3).map((topic, index) => (
                  <span key={index} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                    {topic}
                  </span>
                ))}
                {edital.topics.length > 3 && (
                  <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                    +{edital.topics.length - 3}
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => onEditalSelect(edital)}
                  className="flex-1 bg-blue-500 text-white px-3 py-2 rounded text-sm hover:bg-blue-600 transition-colors"
                >
                  Analisar
                </button>
                <button
                  onClick={() => onStartStudy(edital)}
                  className="flex-1 bg-green-500 text-white px-3 py-2 rounded text-sm hover:bg-green-600 transition-colors flex items-center justify-center gap-1"
                >
                  <Play size={14} />
                  Estudar
                </button>
              </div>
            </div>
          ))}
        </div>

        {currentEdital && (
          <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
            <h4 className="font-semibold text-green-800 mb-2">✅ Edital Selecionado:</h4>
            <p className="text-green-700">{currentEdital.name}</p>
            <p className="text-green-600 text-sm">{currentEdital.institution} - {currentEdital.year}</p>
            <button
              onClick={() => onStartStudy(currentEdital)}
              className="mt-3 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors font-medium w-full flex items-center justify-center gap-2"
            >
              <Play size={16} />
              Iniciar Sessão de Estudo
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// Componente para busca de questões na web
function WebQuestionSearch({ onSearch, isLoading }: { 
  onSearch: (topic: string) => void,
  isLoading: boolean 
}) {
  const [searchTopic, setSearchTopic] = useState('')
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Vigilância Epidemiológica',
    'Controle de Vetores',
    'Legislação Sanitária'
  ])

  const handleSearch = () => {
    if (searchTopic.trim()) {
      onSearch(searchTopic)
      // Adiciona à lista de pesquisas recentes
      if (!recentSearches.includes(searchTopic)) {
        setRecentSearches(prev => [searchTopic, ...prev.slice(0, 4)])
      }
      setSearchTopic('')
    }
  }

  const quickSearch = (topic: string) => {
    onSearch(topic)
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <h3 className="text-xl font-semibold mb-6 text-gray-800 flex items-center gap-2">
        <Search size={24} />
        Buscar Questões na Web
      </h3>

      {/* Barra de pesquisa */}
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          value={searchTopic}
          onChange={(e) => setSearchTopic(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Digite um tópico para buscar questões..."
          className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 bg-white text-gray-800"
          disabled={isLoading}
        />
        <button
          onClick={handleSearch}
          disabled={isLoading || !searchTopic.trim()}
          className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <Search size={18} />
          {isLoading ? 'Buscando...' : 'Buscar'}
        </button>
      </div>

      {isLoading && (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Buscando questões atualizadas na web...</p>
          <p className="text-sm text-gray-500 mt-2">Usando IA para encontrar as melhores questões</p>
        </div>
      )}

      {/* Pesquisas rápidas */}
      <div className="mb-6">
        <h4 className="font-semibold text-gray-700 mb-3">Pesquisas Rápidas:</h4>
        <div className="flex flex-wrap gap-2">
          {recentSearches.map((topic, index) => (
            <button
              key={index}
              onClick={() => quickSearch(topic)}
              disabled={isLoading}
              className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 text-sm"
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      {/* Tópicos sugeridos */}
      <div>
        <h4 className="font-semibold text-gray-700 mb-3">Tópicos Sugeridos:</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[
            'Raiva Animal',
            'Leishmaniose Visceral',
            'Dengue e Arboviroses',
            'Leptospirose',
            'Febre Amarela',
            'Esporotricose',
            'Brucelose',
            'Tuberculose Animal',
            'Controle de Roedores'
          ].map((topic, index) => (
            <button
              key={index}
              onClick={() => quickSearch(topic)}
              disabled={isLoading}
              className="bg-blue-50 text-blue-700 px-4 py-3 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50 text-sm text-center"
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
        <h4 className="font-semibold text-green-800 mb-2">🎯 Busca Inteligente:</h4>
        <p className="text-green-700 text-sm">
          Nossa IA busca questões atualizadas em bancos de dados, sites governamentais 
          e materiais oficiais para trazer as questões mais relevantes para seus estudos.
        </p>
      </div>
    </div>
  )
}

// Componente do Chatbot - COMPLETO
function ChatBot() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: ChatMessage = { text: input, isUser: true }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)
    
    try {
      setTimeout(() => {
        const botResponse: ChatMessage = {
          text: getBotResponse(input),
          isUser: false
        }
        setMessages(prev => [...prev, botResponse])
        setIsLoading(false)
      }, 1000)
      
    } catch (error) {
      console.error('Erro no chat:', error)
      const errorMessage: ChatMessage = {
        text: 'Desculpe, ocorreu um erro. Tente novamente.',
        isUser: false
      }
      setMessages(prev => [...prev, errorMessage])
      setIsLoading(false)
    }
  }

  const getBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase()
    
    // Prevenção
    if (lowerMessage.includes('prevenção') || lowerMessage.includes('prevenir') || lowerMessage.includes('prevencao')) {
      if (lowerMessage.includes('raiva')) {
        return 'PREVENÇÃO DA RAIVA:\n• Vacinação anual de cães e gatos\n• Controle de animais errantes\n• Profilaxia pós-exposição em humanos\n• Evitar contato com animais silvestres\n• Notificação imediata de casos suspeitos'
      }
      if (lowerMessage.includes('leishmaniose')) {
        return 'PREVENÇÃO DA LEISHMANIOSE:\n• Uso de telas em janelas e portas\n• Aplicação de inseticidas\n• Coleiras repelentes em cães\n• Evitar exposição no crepúsculo\n• Controle ambiental (limpeza de quintais)'
      }
      if (lowerMessage.includes('dengue')) {
        return 'PREVENÇÃO DA DENGUE:\n• Eliminação de criadouros (pneus, vasos)\n• Uso de repelentes\n• Telas em janelas e portas\n• Limpeza de calhas e ralos\n• Descarte adequado de lixo'
      }
      return 'PREVENÇÃO EM ZOONOSES:\n• Vacinação animal\n• Controle de vetores\n• Saneamento ambiental\n• Uso de EPIs\n• Educação em saúde\n• Notificação de casos'
    }
    
    // Legislação
    if (lowerMessage.includes('legislação') || lowerMessage.includes('leis') || lowerMessage.includes('legislacao') || lowerMessage.includes('normas')) {
      return 'LEGISLAÇÃO EM ZOONOSES:\n• Portaria GM/MS 1.138/2014 - Lista de doenças de notificação compulsória\n• Lei 8.080/1990 - Lei Orgânica da Saúde\n• Lei 6.259/1975 - Vigilância Epidemiológica\n• Decreto 7.616/2011 - Sistema Nacional de Vigilância Sanitária\n• Portarias específicas para cada doença (Raiva, Leishmaniose, etc.)'
    }
    
    // Controle de vetores
    if (lowerMessage.includes('controle') && lowerMessage.includes('vetor')) {
      return 'CONTROLE DE VETORES:\n• Controle químico: inseticidas\n• Controle biológico: peixes larvófagos\n• Controle mecânico: eliminação de criadouros\n• Controle ambiental: saneamento\n• Educação em saúde: orientação à população'
    }
    
    // Sintomas específicos
    if (lowerMessage.includes('sintoma') || lowerMessage.includes('sintomas')) {
      if (lowerMessage.includes('dengue')) {
        return 'SINTOMAS DA DENGUE:\n• Febre alta (39°-40°C)\n• Dor retroorbital (atrás dos olhos)\n• Dor muscular e articular intensa\n• Cefaleia (dor de cabeça)\n• Prostração (cansaço extremo)\n• Náuseas e vômitos\n• Manchas vermelhas na pele\n• Pode evoluir para formas graves com sangramentos'
      }
      if (lowerMessage.includes('raiva')) {
        return 'SINTOMAS DA RAIVA HUMANA:\n• FASE PRODRÔMICA: febre, mal-estar, formigamento no local da mordida\n• FASE NEUROLÓGICA: agitação, hidrofobia (medo de água), aerofobia (medo de ar)\n• FASE DE COMA: paralisia, evolui para óbito\nA doença é quase 100% letal após o início dos sintomas.'
      }
      if (lowerMessage.includes('leishmaniose')) {
        return 'SINTOMAS DA LEISHMANIOSE VISCERAL:\n• Febre irregular de longa duração\n• Perda de peso\n• Aumento do baço e fígado\n• Palidez (anemia)\n• Hemorragias\n• Edemas (inchaços)\nSINTOMAS DA LEISHMANIOSE TEGUMENTAR:\n• Lesões na pele (úlceras)\n• Lesões nas mucosas (boca, nariz)'
      }
    }
    
    // Doenças específicas
    if (lowerMessage.includes('raiva')) {
      return 'RAIVA:\n• Agente: Vírus RNA (Lyssavirus)\n• Transmissão: Mordida de animais infectados\n• Reservatórios: Cães, gatos, morcegos\n• Período de incubação: 30-90 dias\n• Letalidade: Quase 100% após sintomas\n• Prevenção: Vacinação animal e soro antirrábico'
    }
    
    if (lowerMessage.includes('leishmaniose')) {
      return 'LEISHMANIOSE:\n• Agente: Protozoário Leishmania\n• Vetor: Flebotomíneos (mosquito-palha)\n• Formas: Visceral (calazar) e Tegumentar\n• Reservatórios: Cães, raposas, roedores\n• Tratamento: Antimoniais pentavalentes\n• Prevenção: Controle de vetores e reservatórios'
    }
    
    if (lowerMessage.includes('dengue')) {
      return 'DENGUE:\n• Agente: Vírus (4 sorotipos)\n• Vetor: Aedes aegypti\n• Transmissão: Picada da fêmea infectada\n• Período de incubação: 4-10 dias\n• Formas: Clássica e Hemorrágica\n• Prevenção: Controle do mosquito vetor'
    }
    
    if (lowerMessage.includes('leptospirose')) {
      return 'LEPTOSPIROSE:\n• Agente: Bactéria Leptospira\n• Transmissão: Contato com água/urina de ratos\n• Reservatórios: Roedores, cães, bovinos\n• Sintomas: Febre, dor muscular, icterícia\n• Prevenção: Saneamento, controle de roedores\n• Tratamento: Antibióticos (doxiciclina)'
    }
    
    if (lowerMessage.includes('febre amarela')) {
      return 'FEBRE AMARELA:\n• Agente: Vírus (Flavivirus)\n• Vetores: Haemagogus (silvestre), Aedes (urbana)\n• Reservatórios: Primatas não-humanos\n• Sintomas: Febre, icterícia, hemorragias\n• Prevenção: Vacinação\n• Formas: Silvestre e Urbana'
    }
    
    // Saudações
    if (lowerMessage.includes('oi') || lowerMessage.includes('olá') || lowerMessage.includes('ola') || lowerMessage.includes('hello')) {
      return 'Olá! Sou seu assistente especializado em Zoonoses. Posso ajudar com:\n• Informações sobre doenças (Raiva, Leishmaniose, Dengue, etc.)\n• Sintomas e diagnóstico\n• Prevenção e controle\n• Legislação sanitária\n• Controle de vetores\n\nPergunte sobre qualquer tema de zoonoses!'
    }
    
    // Ajuda geral
    if (lowerMessage.includes('ajuda') || lowerMessage.includes('help')) {
      return 'POSSO AJUDAR COM:\n• Doenças: Raiva, Leishmaniose, Dengue, Febre Amarela, Leptospirose, etc.\n• Prevenção: Vacinação, controle de vetores, saneamento\n• Legislação: Leis e portarias do SUS\n• Sintomas: Sinais clínicos das doenças\n• Controle: Medidas de vigilância epidemiológica\n\nFaça uma pergunta específica!'
    }
    
    return 'Como assistente especializado em zoonoses, posso ajudar com informações detalhadas sobre:\n\n• DOENÇAS: Raiva, Leishmaniose, Dengue, Febre Amarela, Leptospirose, Hantavirose, Brucelose, etc.\n• PREVENÇÃO: Vacinação, controle de vetores, medidas de proteção\n• LEGISLAÇÃO: Leis do SUS, portarias, notificação compulsória\n• SINTOMAS: Manifestações clínicas das doenças\n• CONTROLE: Estratégias de vigilância epidemiológica\n\nPor favor, faça uma pergunta mais específica!'
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 h-[600px] flex flex-col">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-800">
        <MessageCircle size={20} />
        Assistente IA de Zoonoses
      </h3>
      
      <div className="flex-1 overflow-y-auto mb-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            <Brain size={48} className="mx-auto mb-3 text-blue-200" />
            <p className="font-medium">Como posso ajudar você hoje?</p>
            <p className="text-sm mt-2">Pergunte sobre zoonoses, prevenção, legislação, controle de vetores...</p>
            <div className="mt-4 space-y-2">
              <button 
                onClick={() => setInput('Quais os sintomas da dengue?')}
                className="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded-lg hover:bg-blue-100 transition-colors"
              >
                Sintomas da dengue
              </button>
              <button 
                onClick={() => setInput('Como prevenir Leishmaniose?')}
                className="text-xs bg-green-50 text-green-600 px-3 py-1 rounded-lg hover:bg-green-100 transition-colors ml-2"
              >
                Prevenção Leishmaniose
              </button>
              <button 
                onClick={() => setInput('Qual a legislação sobre notificação?')}
                className="text-xs bg-purple-50 text-purple-600 px-3 py-1 rounded-lg hover:bg-purple-100 transition-colors ml-2"
              >
                Legislação sanitária
              </button>
            </div>
          </div>
        )}
        
        {messages.map((msg, index) => (
          <div 
            key={index} 
            className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] p-3 rounded-xl whitespace-pre-line ${
              msg.isUser 
                ? 'bg-blue-500 text-white rounded-br-none' 
                : 'bg-gray-100 text-gray-800 rounded-bl-none'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 text-gray-800 p-3 rounded-xl rounded-bl-none">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Pergunte sobre zoonoses..."
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 bg-white text-gray-800 placeholder-gray-500"
          disabled={isLoading}
        />
        <button
          onClick={sendMessage}
          disabled={isLoading || !input.trim()}
          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  )
}

// Componente de Dashboard de Progresso - COMPLETO
function ProgressDashboard({ progress }: { progress: UserProgress }) {
  const totalAccuracy = progress.total_questions > 0 
    ? (progress.correct_answers / progress.total_questions) * 100 
    : 0

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h3 className="text-xl font-semibold mb-6 text-gray-800 flex items-center gap-2">
          <TrendingUp size={24} />
          Estatísticas Gerais
        </h3>
        
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{progress.total_questions}</div>
              <div className="text-sm text-blue-500">Total de Questões</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{progress.correct_answers}</div>
              <div className="text-sm text-green-500">Acertos</div>
            </div>
          </div>
          
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-gray-600 font-medium">Precisão Geral</span>
              <span className="font-semibold text-gray-800">{Math.round(totalAccuracy)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-green-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${totalAccuracy}%` }}
              ></div>
            </div>
          </div>

          <div className="text-center text-sm text-gray-500">
            Último estudo: {new Date(progress.last_studied).toLocaleDateString('pt-BR')}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h3 className="text-xl font-semibold mb-6 text-gray-800 flex items-center gap-2">
          <Target size={24} />
          Análise de Tópicos
        </h3>
        
        <div className="space-y-6">
          <div>
            <h4 className="font-medium text-green-600 mb-3 flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              Tópicos Fortes
            </h4>
            <div className="flex flex-wrap gap-2">
              {progress.strong_topics.map((topic, index) => (
                <span key={index} className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                  {topic}
                </span>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="font-medium text-red-600 mb-3 flex items-center gap-2">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              Tópicos para Melhorar
            </h4>
            <div className="flex flex-wrap gap-2">
              {progress.weak_topics.map((topic, index) => (
                <span key={index} className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm">
                  {topic}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Componente de Plano de Estudos - COMPLETO
function StudyPlanView({ plan }: { plan: StudyPlan }) {
  const [completedTopics, setCompletedTopics] = useState<Set<string>>(
    new Set(plan.topics.filter(t => t.completed).map(t => t.name))
  )

  const toggleTopicCompletion = (topicName: string) => {
    setCompletedTopics(prev => {
      const newSet = new Set(prev)
      if (newSet.has(topicName)) {
        newSet.delete(topicName)
      } else {
        newSet.add(topicName)
      }
      return newSet
    })
  }

  const completedCount = completedTopics.size
  const totalCount = plan.topics.length
  const completionPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-2xl font-semibold text-gray-800 mb-2">Plano de Estudos Personalizado</h3>
          <p className="text-gray-600">
            Recomendação: <strong>{plan.recommended_daily_time} minutos</strong> por dia
          </p>
        </div>
        <div className="text-right">
          <div className="bg-blue-50 text-blue-800 px-4 py-2 rounded-full text-sm font-medium">
            {completedCount}/{totalCount} Concluídos
          </div>
          <div className="w-32 bg-gray-200 rounded-full h-2 mt-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {plan.topics.map((topic, index) => {
          const isCompleted = completedTopics.has(topic.name)
          return (
            <div 
              key={index} 
              className={`border-2 rounded-xl p-4 transition-all ${
                isCompleted 
                  ? 'border-green-200 bg-green-50' 
                  : 'border-gray-200 hover:border-blue-300 bg-white'
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800 text-lg mb-1">{topic.name}</h4>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Clock size={14} />
                      <span>{topic.estimated_time} min</span>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs font-medium ${
                      topic.priority === 1 
                        ? 'bg-red-100 text-red-700'
                        : topic.priority === 2 
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      Prioridade {topic.priority}
                    </div>
                  </div>
                </div>
                
                <button 
                  onClick={() => toggleTopicCompletion(topic.name)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    isCompleted
                      ? 'bg-green-500 text-white hover:bg-green-600'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {isCompleted ? 'Concluído ✓' : 'Marcar'}
                </button>
              </div>
              
              <div className="flex flex-wrap gap-1 mb-3">
                {topic.resources.map((resource, resIndex) => (
                  <span 
                    key={resIndex} 
                    className="bg-white border border-gray-300 text-gray-700 px-2 py-1 rounded text-xs"
                  >
                    {resource}
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h4 className="font-semibold text-blue-800 mb-2">Ordem Recomendada de Estudo:</h4>
        <ol className="list-decimal list-inside text-blue-700 space-y-1">
          {plan.priority_order.map((topic, index) => (
            <li key={index}>{topic}</li>
          ))}
        </ol>
      </div>
    </div>
  )
}
