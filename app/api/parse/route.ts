import { NextRequest, NextResponse } from 'next/server'
import { chat, extractJSON } from '@/lib/llm-client'
import { parseTxt, messagesToText } from '@/lib/parser'
import type { ParseResponse } from '@/lib/types'

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const file = formData.get('file') as File | null

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }

  const isImage = file.type.startsWith('image/')
  const isTxt = file.type === 'text/plain' || file.name.endsWith('.txt')

  if (!isImage && !isTxt) {
    return NextResponse.json(
      { error: 'Unsupported file type. Upload a .txt file or a screenshot.' },
      { status: 400 }
    )
  }

  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: 'File too large. Max 5MB.' }, { status: 400 })
  }

  try {
    if (isTxt) {
      const content = await file.text()
      const messages = parseTxt(content)

      if (messages.length === 0) {
        const preview = content.split('\n').slice(0, 5).join(' | ')
        console.error('[/api/parse] No messages parsed. First lines:', preview)
        return NextResponse.json(
          { error: 'Could not parse any messages from this file. Make sure it is a WhatsApp export.' },
          { status: 422 }
        )
      }

      const raw_text = messagesToText(messages)
      const participants = [...new Set(messages.map((m) => m.sender))]

      return NextResponse.json<ParseResponse>({
        messages,
        raw_text,
        participant_count: participants.length,
      })
    }

    // Image — use LLM vision-style prompt (llama3 supports text description of images
    // but not raw base64 vision; extract what we can via a description prompt)
    // Note: for true OCR on screenshots, llava model is needed. llama3 is text-only.
    // We'll inform the user to use .txt export if they have a text-only model.
    return NextResponse.json(
      {
        error:
          'Screenshot OCR requires a vision model (e.g. llava). Your current model is text-only. Please export your chat as a .txt file from WhatsApp instead.',
      },
      { status: 422 }
    )
  } catch (err) {
    console.error('[/api/parse]', err)
    return NextResponse.json({ error: 'Failed to process file.' }, { status: 500 })
  }
}
