import { useState } from 'react';
import { Send, ShieldCheck, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { generateAssistantReply } from '@/services/ai-engine/llm-provider';
import type {
  Account,
  AppSettings,
  Budget,
  Category,
  ChatMessage,
  Transaction,
} from '@/types/finance';
import { cn } from '@/lib/utils';

interface AssistantScreenProps {
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  settings: AppSettings;
  currentMonth: string;
}

const SAMPLE_QUESTIONS = [
  'How much did I spend this month?',
  'What is my biggest expense category?',
  'Can I afford a purchase of Rp1,000,000?',
  'How much should I save this month?',
];

export function AssistantScreen({
  accounts,
  categories,
  transactions,
  budgets,
  settings,
  currentMonth,
}: AssistantScreenProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hi! I am your local-first financial assistant. All analysis runs directly on your device using your local ledger—no external AI APIs are ever called. Tap a sample question below or ask your own.',
      timestamp: 'Now',
      sourceLayer: 'rule-engine',
    },
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isThinking) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    const result = await generateAssistantReply(
      trimmed,
      {
        accounts,
        categories,
        transactions,
        budgets,
        currentMonth,
        currency: settings.currency,
        monthlySavingsTarget: settings.monthlySavingsTarget,
      },
      settings.localAiEnabled
    );

    const assistantMsg: ChatMessage = {
      id: `ai-${Date.now()}`,
      role: 'assistant',
      content: result.content,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      sourceLayer: result.sourceLayer,
    };

    setMessages((prev) => [...prev, assistantMsg]);
    setIsThinking(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="flex h-[calc(100vh-11rem)] flex-col gap-3 md:h-[calc(100vh-5rem)]">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-navy-subtle">
            On-Device Intelligence
          </p>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight text-navy sm:text-2xl">
            AI Assistant
          </h2>
        </div>
        <Badge variant="positive" className="shrink-0">
          <ShieldCheck className="h-3 w-3" />
          Offline Ready
        </Badge>
      </div>

      {/* Sample Questions */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {SAMPLE_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => void sendMessage(q)}
            className="shrink-0 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-navy transition-colors hover:bg-subtle"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      <Card className="flex flex-1 flex-col overflow-hidden p-4">
        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={cn(
                  'flex flex-col',
                  isUser ? 'items-end' : 'items-start'
                )}
              >
                <div
                  className={cn(
                    'max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed sm:max-w-[78%]',
                    isUser
                      ? 'rounded-br-md bg-navy text-white'
                      : 'rounded-bl-md border border-border bg-canvas text-navy'
                  )}
                >
                  {!isUser && (
                    <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-emerald">
                      <Sparkles className="h-3 w-3" />
                      <span>
                        {msg.sourceLayer === 'local-llm'
                          ? 'Local Browser LLM'
                          : 'Local Financial Engine'}
                      </span>
                    </div>
                  )}
                  <p>{msg.content}</p>
                </div>
                <span className="mt-1 px-1 text-[10px] text-navy-subtle">
                  {msg.timestamp}
                </span>
              </div>
            );
          })}
          {isThinking && (
            <div className="text-xs text-navy-subtle">
              Analyzing local ledger...
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="mt-3 flex items-center gap-2 border-t border-border pt-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about spending, budgets, or affordability..."
            className="flex-1 rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm text-navy outline-none focus:border-navy"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || isThinking}
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </Card>
    </div>
  );
}
