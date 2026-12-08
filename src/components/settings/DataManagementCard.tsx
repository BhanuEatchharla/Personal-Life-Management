'use client';

import { CalendarDays, Database, Download, FileJson, HardDrive, ListChecks, RotateCcw, Trash2, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { ProgressBar } from '@/components/common/ProgressBar';
import { useToast } from '@/components/common/ToastNotification';
import { IMPORT_MAX_BYTES, LOCAL_STORAGE_QUOTA } from '@/constants';
import { useCategories } from '@/hooks/useCategories';
import { usePreferences } from '@/hooks/usePreferences';
import { useTasks } from '@/hooks/useTasks';
import { formatBytes, getStorageUsage } from '@/lib/storage/localStorage';
import { clearAllData, errorMessage, exportData, importData, loadSampleData } from '@/lib/storage/repository';
import { validateImport, type ImportResult } from '@/lib/storage/validators';
import { formatDate, todayKey } from '@/utils/date';
import { downloadJson, readFileAsText } from '@/utils/download';
import { SettingsCard } from './SettingsCard';

type Pending = Extract<ImportResult, { ok: true }> & { fileName: string };

const ROW = 'flex items-center gap-3 border-b border-slate-100 py-3 last:border-0 dark:border-white/[0.05]';

/** Export / import / reset of everything stored in this browser. */
export function DataManagementCard() {
  const toast = useToast();
  const { tasks } = useTasks();
  const { categories } = useCategories();
  const { preferences, hydrated } = usePreferences();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = useState<Pending | null>(null);
  const [confirm, setConfirm] = useState<'clear' | 'sample' | null>(null);

  // Recalculated whenever stored data changes
  const usage = useMemo(() => (hydrated ? getStorageUsage() : 0), [hydrated, tasks, categories, preferences]);
  const percent = Math.min(100, (usage / LOCAL_STORAGE_QUOTA) * 100);

  const exportNow = () => {
    try {
      downloadJson(exportData(), `taskflow-backup-${todayKey()}.json`);
      toast.success('Data exported', `${tasks.length} tasks and ${categories.length} categories saved to a JSON file.`);
    } catch (error) {
      toast.error('Export failed', errorMessage(error));
    }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > IMPORT_MAX_BYTES) return toast.error('File too large', 'TaskFlow backups must be smaller than 5 MB.');
    try {
      const text = await readFileAsText(file);
      let json: unknown;
      try {
        json = JSON.parse(text);
      } catch {
        return toast.error('Invalid file', 'This file is not valid JSON.');
      }
      const result = validateImport(json);
      if (!result.ok) return toast.error('Import failed', result.error);
      setPendingImport({ ...result, fileName: file.name });
    } catch (error) {
      toast.error('Import failed', errorMessage(error));
    }
  };

  const applyImport = () => {
    if (!pendingImport) return;
    try {
      importData(pendingImport.data);
      const skipped = pendingImport.skipped.tasks + pendingImport.skipped.categories;
      toast.success(
        'Data imported',
        `${pendingImport.data.tasks.length} tasks and ${pendingImport.data.categories.length} categories restored${skipped ? ` (${skipped} invalid items skipped)` : ''}.`,
      );
    } catch (error) {
      toast.error('Import failed – nothing was changed', errorMessage(error));
    }
  };

  const run = (action: () => void, success: string) => {
    try {
      action();
      toast.success(success);
    } catch (error) {
      toast.error('Something went wrong', errorMessage(error));
    }
  };

  return (
    <SettingsCard id="data" title="Data Management" description="Your data lives only in this browser’s Local Storage." icon={Database} delay={0.15}>
      <dl>
        <div className={ROW}>
          <HardDrive className="h-5 w-5 text-slate-500" aria-hidden />
          <dt className="flex-1 text-sm font-semibold text-slate-700 dark:text-slate-200">Storage</dt>
          <dd className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">This browser only</dd>
        </div>
        <div className={ROW}>
          <ListChecks className="h-5 w-5 text-slate-500" aria-hidden />
          <dt className="flex-1 text-sm font-semibold text-slate-700 dark:text-slate-200">Stored items</dt>
          <dd className="text-sm text-slate-600 dark:text-slate-300">
            {tasks.length} tasks · {categories.length} categories
          </dd>
        </div>
        <div className={ROW}>
          <CalendarDays className="h-5 w-5 text-slate-500" aria-hidden />
          <dt className="flex-1 text-sm font-semibold text-slate-700 dark:text-slate-200">Using TaskFlow since</dt>
          <dd className="text-sm text-slate-600 dark:text-slate-300">{hydrated ? formatDate(preferences.memberSince) : '—'}</dd>
        </div>
        <div className="py-3">
          <div className="mb-2 flex items-center justify-between text-sm">
            <dt className="font-semibold text-slate-700 dark:text-slate-200">Storage used</dt>
            <dd className="text-slate-500 dark:text-slate-400">
              {formatBytes(usage)} of ~{formatBytes(LOCAL_STORAGE_QUOTA)}
            </dd>
          </div>
          <ProgressBar value={Math.max(percent, usage ? 1 : 0)} size="sm" label="Local Storage used" />
        </div>
      </dl>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={exportNow}
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 text-sm font-semibold text-white shadow-md shadow-violet-500/25 transition-transform active:scale-[0.98]"
        >
          <Download className="h-4 w-4" aria-hidden /> Export Data
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.05]"
        >
          <Upload className="h-4 w-4" aria-hidden /> Import Data
        </button>
        <button
          type="button"
          onClick={() => setConfirm('sample')}
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:col-span-2 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.05]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden /> Load Sample Data
        </button>
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <FileJson className="h-3.5 w-3.5" aria-hidden /> Backups are JSON files you can import on any browser.
      </p>

      <button
        type="button"
        onClick={() => setConfirm('clear')}
        className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-rose-300 bg-rose-50/50 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/[0.06] dark:text-rose-300 dark:hover:bg-rose-500/10"
      >
        <Trash2 className="h-4 w-4" aria-hidden /> Clear All Data
      </button>

      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          void onFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      <ConfirmationDialog
        open={!!pendingImport}
        onClose={() => setPendingImport(null)}
        onConfirm={applyImport}
        tone="brand"
        title="Replace your data with this backup?"
        confirmLabel="Import & replace"
        message={
          pendingImport && (
            <>
              <span className="font-semibold text-slate-900 dark:text-white">{pendingImport.fileName}</span> contains {pendingImport.data.tasks.length} tasks and{' '}
              {pendingImport.data.categories.length} categories
              {pendingImport.skipped.tasks + pendingImport.skipped.categories > 0 &&
                ` (${pendingImport.skipped.tasks + pendingImport.skipped.categories} invalid items will be skipped)`}
              . Your current tasks, categories and preferences will be replaced. Export first if you want to keep them.
            </>
          )
        }
      />

      <ConfirmationDialog
        open={confirm === 'sample'}
        onClose={() => setConfirm(null)}
        onConfirm={() => run(loadSampleData, 'Sample data loaded')}
        tone="brand"
        title="Load sample data?"
        confirmLabel="Load samples"
        message="Your current tasks and categories will be replaced with sample data. Your profile and preferences are kept."
      />

      <ConfirmationDialog
        open={confirm === 'clear'}
        onClose={() => setConfirm(null)}
        onConfirm={() => run(clearAllData, 'All data cleared')}
        title="Clear all application data?"
        confirmLabel="Yes, clear everything"
        message="This permanently deletes every task, category and preference stored in this browser. This cannot be undone – export a backup first if you might need it."
      />
    </SettingsCard>
  );
}
