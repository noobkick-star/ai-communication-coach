import { NextRequest, NextResponse } from 'next/server'
import { chat, extractJSON } from '@/lib/llm-client'
import { buildAnalysisPrompt } from '@/lib/prompt-builder'
import { loadLLMContextConfig, loadResponseFormatConfig } from '@/lib/config-loader'
import type { AnalyzeRequest, AnalyzeResponse, ReportResult } from '@/lib/types'

export async function POST(req: NextRequest) {
  const body = await req.json() as AnalyzeRequest

  if (!body.raw_text || !body.summary || !body.answers) {
    return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 })
  }

  try {
    const llmConfig = loadLLMContextConfig()
    const formatConfig = loadResponseFormatConfig()

    const { system, user } = buildAnalysisPrompt(
      body.raw_text,
      body.summary,
      body.answers,
      llmConfig,
      formatConfig
    )

    const raw = await chat(system, user)

    let result: ReportResult
    try {
      result = JSON.parse(extractJSON(raw))
    } catch {
      console.error('[/api/analyze] JSON parse failed:', raw)
      return NextResponse.json({ error: 'Failed to parse analysis result.' }, { status: 500 })
    }

    return NextResponse.json<AnalyzeResponse>({
      report_title: formatConfig.report_title,
      sections: formatConfig.sections,
      result,
    })
  } catch (err) {
    console.error('[/api/analyze]', err)
    return NextResponse.json({ error: 'Analysis failed.' }, { status: 500 })
  }
}
