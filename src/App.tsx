import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardScreen } from '@/features/dashboard/DashboardScreen';
import { ActivityScreen } from '@/features/transactions/ActivityScreen';
import { AddTransactionDialog } from '@/features/transactions/AddTransactionDialog';
import { BudgetsScreen } from '@/features/budgets/BudgetsScreen';
import { AssistantScreen } from '@/features/assistant/AssistantScreen';
import { ProfileSettingsScreen } from '@/features/settings/ProfileSettingsScreen';
import { useFinanceStore } from '@/hooks/useFinanceStore';
import type { NavigationTab } from '@/types/finance';

export function App() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('home');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  const store = useFinanceStore();

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onOpenAddTransaction={() => setAddDialogOpen(true)}
      demoModeActive={store.settings.demoModeActive}
      isOffline={isOffline}
    >
      {activeTab === 'home' && (
        <DashboardScreen
          accounts={store.accounts}
          categories={store.categories}
          transactions={store.transactions}
          budgets={store.budgets}
          settings={store.settings}
          currentMonth={store.currentMonth}
          onNavigate={setActiveTab}
        />
      )}

      {activeTab === 'activity' && (
        <ActivityScreen
          accounts={store.accounts}
          categories={store.categories}
          transactions={store.transactions}
          currency={store.settings.currency}
        />
      )}

      {activeTab === 'budgets' && (
        <BudgetsScreen
          budgets={store.budgets}
          transactions={store.transactions}
          categories={store.categories}
          goals={store.goals}
          currentMonth={store.currentMonth}
          currency={store.settings.currency}
          onUpsertBudget={store.upsertBudget}
        />
      )}

      {activeTab === 'assistant' && (
        <AssistantScreen
          accounts={store.accounts}
          categories={store.categories}
          transactions={store.transactions}
          budgets={store.budgets}
          settings={store.settings}
          currentMonth={store.currentMonth}
        />
      )}

      {activeTab === 'profile' && (
        <ProfileSettingsScreen
          accounts={store.accounts}
          categories={store.categories}
          settings={store.settings}
          onChangeCurrency={store.setCurrency}
          onToggleLocalAi={store.toggleLocalAi}
          createBackupPayload={store.createBackupPayload}
          onRestoreBackup={store.restoreFromBackup}
          onResetDemoData={store.resetDemoData}
        />
      )}

      <AddTransactionDialog
        open={addDialogOpen}
        onClose={() => setAddDialogOpen(false)}
        accounts={store.accounts}
        categories={store.categories}
        onSubmit={store.addTransaction}
      />
    </AppShell>
  );
}

export default App;
