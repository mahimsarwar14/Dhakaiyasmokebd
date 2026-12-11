import type { VercelRequest, VercelResponse } from '@vercel/node';

type MessageContent =
  | string
  | Array<
      | { type: 'text'; text: string }
      | { type: 'image_url'; image_url: { url: string } }
    >;

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: MessageContent;
}

const VISION_MODELS = [
  process.env.OPENROUTER_VISION_MODEL,
  'google/gemma-4-26b-a4b-it:free',
  'nvidia/nemotron-3.5-super-vl:free',
  'google/gemma-4-31b-it:free',
  'openrouter/free'
].filter(Boolean) as string[];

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

  const {
    mode,
    messages,
    catalogSummary,
    storeName = 'Dhakaiya Smoke',
    adminPrompt,
    image
  } = req.body || {};

  const hasImage = typeof image === 'string' && image.trim().length > 0;

  if (hasImage && !openRouterKey) {
    return res.status(400).json({
      error: 'Photo scanning requires OPENROUTER_API_KEY (deepseek-chat is text-only).'
    });
  }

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
    const systemPrompt = hasImage
      ? `You are a precise OCR & product-label reader for ${storeName}.
Read ONLY the exact text printed on the product bottle, box, or device in the image.
Never guess or invent a flavor name. If the text is unreadable, reply with exactly: NONE`
      : `You are an e-commerce & vape retail assistant for the owner of ${storeName} (Dhaka, Bangladesh).
Write concise, high-converting product descriptions, Facebook/Instagram captions, or inventory/bundle ideas.
Use BDT (৳) for prices and keep formatting clean and ready to copy-paste.`;

    const userContent: MessageContent = hasImage
      ? [
          { type: 'text', text: String(adminPrompt || '') },
          { type: 'image_url', image_url: { url: image.trim() } }
        ]
      : String(adminPrompt || '');

    finalMessages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent }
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
    headers['HTTP-Referer'] = 'https://dhakaiyasmokebd.com';
    headers['X-Title'] = storeName;
  }

  const callAI = async (modelName: string) => {
    const body: Record<string, unknown> = {
      model: modelName,
      messages: finalMessages,
      temperature: hasImage ? 0.1 : 0.7,
      max_tokens: hasImage ? 64 : 1024
    };

    if (isOpenRouter && !hasImage) {
      body.reasoning = { enabled: false };
    }

    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    });

    const data = await upstream.json().catch(() => ({}));
    return { ok: upstream.ok, status: upstream.status, data };
  };

  try {
    if (hasImage) {
      let lastStatus = 502;
      let lastError = 'Vision provider returned an error.';

      for (const modelName of VISION_MODELS) {
        let result = await callAI(modelName);
        if (result.status === 429) {
          await new Promise((resolve) => setTimeout(resolve, 1500));
          result = await callAI(modelName);
        }

        if (result.ok) {
          const reply: string = result.data?.choices?.[0]?.message?.content?.trim() || '';
          if (reply) {
            return res.status(200).json({ reply, modelUsed: modelName });
          }
          lastError = `Model ${modelName} returned an empty response.`;
        } else {
          lastStatus = result.status || 502;
          lastError =
            result.data?.error?.message ||
            `${modelName} failed with status ${result.status}`;
        }
      }

      return res.status(lastStatus).json({ error: lastError });
    }

    const defaultModel = isOpenRouter ? 'openrouter/free' : 'deepseek-chat';
    let result = await callAI(defaultModel);
    if (result.status === 429) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      result = await callAI(defaultModel);
    }

    if (!result.ok) {
      return res.status(result.status).json({
        error: result.data?.error?.message || 'AI provider returned an error.'
      });
    }

    let reply: string = result.data?.choices?.[0]?.message?.content?.trim() || '';

    if (!reply && isOpenRouter) {
      result = await callAI(defaultModel);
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
