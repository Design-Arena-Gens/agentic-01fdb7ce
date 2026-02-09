'use client'

import { useState, useEffect, useRef } from 'react'

interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
}

interface AgentActivity {
  agentName: string
  action: string
  status: 'thinking' | 'executing' | 'completed' | 'failed'
  result?: string
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [agentActivities, setAgentActivities] = useState<AgentActivity[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, agentActivities])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)
    setAgentActivities([])

    try {
      const response = await fetch('/api/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input })
      })

      if (!response.ok) throw new Error('Failed to process request')

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let assistantMessage = ''

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value)
          const lines = chunk.split('\n')

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6))

                if (data.type === 'agent_activity') {
                  setAgentActivities(prev => {
                    const existing = prev.findIndex(a => a.agentName === data.agentName)
                    if (existing >= 0) {
                      const updated = [...prev]
                      updated[existing] = data
                      return updated
                    }
                    return [...prev, data]
                  })
                } else if (data.type === 'message') {
                  assistantMessage = data.content
                } else if (data.type === 'done') {
                  const finalMessage: Message = {
                    id: Date.now().toString(),
                    role: 'assistant',
                    content: assistantMessage,
                    timestamp: new Date()
                  }
                  setMessages(prev => [...prev, finalMessage])
                }
              } catch (e) {
                console.error('Error parsing SSE data:', e)
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Error:', error)
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: 'system',
        content: 'Error processing request. Please try again.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
      setAgentActivities([])
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-6 bg-gray-50">
      <div className="w-full max-w-6xl flex-1 flex flex-col">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">AGI Personal Assistant</h1>
          <p className="text-gray-600">Self-improving multi-agent system for complex task execution</p>
        </div>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-lg shadow-lg flex flex-col" style={{ maxHeight: '70vh' }}>
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800">Conversation</h2>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="text-center text-gray-500 py-12">
                  <p className="text-lg mb-2">Welcome to your AGI Assistant</p>
                  <p className="text-sm">Ask me anything - I'll coordinate multiple agents to find the best solution</p>
                </div>
              )}

              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-4 ${
                      message.role === 'user'
                        ? 'bg-blue-500 text-white'
                        : message.role === 'system'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-gray-200 text-gray-800'
                    }`}
                  >
                    <div className="text-sm font-semibold mb-1">
                      {message.role === 'user' ? 'You' : message.role === 'system' ? 'System' : 'Assistant'}
                    </div>
                    <div className="whitespace-pre-wrap">{message.content}</div>
                    <div className="text-xs mt-2 opacity-70">
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Describe your task..."
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed font-semibold transition-colors"
                >
                  {loading ? 'Processing...' : 'Send'}
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white rounded-lg shadow-lg flex flex-col" style={{ maxHeight: '70vh' }}>
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800">Agent Activity</h2>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {agentActivities.length === 0 && !loading && (
                <div className="text-center text-gray-500 py-8">
                  <p className="text-sm">No active agents</p>
                </div>
              )}

              {agentActivities.map((activity, idx) => (
                <div
                  key={idx}
                  className={`border rounded-lg p-3 ${
                    activity.status === 'completed'
                      ? 'border-green-300 bg-green-50'
                      : activity.status === 'failed'
                      ? 'border-red-300 bg-red-50'
                      : activity.status === 'executing'
                      ? 'border-blue-300 bg-blue-50'
                      : 'border-yellow-300 bg-yellow-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-semibold text-gray-800">{activity.agentName}</div>
                    <div
                      className={`text-xs px-2 py-1 rounded ${
                        activity.status === 'completed'
                          ? 'bg-green-200 text-green-800'
                          : activity.status === 'failed'
                          ? 'bg-red-200 text-red-800'
                          : activity.status === 'executing'
                          ? 'bg-blue-200 text-blue-800'
                          : 'bg-yellow-200 text-yellow-800'
                      }`}
                    >
                      {activity.status}
                    </div>
                  </div>
                  <div className="text-sm text-gray-700">{activity.action}</div>
                  {activity.result && (
                    <div className="text-xs text-gray-600 mt-2 pt-2 border-t border-gray-200">
                      {activity.result}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
