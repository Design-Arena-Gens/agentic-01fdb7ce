import { BaseAgent, AgentResponse, AgentMessage } from './baseAgent'

export class AnalysisAgent extends BaseAgent {
  constructor() {
    super(
      'Analysis Agent',
      'Data analysis and critical thinking',
      ['data_analysis', 'pattern_recognition', 'evaluation', 'comparison', 'insights']
    )
  }

  async canHandle(task: string): Promise<number> {
    const analysisKeywords = [
      'analyze', 'evaluate', 'assess', 'compare', 'examine',
      'review', 'investigate', 'study', 'interpret', 'critique',
      'pros and cons', 'advantages', 'disadvantages', 'trade-offs',
      'pattern', 'trend', 'insight', 'conclusion'
    ]

    const taskLower = task.toLowerCase()
    const matchCount = analysisKeywords.filter(keyword =>
      taskLower.includes(keyword)
    ).length

    return Math.min(matchCount * 0.35, 0.9)
  }

  async execute(task: string, context?: any): Promise<AgentResponse> {
    const messages: AgentMessage[] = [
      {
        role: 'system',
        content: `You are an Analysis Agent specialized in critical thinking and data analysis.
Your role is to:
1. Perform thorough analysis of information, data, or situations
2. Identify patterns, trends, and insights
3. Evaluate pros and cons
4. Draw logical conclusions
5. Provide actionable recommendations

Use structured thinking and present findings clearly.`
      },
      {
        role: 'user',
        content: `Analysis task: ${task}\n\n${context?.data ? `Data/Context: ${JSON.stringify(context.data)}\n\n` : ''}Provide comprehensive analysis with insights and recommendations.`
      }
    ]

    const result = await this.makeAPICall(messages)

    return {
      success: true,
      result: result,
      confidence: 0.85,
      reasoning: 'Completed thorough analysis with structured evaluation'
    }
  }
}
