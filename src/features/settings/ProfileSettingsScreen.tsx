import { useRef, useState } from 'react';
import {
  ChevronRight,
  Cpu,
  Download,
  FolderKanban,
  Landmark,
  RotateCcw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { CategoryIcon } from '@/components/shared/CategoryIcon';
import { formatCurrency } from '@/lib/format';
import {
  exportBackupAsJson,
  validateBackupJson,
} from '@/services/backup';
import type {
  Account,
  AppSettings,
  BackupPayload,
  Category,
  CurrencyCode,
} from '@/types/finance';

interface ProfileSettingsScreenProps {
  accounts: Account[];
  categories: Category[];
  settings: AppSettings;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onToggleLocalAi: (enabled: boolean) => void;
  createBackupPayload: () => BackupPayload;
  onRestoreBackup: (payload: BackupPayload) => void;
  onResetDemoData: () => void;
}

export function ProfileSettingsScreen({
  accounts,
  categories,
  settings,
  onChangeCurrency,
  onToggleLocalAi,
  createBackupPayload,
  onRestoreBackup,
  onResetDemoData,
}: ProfileSettingsScreenProps) {
  const [accountsOpen, setAccountsOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const payload = createBackupPayload();
    exportBackupAsJson(payload);
    setStatusMessage('Exported JSON backup to your device.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const result = validateBackupJson(text);
    if (!result.valid || !result.payload) {
      setStatusMessage(result.error ?? 'Import failed.');
      return;
    }
    onRestoreBackup(result.payload);
    setStatusMessage(
      `Imported ${result.payload.data.transactions.length} transactions successfully.`
    );
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-navy-subtle">
          Preferences & Local Data
        </p>
        <h2 className="mt-0.5 text-xl font-bold tracking-tight text-navy sm:text-2xl">
          Profile & Settings
        </h2>
      </div>

      {/* Workspace Identity Card */}
      <Card className="flex items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-lg font-bold text-white">
            钱
          </div>
          <div>
            <h3 className="text-base font-semibold text-navy">
              {settings.displayName}
            </h3>
            <p className="text-xs text-navy-subtle">
              Local-first · No account login required
            </p>
          </div>
        </div>
        <Badge variant="positive">IDR 0/mo</Badge>
      </Card>

      {/* Currency & AI Settings */}
      <Card className="divide-y divide-border">
        <div className="flex items-center justify-between gap-4 p-4">
          <div>
            <p className="text-sm font-medium text-navy">Primary Currency</p>
            <p className="text-xs text-navy-subtle">
              IDR uses whole-integer formatting
            </p>
          </div>
          <select
            aria-label="Primary Currency"
            value={settings.currency}
            onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
            className="rounded-xl border border-border bg-canvas px-3 py-2 text-xs font-semibold text-navy outline-none focus:border-navy"
          >
            <option value="IDR">IDR (Rp)</option>
            <option value="USD">USD ($)</option>
            <option value="SGD">SGD (S$)</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-4 p-4">
          <div className="flex items-start gap-3">
            <Cpu className="mt-0.5 h-4 w-4 text-navy-muted" />
            <div>
              <p className="text-sm font-medium text-navy">
                Optional Local LLM Layer
              </p>
              <p className="text-xs text-navy-subtle">
                Falls back to deterministic rule engine when unavailable
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.localAiEnabled}
            onClick={() => onToggleLocalAi(!settings.localAiEnabled)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              settings.localAiEnabled ? 'bg-emerald' : 'bg-border'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                settings.localAiEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </Card>

      {/* Management Entry Points */}
      <Card className="divide-y divide-border">
        <button
          type="button"
          onClick={() => setAccountsOpen(true)}
          className="flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-canvas"
        >
          <div className="flex items-center gap-3">
            <Landmark className="h-4 w-4 text-navy-muted" />
            <div>
              <p className="text-sm font-medium text-navy">
                Account Management
              </p>
              <p className="text-xs text-navy-subtle">
                {accounts.length} accounts configured
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-navy-subtle" />
        </button>

        <button
          type="button"
          onClick={() => setCategoriesOpen(true)}
          className="flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-canvas"
        >
          <div className="flex items-center gap-3">
            <FolderKanban className="h-4 w-4 text-navy-muted" />
            <div>
              <p className="text-sm font-medium text-navy">
                Category Management
              </p>
              <p className="text-xs text-navy-subtle">
                {categories.length} income & expense categories
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-navy-subtle" />
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusMessage(null);
            setBackupOpen(true);
          }}
          className="flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-canvas"
        >
          <div className="flex items-center gap-3">
            <Download className="h-4 w-4 text-navy-muted" />
            <div>
              <p className="text-sm font-medium text-navy">
                Data Export & Import
              </p>
              <p className="text-xs text-navy-subtle">
                Portable JSON backup on your device
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-navy-subtle" />
        </button>

        <button
          type="button"
          onClick={() => setPrivacyOpen(true)}
          className="flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-canvas"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-4 w-4 text-emerald" />
            <div>
              <p className="text-sm font-medium text-navy">
                Privacy & Offline Architecture
              </p>
              <p className="text-xs text-navy-subtle">
                Zero servers, zero tracking, zero paid APIs
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-navy-subtle" />
        </button>
      </Card>

      {/* Version Footer */}
      <div className="flex items-center justify-between px-1 text-xs text-navy-subtle">
        <span>wise钱 · Local-First</span>
        <span>v0.1.0</span>
      </div>

      {/* Accounts Dialog */}
      <Dialog
        open={accountsOpen}
        onClose={() => setAccountsOpen(false)}
        title="Accounts"
        description="Demo accounts loaded for Milestone 1 preview."
      >
        <div className="divide-y divide-border">
          {accounts.map((acc) => (
            <div
              key={acc.id}
              className="flex items-center justify-between py-3"
            >
              <div>
                <p className="text-sm font-medium text-navy">{acc.name}</p>
                <p className="text-xs capitalize text-navy-subtle">
                  {acc.institution ?? acc.type}
                </p>
              </div>
              <span className="text-sm font-semibold tabular-nums text-navy">
                {formatCurrency(acc.balance, settings.currency)}
              </span>
            </div>
          ))}
        </div>
      </Dialog>

      {/* Categories Dialog */}
      <Dialog
        open={categoriesOpen}
        onClose={() => setCategoriesOpen(false)}
        title="Categories"
        description="Expense and income categories used across budgets and activity."
      >
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between rounded-xl border border-border bg-canvas p-2.5"
            >
              <div className="flex items-center gap-2.5">
                <CategoryIcon icon={cat.icon} color={cat.color} size="sm" />
                <span className="text-xs font-medium text-navy">
                  {cat.name}
                </span>
              </div>
              <Badge variant={cat.type === 'income' ? 'positive' : 'neutral'}>
                {cat.type}
              </Badge>
            </div>
          ))}
        </div>
      </Dialog>

      {/* Backup Export / Import Dialog */}
      <Dialog
        open={backupOpen}
        onClose={() => setBackupOpen(false)}
        title="Data Export & Import"
        description="Export a portable JSON snapshot or restore from an existing backup file."
      >
        <div className="space-y-3">
          <Button
            variant="primary"
            className="w-full justify-start"
            onClick={handleExport}
          >
            <Download className="h-4 w-4" />
            Export JSON Backup
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
          />
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            Import JSON Backup
          </Button>

          <Button
            variant="secondary"
            className="w-full justify-start"
            onClick={() => {
              onResetDemoData();
              setStatusMessage('Restored default demo dataset.');
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Reset Demo Data
          </Button>

          {statusMessage && (
            <p className="rounded-xl bg-emerald-soft px-3 py-2 text-xs font-medium text-emerald">
              {statusMessage}
            </p>
          )}
        </div>
      </Dialog>

      {/* Privacy Info Dialog */}
      <Dialog
        open={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
        title="Privacy & Local-First Guarantee"
      >
        <div className="space-y-3 text-xs leading-relaxed text-navy-muted">
          <p>
            <strong className="text-navy">100% On-Device Storage:</strong>{' '}
            wise钱 stores your financial records locally in your browser using
            IndexedDB (Dexie.js schema ready). No cloud database or external
            server is used.
          </p>
          <p>
            <strong className="text-navy">Zero Paid APIs:</strong> All
            financial calculations, budget alerts, and assistant answers run
            locally with an operational cost of IDR 0/month.
          </p>
          <p>
            <strong className="text-navy">No Mandatory Login:</strong> You own
            your data from the first launch, with portable JSON export and
            import built in.
          </p>
        </div>
      </Dialog>
    </div>
  );
}
