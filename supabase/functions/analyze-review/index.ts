import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const ANALYSIS_PROMPT = `You are a hotel review analyst. Analyze the following guest review and return a JSON object with:
- sentiment: "positive" | "neutral" | "negative"
- score: number from 1-10 (10 = best)
- topics: array of strings (key topics mentioned, e.g. "cleanliness", "staff", "food", "noise")
- summary: one sentence summary of the review
- suggested_response: a professional, empathetic hotel response (2-3 sentences max)
- action_needed: boolean (true if the review indicates a serious issue requiring follow-up)

Return ONLY valid JSON, no markdown, no explanation.

Review:
{REVIEW_TEXT}`

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { review_text, booking_id, guest_id } = await req.json()

    if (!review_text || review_text.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'review_text is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Call Gemini for analysis
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY')
    let analysis: Record<string, unknown> | null = null

    if (geminiApiKey) {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`
      const prompt = ANALYSIS_PROMPT.replace('{REVIEW_TEXT}', review_text.trim())

      const geminiResp = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 512 },
        }),
      })

      if (geminiResp.ok) {
        const geminiData = await geminiResp.json()
        const rawText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
        try {
          analysis = JSON.parse(rawText.trim())
        } catch {
          // If JSON parse fails, build a fallback
          analysis = {
            sentiment: 'neutral',
            score: 5,
            topics: [],
            summary: 'Unable to parse AI analysis.',
            suggested_response: 'Thank you for your feedback. We take all guest reviews seriously.',
            action_needed: false,
            raw: rawText,
          }
        }
      }
    } else {
      // No Gemini key — return a basic heuristic analysis
      const lower = review_text.toLowerCase()
      const positiveWords = ['great', 'excellent', 'amazing', 'perfect', 'love', 'wonderful', 'fantastic', 'good', 'clean', 'friendly']
      const negativeWords = ['bad', 'terrible', 'awful', 'dirty', 'noisy', 'rude', 'slow', 'disappointing', 'worst', 'broken']
      const posCount = positiveWords.filter(w => lower.includes(w)).length
      const negCount = negativeWords.filter(w => lower.includes(w)).length
      const sentiment = posCount > negCount ? 'positive' : negCount > posCount ? 'negative' : 'neutral'
      const score = sentiment === 'positive' ? 8 : sentiment === 'negative' ? 3 : 5

      analysis = {
        sentiment,
        score,
        topics: [],
        summary: `Guest review analyzed (${sentiment}).`,
        suggested_response: 'Thank you for sharing your experience. We appreciate your feedback.',
        action_needed: negCount > 2,
      }
    }

    // Optionally store the analysis result if booking/guest are provided
    if (booking_id && analysis) {
      await supabaseAdmin
        .from('guest_reviews')
        .upsert({
          booking_id,
          guest_id: guest_id ?? null,
          review_text,
          sentiment: analysis.sentiment,
          score: analysis.score,
          topics: analysis.topics ?? [],
          ai_summary: analysis.summary,
          suggested_response: analysis.suggested_response,
          action_needed: analysis.action_needed ?? false,
          analyzed_at: new Date().toISOString(),
        }, { onConflict: 'booking_id' })
        .select()
    }

    return new Response(
      JSON.stringify({ data: analysis }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
