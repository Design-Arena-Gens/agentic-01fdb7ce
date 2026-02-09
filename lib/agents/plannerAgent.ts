import { BaseAgent, AgentResponse, AgentMessage } from './baseAgent'

export class PlannerAgent extends BaseAgent {
  constructor() {
    super(
      'Planner Agent',
      'Task decomposition and strategic planning',
      ['task_breakdown', 'strategy_formation', 'workflow_design', 'optimization']
    )
  }

  async canHandle(task: string): Promise<number> {
    const planningKeywords = [
      'plan', 'strategy', 'organize', 'structure', 'breakdown',
      'steps', 'how to', 'approach', 'method', 'process',
      'complex', 'multiple', 'coordinate'
    ]

    const taskLower = task.toLowerCase()
    const matchCount = planningKeywords.filter(keyword =>
      taskLower.includes(keyword)
    ).length

    const isComplex = task.split(' ').length > 15 || task.includes('and') || task.includes(',')

    return Math.min((matchCount * 0.25) + (isComplex ? 0.3 : 0), 0.9)
  }

  async execute(task: string, context?: any): Promise<AgentResponse> {
    const messages: AgentMessage[] = [
      {
        role: 'system',
        content: `You are a Planner Agent specialized in breaking down complex tasks into actionable steps.
Your role is to:
1. Analyze the task requirements
2. Break down complex tasks into smaller subtasks
3. Identify dependencies and optimal execution order
4. Suggest which specialized agents should handle each subtask
5. Create a clear execution strategy

Available agent types: Research Agent, Coding Agent, Analysis Agent, Problem Solver Agent

Provide a detailed plan with numbered steps.`
      },
      {
        role: 'user',
        content: `Task to plan: ${task}\n\nCreate a comprehensive execution plan.`
      }
    ]

    const result = await this.makeAPICall(messages)

    const needsMultipleAgents = this.detectMultiAgentNeed(result)

    return {
      success: true,
      result: result,
      confidence: 0.85,
      reasoning: 'Created strategic plan based on task analysis',
      needsHelp: needsMultipleAgents,
      suggestedAgents: needsMultipleAgents ? this.extractSuggestedAgents(result) : undefined
    }
  }

  private detectMultiAgentNeed(plan: string): boolean {
    const multiAgentIndicators = [
      'research agent', 'coding agent', 'analysis agent',
      'multiple steps', 'then', 'after that', 'finally'
    ]

    return multiAgentIndicators.some(indicator =>
      plan.toLowerCase().includes(indicator)
    )
  }

  private extractSuggestedAgents(plan: string): string[] {
    const agents: string[] = []
    const planLower = plan.toLowerCase()

    if (planLower.includes('research') || planLower.includes('find') || planLower.includes('search')) {
      agents.push('research')
    }
    if (planLower.includes('code') || planLower.includes('program') || planLower.includes('implement')) {
      agents.push('coding')
    }
    if (planLower.includes('analyze') || planLower.includes('evaluate') || planLower.includes('assess')) {
      agents.push('analysis')
    }
    if (planLower.includes('solve') || planLower.includes('problem') || planLower.includes('fix')) {
      agents.push('problem_solver')
    }

    return agents.length > 0 ? agents : ['research', 'analysis']
  }
}
