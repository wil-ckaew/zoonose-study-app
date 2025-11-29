'use client'

import { useState } from 'react'
import { Brain, MessageCircle, Send } from 'lucide-react'

interface ChatMessage {
  text: string
  isUser: boolean
}

export default function ChatBot() {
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
    
    if (lowerMessage.includes('prevenção') || lowerMessage.includes('prevenir')) {
      if (lowerMessage.includes('raiva')) {
        return 'PREVENÇÃO DA RAIVA:\n• Vacinação anual de cães e gatos\n• Controle de animais errantes\n• Profilaxia pós-exposição em humanos\n• Evitar contato com animais silvestres\n• Notificação imediata de casos suspeitos'
      }
      if (lowerMessage.includes('leishmaniose')) {
        return 'PREVENÇÃO DA LEISHMANIOSE:\n• Uso de telas em janelas e portas\n• Aplicação de inseticidas\n• Coleiras repelentes em cães\n• Evitar exposição no crepúsculo\n• Controle ambiental (limpeza de quintais)'
      }
      return 'PREVENÇÃO EM ZOONOSES:\n• Vacinação animal\n• Controle de vetores\n• Saneamento ambiental\n• Uso de EPIs\n• Educação em saúde\n• Notificação de casos'
    }
    
    if (lowerMessage.includes('legislação') || lowerMessage.includes('leis')) {
      return 'LEGISLAÇÃO EM ZOONOSES:\n• Portaria GM/MS 1.138/2014 - Lista de doenças de notificação compulsória\n• Lei 8.080/1990 - Lei Orgânica da Saúde\n• Lei 6.259/1975 - Vigilância Epidemiológica\n• Decreto 7.616/2011 - Sistema Nacional de Vigilância Sanitária'
    }
    
    if (lowerMessage.includes('sintoma') || lowerMessage.includes('sintomas')) {
      if (lowerMessage.includes('dengue')) {
        return 'SINTOMAS DA DENGUE:\n• Febre alta (39°-40°C)\n• Dor retroorbital (atrás dos olhos)\n• Dor muscular e articular intensa\n• Cefaleia (dor de cabeça)\n• Prostração (cansaço extremo)\n• Náuseas e vômitos\n• Manchas vermelhas na pele'
      }
      if (lowerMessage.includes('raiva')) {
        return 'SINTOMAS DA RAIVA HUMANA:\n• FASE PRODRÔMICA: febre, mal-estar, formigamento\n• FASE NEUROLÓGICA: agitação, hidrofobia, aerofobia\n• FASE DE COMA: paralisia, evolui para óbito'
      }
    }
    
    if (lowerMessage.includes('raiva')) {
      return 'RAIVA:\n• Agente: Vírus RNA (Lyssavirus)\n• Transmissão: Mordida de animais infectados\n• Reservatórios: Cães, gatos, morcegos\n• Período de incubação: 30-90 dias\n• Letalidade: Quase 100% após sintomas'
    }
    
    if (lowerMessage.includes('leishmaniose')) {
      return 'LEISHMANIOSE:\n• Agente: Protozoário Leishmania\n• Vetor: Flebotomíneos (mosquito-palha)\n• Formas: Visceral (calazar) e Tegumentar\n• Reservatórios: Cães, raposas, roedores'
    }
    
    if (lowerMessage.includes('oi') || lowerMessage.includes('olá')) {
      return 'Olá! Sou seu assistente especializado em Zoonoses. Posso ajudar com:\n• Informações sobre doenças\n• Sintomas e diagnóstico\n• Prevenção e controle\n• Legislação sanitária\n• Dúvidas sobre concursos'
    }
    
    return 'Como assistente especializado em zoonoses, posso ajudar com informações sobre doenças, prevenção, legislação e controle de vetores. Por favor, faça uma pergunta mais específica!'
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
            <p className="text-sm mt-2">Pergunte sobre zoonoses, prevenção, legislação...</p>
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
