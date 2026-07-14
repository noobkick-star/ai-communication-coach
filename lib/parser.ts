import type { ParsedMessage } from './types'

// WhatsApp exports vary significantly by locale, OS, and app version.
// Patterns below cover the most common variants observed in the wild.
//
// Android (12h):  "12/31/23, 11:59 PM - Name: message"
// Android (24h):  "31/12/2023, 23:59 - Name: message"
// iOS (brackets): "[31/12/23, 23:59:00] Name: message"
// Indian locale:  "31/12/23, 11:59 pm - Name: message"  (lowercase am/pm)
// Some exports:   "12-31-23, 11:59 AM - Name: message"  (dashes as date sep)
// Some exports prefix each line with \u200e (LTR mark) — stripped below

// Matches: date sep by / or -, comma, time (12h or 24h, optional seconds), " - ", sender, ": ", message
const WHATSAPP_LINE_ANDROID =
  /^[\u200e\u200f]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}),\s*(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[AaPp][Mm])?)\s*-\s*([^:]+):\s(.+)$/

// Matches: [date, time] sender: message  (iOS style with square brackets)
const WHATSAPP_LINE_IOS =
  /^[\u200e\u200f]*\[(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}),\s*(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[AaPp][Mm])?)\]\s*([^:]+):\s(.+)$/

// System messages to discard (WhatsApp metadata noise)
const SYSTEM_MESSAGE_PATTERNS = [
  /Messages and calls are end-to-end encrypted/i,
  /^\u200e/,            // left-to-right mark prefix (WhatsApp system msgs)
  /created group/i,
  /added you/i,
  /changed the subject/i,
  /changed this group/i,
  /changed their phone number/i,
  /security code changed/i,
  /image omitted/i,
  /video omitted/i,
  /audio omitted/i,
  /document omitted/i,
  /sticker omitted/i,
  /GIF omitted/i,
  /<Media omitted>/i,
]

function isSystemMessage(text: string): boolean {
  return SYSTEM_MESSAGE_PATTERNS.some((p) => p.test(text))
}

export function parseTxt(content: string): ParsedMessage[] {
  const lines = content.split('\n')
  const messages: ParsedMessage[] = []
  let current: ParsedMessage | null = null

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) continue

    const androidMatch = trimmed.match(WHATSAPP_LINE_ANDROID)
    const iosMatch = trimmed.match(WHATSAPP_LINE_IOS)
    const match = androidMatch || iosMatch

    if (match) {
      // Flush previous message
      if (current) messages.push(current)

      const [, date, time, sender, text] = match
      if (isSystemMessage(text)) {
        current = null
        continue
      }
      current = { sender: sender.trim(), timestamp: `${date} ${time}`, text: text.trim() }
    } else if (current) {
      // Continuation of previous message (line break inside a message)
      current.text += '\n' + trimmed
    }
  }

  if (current) messages.push(current)
  return messages
}

export function messagesToText(messages: ParsedMessage[]): string {
  return messages
    .map((m) => `[${m.timestamp}] ${m.sender}: ${m.text}`)
    .join('\n')
}
