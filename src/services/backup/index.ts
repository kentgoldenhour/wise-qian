import type { BackupPayload } from '@/types/finance';

export function exportBackupAsJson(payload: BackupPayload): void {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `wise-qian-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function validateBackupJson(rawText: string): {
  valid: boolean;
  payload?: BackupPayload;
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawText) as Partial<BackupPayload>;
    if (
      !parsed ||
      parsed.appName !== 'wise钱' ||
      typeof parsed.schemaVersion !== 'number' ||
      !parsed.data ||
      !Array.isArray(parsed.data.transactions) ||
      !Array.isArray(parsed.data.accounts) ||
      !Array.isArray(parsed.data.categories)
    ) {
      return {
        valid: false,
        error: 'File does not match the wise钱 backup schema.',
      };
    }

    return { valid: true, payload: parsed as BackupPayload };
  } catch {
    return {
      valid: false,
      error: 'Invalid JSON file. Please select a valid wise钱 backup.',
    };
  }
}
