import { NextRequest } from 'next/server'

export async function POST(req: NextRequest) {
  // Invoking the edge function only needs the publishable (anon) key — the
  // function uses its own service-role key server-side. Avoid exposing the
  // service-role key to this proxy (least privilege).
  const apiKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  let upstream: Response
  try {
    upstream = await fetch(`${supabaseUrl}/functions/v1/ai-concierge`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: apiKey,
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    })
  } catch {
    return Response.json({ error: 'Concierge service unavailable' }, { status: 502 })
  }

  // Propagate upstream failures instead of masking them as a 200 stream.
  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => '')
    return Response.json(
      { error: 'Concierge request failed', detail: detail.slice(0, 500) },
      { status: upstream.status || 502 }
    )
  }

  return new Response(upstream.body, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}
