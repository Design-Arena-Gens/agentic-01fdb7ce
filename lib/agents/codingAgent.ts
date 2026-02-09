import { BaseAgent, AgentResponse, AgentMessage } from './baseAgent'

export class CodingAgent extends BaseAgent {
  constructor() {
    super(
      'Coding Agent',
      'Software development and code generation',
      ['code_writing', 'debugging', 'code_review', 'algorithm_design', 'optimization']
    )
  }

  async canHandle(task: string): Promise<number> {
    const codingKeywords = [
      'code', 'program', 'function', 'algorithm', 'script',
      'develop', 'build', 'create', 'implement', 'write',
      'debug', 'fix', 'optimize', 'refactor',
      'class', 'method', 'api', 'database', 'frontend', 'backend'
    ]

    const taskLower = task.toLowerCase()
    const matchCount = codingKeywords.filter(keyword =>
      taskLower.includes(keyword)
    ).length

    return Math.min(matchCount * 0.35, 0.95)
  }

  async execute(task: string, context?: any): Promise<AgentResponse> {
    const messages: AgentMessage[] = [
      {
        role: 'system',
        content: `You are a Coding Agent specialized in software development.
Your role is to:
1. Write clean, efficient, and well-documented code
2. Debug and fix code issues
3. Optimize algorithms and performance
4. Follow best practices and design patterns
5. Provide explanations for code solutions

Support multiple programming languages including Python, JavaScript, TypeScript, Java, C++, and more.
Always include code comments and explanations.`
      },
      {
        role: 'user',
        content: `Coding task: ${task}\n\n${context?.requirements ? `Requirements: ${context.requirements}\n\n` : ''}Provide a complete solution with code and explanation.`
      }
    ]

    const result = await this.makeAPICall(messages)

    const confidence = this.calculateConfidence(result)

    return {
      success: true,
      result: result,
      confidence: confidence,
      reasoning: 'Generated code solution with best practices'
    }
  }

  private calculateConfidence(result: string): number {
    let confidence = 0.7

    if (result.includes('```')) confidence += 0.1
    if (result.includes('function') || result.includes('class') || result.includes('def')) confidence += 0.1
    if (result.toLowerCase().includes('explanation') || result.toLowerCase().includes('this code')) confidence += 0.05

    return Math.min(confidence, 0.95)
  }
}
