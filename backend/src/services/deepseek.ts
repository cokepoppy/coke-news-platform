import { ensureDeepSeekConfig } from '../config.js';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

function extractJson<T>(input: string): T {
  const fenced = input.match(/```json\s*([\s\S]*?)```/i)?.[1];
  const raw = fenced || input;
  const objectMatch = raw.match(/\{[\s\S]*\}/);
  if (!objectMatch) {
    throw new Error('DeepSeek did not return valid JSON');
  }
  return JSON.parse(objectMatch[0]) as T;
}

export async function deepseekText(messages: ChatMessage[], temperature = 0.4) {
  const deepseek = ensureDeepSeekConfig();
  const response = await fetch(`${deepseek.baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${deepseek.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: deepseek.model,
      temperature,
      messages,
    }),
    signal: AbortSignal.timeout(60_000),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`DeepSeek request failed: ${response.status} ${message}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{
      message?: {
        content?: string;
      };
    }>;
  };

  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new Error('DeepSeek response is empty');
  }

  return content;
}

export async function deepseekJson<T>(messages: ChatMessage[], temperature = 0.3) {
  const text = await deepseekText(messages, temperature);
  return extractJson<T>(text);
}
