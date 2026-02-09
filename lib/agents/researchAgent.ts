import { BaseAgent, AgentResponse, AgentMessage } from './baseAgent'
import axios from 'axios'
import * as cheerio from 'cheerio'

export class ResearchAgent extends BaseAgent {
  constructor() {
    super(
      'Research Agent',
      'Information gathering and web research',
      ['web_search', 'data_analysis', 'fact_checking', 'information_synthesis']
    )
  }

  async canHandle(task: string): Promise<number> {
    const researchKeywords = [
      'research', 'find', 'search', 'information', 'learn', 'discover',
      'what is', 'who is', 'how to', 'explain', 'tell me about',
      'latest', 'current', 'news', 'data', 'statistics'
    ]

    const taskLower = task.toLowerCase()
    const matchCount = researchKeywords.filter(keyword =>
      taskLower.includes(keyword)
    ).length

    return Math.min(matchCount * 0.3, 0.9)
  }

  async execute(task: string, context?: any): Promise<AgentResponse> {
    const messages: AgentMessage[] = [
      {
        role: 'system',
        content: `You are a Research Agent specialized in information gathering and analysis.
Your role is to:
1. Search for relevant information
2. Analyze and synthesize findings
3. Provide accurate, well-researched answers
4. Cite sources when possible

For the given task, provide comprehensive research results.`
      },
      {
        role: 'user',
        content: `Research task: ${task}\n\nProvide detailed findings and analysis.`
      }
    ]

    const result = await this.makeAPICall(messages)

    const confidence = this.calculateConfidence(task, result)

    return {
      success: true,
      result: result,
      confidence: confidence,
      reasoning: 'Completed research and analysis using available information sources'
    }
  }

  private calculateConfidence(task: string, result: string): number {
    let confidence = 0.7

    if (result.length > 200) confidence += 0.1
    if (result.includes('http')) confidence += 0.05
    if (result.split('\n').length > 3) confidence += 0.05

    return Math.min(confidence, 0.95)
  }

  private async searchWeb(query: string): Promise<string> {
    try {
      const response = await axios.get(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`, {
        timeout: 5000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      })

      const $ = cheerio.load(response.data)
      const results: string[] = []

      $('.result').slice(0, 5).each((i, elem) => {
        const title = $(elem).find('.result__title').text().trim()
        const snippet = $(elem).find('.result__snippet').text().trim()
        if (title && snippet) {
          results.push(`${title}: ${snippet}`)
        }
      })

      return results.join('\n\n') || 'No search results found'
    } catch (error) {
      return 'Unable to perform web search at this time'
    }
  }
}
