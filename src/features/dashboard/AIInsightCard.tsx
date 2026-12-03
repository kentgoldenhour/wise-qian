import { ArrowRight, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { AIInsight } from '@/types/finance';

interface AIInsightCardProps {
  insight: AIInsight;
  onAskAssistant: () => void;
}

export function AIInsightCard({
  insight,
  onAskAssistant,
}: AIInsightCardProps) {
  const badgeVariant =
    insight.severity === 'positive'
      ? 'positive'
      : insight.severity === 'warning'
        ? 'warning'
        : 'neutral';

  return (
    <Card className="border-border bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-soft text-emerald">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <span className="text-xs font-semibold text-navy">
              Local AI Insight
            </span>
            <p className="text-[11px] text-navy-subtle">
              On-device rule engine · Zero data sent
            </p>
          </div>
        </div>
        <Badge variant={badgeVariant}>
          {insight.severity === 'positive'
            ? 'On Track'
            : insight.severity === 'warning'
              ? 'Attention'
              : 'Summary'}
        </Badge>
      </div>

      <h4 className="mt-3 text-sm font-semibold text-navy">{insight.title}</h4>
      <p className="mt-1 text-xs leading-relaxed text-navy-muted">
        {insight.summary}
      </p>
      <p className="mt-2 rounded-xl bg-canvas px-3 py-2 text-xs text-navy-muted">
        {insight.recommendation}
      </p>

      <div className="mt-3 flex justify-end">
        <Button
          variant="ghost"
          size="sm"
          onClick={onAskAssistant}
          className="text-navy"
        >
          Ask AI Assistant
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </Card>
  );
}
