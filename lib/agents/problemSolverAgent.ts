import { BaseAgent, AgentResponse, AgentMessage } from './baseAgent'

export class ProblemSolverAgent extends BaseAgent {
  constructor() {
    super(
      'Problem Solver Agent',
      'General problem solving and creative solutions',
      ['problem_solving', 'creative_thinking', 'troubleshooting', 'solution_design', 'decision_making']
    )
  }

  async canHandle(task: string): Promise<number> {
    const problemSolvingKeywords = [
      'solve', 'fix', 'problem', 'issue', 'challenge', 'trouble',
      'solution', 'resolve', 'overcome', 'handle', 'deal with',
      'improve', 'optimize', 'enhance', 'better way'
    ]

    const taskLower = task.toLowerCase()
    const matchCount = problemSolvingKeywords.filter(keyword =>
      taskLower.includes(keyword)
    ).length

    const hasQuestionMark = task.includes('?')

    return Math.min((matchCount * 0.3) + (hasQuestionMark ? 0.2 : 0), 0.9)
  }

  async execute(task: string, context?: any): Promise<AgentResponse> {
    const messages: AgentMessage[] = [
      {
        role: 'system',
        content: `You are a Problem Solver Agent specialized in finding creative and effective solutions.
Your role is to:
1. Understand the problem thoroughly
2. Identify root causes
3. Generate multiple solution approaches
4. Evaluate solutions for feasibility and effectiveness
5. Recommend the best course of action
6. Consider edge cases and potential obstacles

Think creatively and systematically.`
      },
      {
        role: 'user',
        content: `Problem to solve: ${task}\n\n${context?.constraints ? `Constraints: ${context.constraints}\n\n` : ''}Provide a comprehensive solution with reasoning.`
      }
    ]

    const result = await this.makeAPICall(messages)

    return {
      success: true,
      result: result,
      confidence: 0.8,
      reasoning: 'Applied systematic problem-solving approach with creative thinking'
    }
  }
}
