import { NextRequest } from 'next/server'
import { MultiAgentSystem } from '@/lib/agents/multiAgentSystem'

export const runtime = 'edge'

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json()

    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        const multiAgentSystem = new MultiAgentSystem()

        const sendSSE = (data: any) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
        }

        try {
          const result = await multiAgentSystem.processTask(message, sendSSE)

          sendSSE({ type: 'message', content: result })
          sendSSE({ type: 'done' })

          controller.close()
        } catch (error) {
          console.error('Error processing task:', error)
          sendSSE({
            type: 'message',
            content: 'I encountered an error while processing your request. Please try again.'
          })
          sendSSE({ type: 'done' })
          controller.close()
        }
      }
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error) {
    console.error('API Error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
