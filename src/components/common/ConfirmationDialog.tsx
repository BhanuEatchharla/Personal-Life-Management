'use client';

import { AlertTriangle } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Modal } from './Modal';
import { PrimaryButton } from './PrimaryButton';
import { SecondaryButton } from './SecondaryButton';

export interface ConfirmationDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<unknown> | void;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'brand';
}

/** "Are you sure?" dialog used before destructive actions. */
export function ConfirmationDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  tone = 'danger',
}: ConfirmationDialogProps) {
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      locked={busy}
      footer={
        <>
          <SecondaryButton onClick={onClose} disabled={busy} data-autofocus>
            {cancelLabel}
          </SecondaryButton>
          <PrimaryButton tone={tone} onClick={handleConfirm} loading={busy}>
            {confirmLabel}
          </PrimaryButton>
        </>
      }
    >
      <div className="flex gap-4">
        <div
          className={
            tone === 'danger'
              ? 'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400'
              : 'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400'
          }
        >
          <AlertTriangle className="h-5 w-5" aria-hidden />
        </div>
        <div className="text-sm leading-6 text-slate-600 dark:text-slate-300">{message}</div>
      </div>
    </Modal>
  );
}
