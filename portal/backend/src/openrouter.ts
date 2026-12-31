import OpenAI from 'openai';
import type { ChatCompletionCreateParamsNonStreaming } from 'openai/resources/chat/completions';

export interface OpenRouterEnvironment {
  OPENROUTER_API_KEY?: string;
  OPENROUTER_EXTRACTION_MODEL?: string;
  OPENROUTER_REPORT_MODEL?: string;
}

export type ModelStage = 'extraction' | 'report';

const defaultModels = {
  extraction: 'nvidia/nemotron-3.5-super-vl:free',
  report: 'z-ai/glm-5.3:free',
};

export class OpenRouterError extends Error {
  constructor(message: string, readonly status: number, readonly retryAfter?: string) {
    super(message);
  }
}

export function getModel(env: OpenRouterEnvironment, stage: ModelStage) {
  const model = (stage === 'extraction' ? env.OPENROUTER_EXTRACTION_MODEL : env.OPENROUTER_REPORT_MODEL)
    ?? defaultModels[stage];

  // Require a concrete free model ID, excluding routers, presets and paid variants.
  if (!/^[a-z0-9._-]+\/[a-z0-9._-]+:free$/i.test(model) || model.startsWith('openrouter/')) {
    throw new OpenRouterError('A concrete free OpenRouter model must be configured', 503);
  }
  return model;
}

function createClient(env: OpenRouterEnvironment, timeout = 60_000) {
  const apiKey = env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw new OpenRouterError('OpenRouter API key is not configured', 503);
  }

  return new OpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey,
    maxRetries: 0,
    timeout,
    logLevel: 'off',
  });
}

function translateError(error: unknown): OpenRouterError {
  if (error instanceof OpenRouterError) return error;
  if (error instanceof OpenAI.APIConnectionTimeoutError) {
    return new OpenRouterError('OpenRouter request timed out. Try again later.', 504);
  }
  if (error instanceof OpenAI.APIError) {
    if (error.status === 429) {
      return new OpenRouterError('OpenRouter rate limit reached. Try again later.', 429, error.headers?.get('retry-after') ?? undefined);
    }
    if (error.status === 401 || error.status === 403) {
      return new OpenRouterError('OpenRouter rejected the configured API key or permissions', 502);
    }
    if (error.status === 402 || error.status === 404 || error.status === 503) {
      return new OpenRouterError('The configured free OpenRouter model is unavailable. Try again later.', 503);
    }
  }
  return new OpenRouterError('OpenRouter could not complete the request', 502);
}

type CompletionInput = Pick<ChatCompletionCreateParamsNonStreaming, 'messages' | 'response_format' | 'max_tokens' | 'temperature'>;

export async function completeFree(env: OpenRouterEnvironment, stage: ModelStage, input: CompletionInput, options: { parsePdf?: boolean } = {}) {
  const model = getModel(env, stage);
  const client = createClient(env, options.parsePdf ? 180_000 : 60_000);

  // OpenRouter-specific extensions are passed alongside the standard SDK request.
  const request = {
    ...input,
    model,
    stream: false as const,
    provider: {
      allow_fallbacks: false,
      max_price: { prompt: 0, completion: 0, request: 0, image: 0 },
    },
    plugins: [
      { id: 'web', enabled: false },
      options.parsePdf ? { id: 'file-parser', pdf: { engine: 'cloudflare-ai' } } : { id: 'file-parser', enabled: false },
      { id: 'response-healing', enabled: false },
      { id: 'context-compression', enabled: false },
      { id: 'fusion', enabled: false },
    ],
    reasoning: options.parsePdf ? { enabled: false } : { effort: 'low' },
  };

  try {
    const response = await client.chat.completions.create(request);
    const choice = response.choices?.[0];
    const usage = response.usage as (typeof response.usage & { cost?: number }) | undefined;
    const content = choice?.message?.content;

    if (response.model !== model || !content || choice.finish_reason !== 'stop') {
      console.warn('OpenRouter incomplete completion', { model: response.model, requestedModel: model, finishReason: choice?.finish_reason, hasContent: !!content, contentLength: content?.length, usage: response.usage });
      throw new OpenRouterError('OpenRouter returned an unexpected or incomplete model response', 502);
    }
    if (usage?.cost !== 0) {
      throw new OpenRouterError('OpenRouter did not confirm zero cost for this request', 502);
    }

    return {
      content,
      model: response.model,
      generationId: response.id,
      usage: {
        promptTokens: usage.prompt_tokens,
        completionTokens: usage.completion_tokens,
        totalTokens: usage.total_tokens,
        cost: usage.cost,
      },
    };
  } catch (error) {
    throw translateError(error);
  }
}

export async function checkModel(env: OpenRouterEnvironment, stage: ModelStage) {
  const result = await completeFree(env, stage, {
    messages: [{ role: 'user', content: 'This is a synthetic connectivity test. Return a JSON object with exactly one property, status, whose value is the string ok.' }],
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'portal_connectivity_check',
        strict: true,
        schema: {
          type: 'object',
          properties: { status: { type: 'string', enum: ['ok'] } },
          required: ['status'],
          additionalProperties: false,
        },
      },
    },
    max_tokens: 1024,
  });

  let data: unknown;
  try {
    data = JSON.parse(result.content);
  } catch {
    throw new OpenRouterError('OpenRouter returned invalid test JSON', 502);
  }
  if (!data || typeof data !== 'object' || !('status' in data) || data.status !== 'ok' || Object.keys(data).length !== 1) {
    throw new OpenRouterError('OpenRouter returned an invalid test result', 502);
  }

  return { status: 'ok', stage, model: result.model, generationId: result.generationId, usage: result.usage };
}
