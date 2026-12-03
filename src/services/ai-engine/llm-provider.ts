import {
  answerQuestionLocally,
  type FinancialContextSnapshot,
} from './local-intelligence';

/**
 * Layer 2: Optional Generative AI Provider Abstraction.
 * Designed for future in-browser local inference (e.g., WebGPU / WebLLM / Transformers.js).
 * Never connects to paid or external cloud APIs.
 */
export interface LocalLLMProvider {
  readonly id: string;
  readonly displayName: string;
  isAvailable(): Promise<boolean>;
  generateReply(prompt: string, contextSummary: string): Promise<string>;
}

/**
 * Default stub for Milestone 1 when no in-browser model weights are loaded.
 */
export class UnavailableLocalLLMProvider implements LocalLLMProvider {
  readonly id = 'browser-local-llm-stub';
  readonly displayName = 'In-Browser Local LLM (Not Loaded)';

  async isAvailable(): Promise<boolean> {
    return false;
  }

  async generateReply(): Promise<string> {
    throw new Error('Local browser model is not loaded.');
  }
}

export interface AssistantReplyResult {
  content: string;
  sourceLayer: 'rule-engine' | 'local-llm' | 'fallback';
}

const defaultProvider: LocalLLMProvider = new UnavailableLocalLLMProvider();

/**
 * Generates an assistant reply using Layer 2 if enabled & available,
 * gracefully falling back to Layer 1 (Local Rule Engine) with zero network calls.
 */
export async function generateAssistantReply(
  question: string,
  context: FinancialContextSnapshot,
  preferLocalLLM = false,
  provider: LocalLLMProvider = defaultProvider
): Promise<AssistantReplyResult> {
  if (preferLocalLLM) {
    try {
      const available = await provider.isAvailable();
      if (available) {
        const localSummary = answerQuestionLocally(question, context);
        const reply = await provider.generateReply(question, localSummary);
        return { content: reply, sourceLayer: 'local-llm' };
      }
    } catch {
      // Graceful fallback to Layer 1
    }
    return {
      content: answerQuestionLocally(question, context),
      sourceLayer: 'fallback',
    };
  }

  return {
    content: answerQuestionLocally(question, context),
    sourceLayer: 'rule-engine',
  };
}
