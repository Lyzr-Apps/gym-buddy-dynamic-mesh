'use client'

import { useState, useRef, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, Send, Dumbbell, Apple, Shield, Wrench } from 'lucide-react'

// TypeScript interfaces based on actual agent response structure
interface AgentResult {
  answer: string
  tips: string[]
  safety_notes: string[]
  next_steps: string
}

interface AgentMetadata {
  agent_name: string
  timestamp: string
}

interface AgentResponse {
  status: string
  result: AgentResult
  metadata: AgentMetadata
}

interface Message {
  id: string
  type: 'user' | 'agent'
  content: string
  response?: AgentResponse
  timestamp: Date
}

interface TopicCard {
  id: string
  title: string
  icon: typeof Dumbbell
  question: string
  color: string
}

const AGENT_ID = '69858432e17e33c11eed198b'

const topicCards: TopicCard[] = [
  {
    id: 'training',
    title: 'Training Basics',
    icon: Dumbbell,
    question: 'What are the fundamental principles of strength training for beginners?',
    color: 'bg-green-50 hover:bg-green-100 border-green-200'
  },
  {
    id: 'nutrition',
    title: 'Nutrition 101',
    icon: Apple,
    question: 'What should a beginner know about nutrition for muscle building and recovery?',
    color: 'bg-blue-50 hover:bg-blue-100 border-blue-200'
  },
  {
    id: 'safety',
    title: 'Gym Safety',
    icon: Shield,
    question: 'What are the most important safety rules for gym beginners?',
    color: 'bg-yellow-50 hover:bg-yellow-100 border-yellow-200'
  },
  {
    id: 'equipment',
    title: 'Equipment Guide',
    icon: Wrench,
    question: 'What gym equipment should beginners start with and how to use it?',
    color: 'bg-purple-50 hover:bg-purple-100 border-purple-200'
  }
]

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showTopics, setShowTopics] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || inputMessage.trim()

    if (!textToSend || isLoading) return

    // Hide topic cards after first message
    if (showTopics) {
      setShowTopics(false)
    }

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: textToSend,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsLoading(true)

    try {
      // Call agent using aiAgent.ts
      const result = await callAIAgent(textToSend, AGENT_ID)

      if (result.success && result.response) {
        // Add agent response
        const agentMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'agent',
          content: result.response.result?.answer || 'I received your message!',
          response: result.response as AgentResponse,
          timestamp: new Date()
        }
        setMessages(prev => [...prev, agentMessage])
      } else {
        // Error handling
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'agent',
          content: 'Sorry, I encountered an issue processing your request. Please try again.',
          timestamp: new Date()
        }
        setMessages(prev => [...prev, errorMessage])
      }
    } catch (error) {
      console.error('Error calling agent:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'agent',
        content: 'Sorry, something went wrong. Please try again.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleTopicClick = (question: string) => {
    setInputMessage(question)
    handleSendMessage(question)
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const renderMarkdownContent = (text: string) => {
    // Simple markdown rendering for lists and bold text
    const lines = text.split('\n')
    return (
      <div className="space-y-2">
        {lines.map((line, idx) => {
          // Bold text
          const boldRendered = line.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-gray-900">$1</strong>')

          // Bullet points
          if (line.trim().startsWith('-')) {
            return (
              <div key={idx} className="flex items-start gap-2 ml-4">
                <span className="text-green-500 mt-1">•</span>
                <span dangerouslySetInnerHTML={{ __html: boldRendered.replace(/^-\s*/, '') }} />
              </div>
            )
          }

          // Regular paragraphs
          if (line.trim()) {
            return <p key={idx} dangerouslySetInnerHTML={{ __html: boldRendered }} />
          }

          return <div key={idx} className="h-2" />
        })}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col">
      {/* Fixed Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-[#22C55E] rounded-full flex items-center justify-center">
            <Dumbbell className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#1F2937]">FitStart</h1>
            <p className="text-sm text-gray-500">Your Gym Companion</p>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto pb-32 pt-6"
      >
        <div className="max-w-4xl mx-auto px-4">
          {/* Welcome Message */}
          {messages.length === 0 && (
            <Card className="mb-6 border-none shadow-md">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-[#22C55E] rounded-full flex items-center justify-center mx-auto mb-4">
                    <Dumbbell className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-[#1F2937] mb-2">
                    Hey! I'm your gym buddy.
                  </h2>
                  <p className="text-gray-600 text-lg">
                    What would you like to learn about today?
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Topic Cards */}
          {showTopics && messages.length === 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {topicCards.map((topic) => {
                const IconComponent = topic.icon
                return (
                  <Card
                    key={topic.id}
                    className={`cursor-pointer transition-all border-2 ${topic.color} hover:shadow-lg`}
                    onClick={() => handleTopicClick(topic.question)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                          <IconComponent className="w-5 h-5 text-[#22C55E]" />
                        </div>
                        <CardTitle className="text-lg text-[#1F2937]">
                          {topic.title}
                        </CardTitle>
                      </div>
                    </CardHeader>
                  </Card>
                )
              })}
            </div>
          )}

          {/* Messages */}
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.type === 'user' ? (
                  // User message bubble
                  <div className="bg-[#22C55E] text-white rounded-2xl rounded-tr-sm px-4 py-3 max-w-[80%] shadow-sm">
                    <p className="text-sm leading-relaxed">{message.content}</p>
                  </div>
                ) : (
                  // Agent response card
                  <Card className="max-w-[85%] shadow-md border-none">
                    <CardContent className="pt-6">
                      {/* Main Answer */}
                      <div className="text-[#1F2937] text-sm leading-relaxed mb-4">
                        {renderMarkdownContent(message.content)}
                      </div>

                      {/* Tips Section */}
                      {message.response?.result?.tips && message.response.result.tips.length > 0 && (
                        <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                          <h4 className="font-semibold text-[#1F2937] mb-2 flex items-center gap-2">
                            <span className="text-blue-600">💡</span>
                            Pro Tips
                          </h4>
                          <ul className="space-y-2">
                            {message.response.result.tips.map((tip, idx) => (
                              <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                                <span className="text-blue-500 mt-1">→</span>
                                <span>{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Safety Notes */}
                      {message.response?.result?.safety_notes && message.response.result.safety_notes.length > 0 && (
                        <div className="mt-4 p-4 bg-yellow-50 rounded-lg border border-yellow-100">
                          <h4 className="font-semibold text-[#1F2937] mb-2 flex items-center gap-2">
                            <Shield className="w-4 h-4 text-yellow-600" />
                            Safety First
                          </h4>
                          <ul className="space-y-2">
                            {message.response.result.safety_notes.map((note, idx) => (
                              <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                                <span className="text-yellow-600 mt-1">⚠</span>
                                <span>{note}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Next Steps */}
                      {message.response?.result?.next_steps && (
                        <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-100">
                          <h4 className="font-semibold text-[#1F2937] mb-2 flex items-center gap-2">
                            <span className="text-green-600">🎯</span>
                            Next Steps
                          </h4>
                          <p className="text-sm text-gray-700">{message.response.result.next_steps}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <Card className="shadow-md border-none">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-[#22C55E]" />
                      <span className="text-sm text-gray-500">Thinking...</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      {/* Fixed Input Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Input
              type="text"
              placeholder="Ask about workouts, nutrition, safety..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading}
              className="flex-1 h-12 px-4 rounded-full border-gray-300 focus:border-[#22C55E] focus:ring-[#22C55E] text-[#1F2937]"
            />
            <Button
              onClick={() => handleSendMessage()}
              disabled={!inputMessage.trim() || isLoading}
              className="h-12 w-12 rounded-full bg-[#22C55E] hover:bg-[#16A34A] disabled:bg-gray-300 disabled:cursor-not-allowed shadow-md"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin text-white" />
              ) : (
                <Send className="w-5 h-5 text-white" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
