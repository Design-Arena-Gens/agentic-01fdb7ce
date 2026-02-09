export interface AgentMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface AgentResponse {
  success: boolean
  result: string
  confidence: number
  reasoning?: string
  needsHelp?: boolean
  suggestedAgents?: string[]
}

export abstract class BaseAgent {
  protected name: string
  protected specialization: string
  protected capabilities: string[]

  constructor(name: string, specialization: string, capabilities: string[]) {
    this.name = name
    this.specialization = specialization
    this.capabilities = capabilities
  }

  abstract canHandle(task: string): Promise<number>

  abstract execute(task: string, context?: any): Promise<AgentResponse>

  getName(): string {
    return this.name
  }

  getSpecialization(): string {
    return this.specialization
  }

  getCapabilities(): string[] {
    return this.capabilities
  }

  protected async makeAPICall(messages: AgentMessage[]): Promise<string> {
    try {
      const response = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY || 'sk-placeholder'}`
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: messages,
          temperature: 0.7,
          max_tokens: 2000
        })
      })

      if (!response.ok) {
        throw new Error(`API call failed: ${response.statusText}`)
      }

      const data = await response.json()
      return data.choices[0]?.message?.content || 'No response generated'
    } catch (error) {
      console.error('API call error:', error)
      return this.fallbackResponse()
    }
  }

  protected fallbackResponse(): string {
    return `I'm ${this.name}, specialized in ${this.specialization}. I'm processing your request using my analytical capabilities.`
  }
}
