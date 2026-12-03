import type { ReactNode } from 'react';
import {
  ArrowLeftRight,
  Home,
  PieChart,
  Plus,
  ShieldCheck,
  Sparkles,
  User,
  WifiOff,
} from 'lucide-react';
import type { NavigationTab } from '@/types/finance';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface NavItem {
  id: NavigationTab;
  label: string;
  shortLabel: string;
  icon: typeof Home;
}

const LEFT_NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
  {
    id: 'activity',
    label: 'Activity',
    shortLabel: 'Activity',
    icon: ArrowLeftRight,
  },
];

const RIGHT_NAV_ITEMS: NavItem[] = [
  { id: 'budgets', label: 'Budgets', shortLabel: 'Budgets', icon: PieChart },
  { id: 'assistant', label: 'AI Assistant', shortLabel: 'AI', icon: Sparkles },
  { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: User },
];

const ALL_NAV_ITEMS = [...LEFT_NAV_ITEMS, ...RIGHT_NAV_ITEMS];

interface AppShellProps {
  activeTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  onOpenAddTransaction: () => void;
  demoModeActive: boolean;
  isOffline: boolean;
  children: ReactNode;
}

export function AppShell({
  activeTab,
  onSelectTab,
  onOpenAddTransaction,
  demoModeActive,
  isOffline,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-screen bg-canvas text-navy md:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:border-r md:border-border md:bg-surface md:px-4 md:py-6">
        <div className="mb-5 flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-sm font-bold text-white">
              钱
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight text-navy">
                wise钱
              </h1>
              <p className="text-[11px] text-navy-subtle">
                Local-First Finance
              </p>
            </div>
          </div>
        </div>

        <Button
          variant="emerald"
          className="mb-4 w-full justify-center"
          onClick={onOpenAddTransaction}
        >
          <Plus className="h-4 w-4" />
          Add Transaction
        </Button>

        <nav className="flex-1 space-y-1" aria-label="Primary Navigation">
          {ALL_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-navy text-white shadow-sm'
                    : 'text-navy-muted hover:bg-subtle hover:text-navy'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-6 space-y-2 rounded-xl border border-border bg-canvas p-3">
          <div className="flex items-center gap-2 text-xs font-medium text-navy">
            <ShieldCheck className="h-4 w-4 text-emerald" />
            <span>100% On-Device</span>
          </div>
          <p className="text-[11px] leading-relaxed text-navy-subtle">
            Zero cloud sync. Your financial records stay on this device.
          </p>
          {demoModeActive && (
            <Badge variant="neutral" className="mt-1">
              Demo Data Active
            </Badge>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-canvas/95 px-4 py-3 backdrop-blur-sm md:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-navy text-xs font-bold text-white">
              钱
            </div>
            <div>
              <span className="text-sm font-bold text-navy">wise钱</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {isOffline && (
              <Badge variant="warning">
                <WifiOff className="h-3 w-3" />
                Offline
              </Badge>
            )}
            {demoModeActive && <Badge variant="neutral">Demo</Badge>}
          </div>
        </header>

        {/* Scrollable Page Container */}
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-4 sm:px-6 md:pb-10 md:pt-7">
          {children}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation with Center Add Button */}
      <nav
        aria-label="Mobile Navigation"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 shadow-nav backdrop-blur-md md:hidden"
      >
        <div className="mx-auto flex max-w-lg items-center justify-around px-1">
          {LEFT_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={cn(
                  'flex min-w-[52px] flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors',
                  isActive ? 'text-navy' : 'text-navy-subtle hover:text-navy'
                )}
              >
                <div
                  className={cn(
                    'flex h-7 w-10 items-center justify-center rounded-full transition-colors',
                    isActive ? 'bg-navy text-white' : 'bg-transparent'
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span className="truncate">{item.shortLabel}</span>
              </button>
            );
          })}

          {/* Center Add Transaction Button */}
          <button
            type="button"
            onClick={onOpenAddTransaction}
            aria-label="Add transaction"
            className="-mt-4 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald text-white shadow-fab ring-4 ring-surface transition-transform active:scale-95"
          >
            <Plus className="h-6 w-6" />
          </button>

          {RIGHT_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={cn(
                  'flex min-w-[52px] flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors',
                  isActive ? 'text-navy' : 'text-navy-subtle hover:text-navy'
                )}
              >
                <div
                  className={cn(
                    'flex h-7 w-10 items-center justify-center rounded-full transition-colors',
                    isActive ? 'bg-navy text-white' : 'bg-transparent'
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span className="truncate">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
