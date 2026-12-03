import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { CashflowPoint } from '@/services/finance-engine';
import { formatCompactIDR, formatCurrency } from '@/lib/format';
import type { CurrencyCode } from '@/types/finance';

interface CashflowChartProps {
  data: CashflowPoint[];
  currency: CurrencyCode;
}

export function CashflowChart({ data, currency }: CashflowChartProps) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Monthly Cashflow</CardTitle>
          <p className="mt-0.5 text-xs text-navy-subtle">
            Income vs. expenses across recent months
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-medium text-navy-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald" />
            Income
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-navy" />
            Expense
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 4, left: -16, bottom: 0 }}
              barGap={6}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E6E3DC"
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748B', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748B', fontSize: 11 }}
                tickFormatter={(val: number) => formatCompactIDR(val)}
              />
              <Tooltip
                cursor={{ fill: '#F3F1EC' }}
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #E6E3DC',
                  boxShadow: '0 4px 12px rgba(15,23,42,0.06)',
                  fontSize: '12px',
                }}
                formatter={(value: number, name: string) => [
                  formatCurrency(value, currency),
                  name === 'income' ? 'Income' : 'Expenses',
                ]}
              />
              <Bar
                dataKey="income"
                fill="#059669"
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
              />
              <Bar
                dataKey="expense"
                fill="#0F172A"
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
