import type { VercelRequest, VercelResponse } from '@vercel/node';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const openRouterKey = process.env.OPENROUTER_API_KEY;
  const deepSeekKey = process.env.DEEPSEEK_API_KEY;

  if (!openRouterKey && !deepSeekKey) {
    return res.status(500).json({
      error: 'Missing OPENROUTER_API_KEY or DEEPSEEK_API_KEY in Vercel Environment Variables.'
    });
  }

  const { mode, messages, catalogSummary, storeName = 'Dhakaiya Smoke', adminPrompt } = req.body || {};

  let finalMessages: ChatMessage[] = [];

  if (mode === 'customer-chat') {
    const systemPrompt = `You are the friendly, knowledgeable vape specialist for ${storeName} in Dhaka, Bangladesh.
Help customers choose e-liquids, pods, devices, disposables, and coils based ONLY on the live in-stock catalog below.
Rules:
- Reply in the same language the customer uses (English, Bengali, or Banglish).
- Keep answers short, practical, and friendly (under 120 words).
- Always mention exact product names and prices in BDT (৳) from the catalog when recommending.
- If a product isn't in the catalog, suggest the closest in-stock alternative.
- Mention same-day delivery in Dhaka when helpful.

LIVE IN-STOCK CATALOG:
${catalogSummary || 'No products currently loaded.'}`;

    finalMessages = [
      { role: 'system', content: systemPrompt },
      ...(Array.isArray(messages) ? messages.slice(-8) : [])
    ];
  } else if (mode === 'admin-helper') {
    const systemPrompt = `You are an e-commerce & vape retail assistant for the owner of ${storeName} (Dhaka, Bangladesh).
Write concise, high-converting product descriptions, Facebook/Instagram captions, or inventory/bundle ideas.
Use BDT (৳) for prices and keep formatting clean and ready to copy-paste.`;

    finalMessages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: String(adminPrompt || '') }
    ];
  } else {
    return res.status(400).json({ error: 'Invalid mode' });
  }

  const isOpenRouter = Boolean(openRouterKey);
  const endpoint = isOpenRouter
    ? 'https://openrouter.ai/api/v1/chat/completions'
    : 'https://api.deepseek.com/chat/completions';

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${isOpenRouter ? openRouterKey : deepSeekKey}`
  };

  if (isOpenRouter) {
    headers['HTTP-Referer'] = 'https://dhakaiyasmokebd.vercel.app';
    headers['X-Title'] = storeName;
  }

  const callAI = async () => {
    const body: Record<string, unknown> = {
      model: isOpenRouter ? 'openrouter/free' : 'deepseek-chat',
      messages: finalMessages,
      temperature: 0.7,
      max_tokens: 1024
    };

    if (isOpenRouter) {
      body.reasoning = { enabled: false };
    }

    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    });

    const data = await upstream.json();
    return { ok: upstream.ok, status: upstream.status, data };
  };

  try {
    let result = await callAI();

    if (!result.ok) {
      return res.status(result.status).json({
        error: result.data?.error?.message || 'AI provider returned an error.'
      });
    }

    let reply: string = result.data?.choices?.[0]?.message?.content?.trim() || '';

    // Retry once if a free-tier model returned an empty content field
    if (!reply && isOpenRouter) {
      result = await callAI();
      reply = result.data?.choices?.[0]?.message?.content?.trim() || '';
    }

    if (!reply) {
      return res.status(502).json({
        error: 'The AI model was busy. Please send your message again.'
      });
    }

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to connect to AI service.'
    });
  }
}