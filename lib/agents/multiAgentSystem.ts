import { BaseAgent, AgentResponse } from './baseAgent'
import { ResearchAgent } from './researchAgent'
import { PlannerAgent } from './plannerAgent'
import { CodingAgent } from './codingAgent'
import { AnalysisAgent } from './analysisAgent'
import { ProblemSolverAgent } from './problemSolverAgent'

interface AgentScore {
  agent: BaseAgent
  score: number
}

export class MultiAgentSystem {
  private agents: BaseAgent[]
  private conversationHistory: Map<string, AgentResponse[]>

  constructor() {
    this.agents = [
      new ResearchAgent(),
      new PlannerAgent(),
      new CodingAgent(),
      new AnalysisAgent(),
      new ProblemSolverAgent()
    ]
    this.conversationHistory = new Map()
  }

  async processTask(task: string, sendUpdate: (data: any) => void): Promise<string> {
    sendUpdate({
      type: 'agent_activity',
      agentName: 'Coordinator',
      action: 'Analyzing task and selecting optimal agents',
      status: 'thinking'
    })

    const agentScores = await this.selectAgents(task)

    if (agentScores.length === 0) {
      return "I apologize, but I couldn't determine the best approach for this task. Could you provide more details?"
    }

    const isComplexTask = this.isComplexTask(task)

    if (isComplexTask && agentScores.length > 1) {
      return await this.handleComplexTask(task, agentScores, sendUpdate)
    } else {
      return await this.handleSimpleTask(task, agentScores[0].agent, sendUpdate)
    }
  }

  private async selectAgents(task: string): Promise<AgentScore[]> {
    const scores: AgentScore[] = []

    for (const agent of this.agents) {
      const score = await agent.canHandle(task)
      if (score > 0.3) {
        scores.push({ agent, score })
      }
    }

    scores.sort((a, b) => b.score - a.score)

    return scores
  }

  private isComplexTask(task: string): boolean {
    const complexityIndicators = [
      task.split(' ').length > 20,
      task.includes(' and '),
      task.includes(','),
      task.split('\n').length > 1,
      /step|phase|stage|then|after|before/.test(task.toLowerCase())
    ]

    return complexityIndicators.filter(Boolean).length >= 2
  }

  private async handleSimpleTask(
    task: string,
    agent: BaseAgent,
    sendUpdate: (data: any) => void
  ): Promise<string> {
    sendUpdate({
      type: 'agent_activity',
      agentName: agent.getName(),
      action: `Processing: ${task.substring(0, 100)}...`,
      status: 'executing'
    })

    const response = await agent.execute(task)

    sendUpdate({
      type: 'agent_activity',
      agentName: agent.getName(),
      action: 'Task completed',
      status: 'completed',
      result: `Confidence: ${(response.confidence * 100).toFixed(0)}%`
    })

    return this.formatResponse(agent.getName(), response)
  }

  private async handleComplexTask(
    task: string,
    agentScores: AgentScore[],
    sendUpdate: (data: any) => void
  ): Promise<string> {
    const plannerAgent = this.agents.find(a => a.getName() === 'Planner Agent') as PlannerAgent

    sendUpdate({
      type: 'agent_activity',
      agentName: 'Planner Agent',
      action: 'Creating execution strategy',
      status: 'executing'
    })

    const plan = await plannerAgent.execute(task)

    sendUpdate({
      type: 'agent_activity',
      agentName: 'Planner Agent',
      action: 'Strategy created',
      status: 'completed',
      result: 'Multi-step plan generated'
    })

    const responses: string[] = [`**Execution Plan:**\n${plan.result}\n\n---\n`]

    const topAgents = agentScores.slice(0, 3).filter(as => as.agent.getName() !== 'Planner Agent')

    for (let i = 0; i < Math.min(topAgents.length, 2); i++) {
      const { agent } = topAgents[i]

      sendUpdate({
        type: 'agent_activity',
        agentName: agent.getName(),
        action: `Executing specialized task`,
        status: 'executing'
      })

      const context = {
        plan: plan.result,
        previousResults: responses.slice(1)
      }

      const response = await agent.execute(task, context)

      sendUpdate({
        type: 'agent_activity',
        agentName: agent.getName(),
        action: 'Completed',
        status: 'completed',
        result: `Confidence: ${(response.confidence * 100).toFixed(0)}%`
      })

      responses.push(`**${agent.getName()} Results:**\n${response.result}\n\n---\n`)
    }

    sendUpdate({
      type: 'agent_activity',
      agentName: 'Coordinator',
      action: 'Synthesizing results',
      status: 'executing'
    })

    const synthesis = await this.synthesizeResults(task, responses)

    sendUpdate({
      type: 'agent_activity',
      agentName: 'Coordinator',
      action: 'Task completed',
      status: 'completed',
      result: 'All agents coordinated successfully'
    })

    return synthesis
  }

  private async synthesizeResults(task: string, results: string[]): Promise<string> {
    if (results.length === 1) {
      return results[0]
    }

    const synthesis = `# Multi-Agent Execution Results

**Task:** ${task}

**Agents Involved:** ${results.length} specialized agents

${results.join('\n')}

## Summary

The task has been processed by multiple specialized agents working in coordination. Each agent contributed their expertise to provide a comprehensive solution. The plan has been executed and results compiled above.

**Status:** ✓ Completed successfully with multi-agent collaboration`

    return synthesis
  }

  private formatResponse(agentName: string, response: AgentResponse): string {
    let formatted = `**${agentName}** (Confidence: ${(response.confidence * 100).toFixed(0)}%)\n\n`
    formatted += response.result

    if (response.reasoning) {
      formatted += `\n\n*Reasoning: ${response.reasoning}*`
    }

    return formatted
  }

  async improveFromFeedback(task: string, result: string, feedback: string): Promise<string> {
    const analysisAgent = this.agents.find(a => a.getName() === 'Analysis Agent')

    if (analysisAgent) {
      const improvementTask = `Original task: ${task}\nPrevious result: ${result}\nUser feedback: ${feedback}\n\nHow can we improve this result?`
      const improvement = await analysisAgent.execute(improvementTask)
      return improvement.result
    }

    return "I understand your feedback and will improve in future iterations."
  }
}
