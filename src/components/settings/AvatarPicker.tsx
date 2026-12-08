'use client';

import { Check, ImageUp, Type } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Modal } from '@/components/common/Modal';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import { useToast } from '@/components/common/ToastNotification';
import { initials } from '@/components/common/UserAvatar';
import { AVATAR_PRESETS } from '@/constants';
import { cn } from '@/utils/cn';
import { readFileAsDataUrl } from '@/utils/download';

const ACCEPT = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const MAX_UPLOAD = 5 * 1024 * 1024;

/** Downscales an image to a 256×256 JPEG so it fits comfortably in Local Storage. */
async function toSmallAvatar(file: File): Promise<string> {
  const source = await readFileAsDataUrl(file);
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('This image could not be loaded.'));
    img.src = source;
  });
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser could not process the image.');
  const scale = Math.max(size / image.width, size / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  ctx.drawImage(image, (size - w) / 2, (size - h) / 2, w, h);
  return canvas.toDataURL('image/jpeg', 0.85);
}

interface AvatarPickerProps {
  open: boolean;
  name: string;
  value: string;
  onClose: () => void;
  onSelect: (avatar: string) => void;
}

/** Choose a preset avatar, upload a photo (stored locally), or use initials. */
export function AvatarPicker({ open, name, value, onClose, onSelect }: AvatarPickerProps) {
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [choice, setChoice] = useState(value);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) setChoice(value);
  }, [open, value]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPT.includes(file.type)) return toast.error('Unsupported image', 'Use a PNG, JPG, WEBP or GIF file.');
    if (file.size > MAX_UPLOAD) return toast.error('Image too large', 'Choose an image smaller than 5 MB.');
    setBusy(true);
    try {
      setChoice(await toSmallAvatar(file));
    } catch (error) {
      toast.error('Could not use this image', error instanceof Error ? error.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Choose your avatar"
      description="Pick an avatar, upload a photo or use your initials. It’s stored only in this browser."
      footer={
        <>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton
            onClick={() => {
              onSelect(choice);
              onClose();
            }}
          >
            Use this avatar
          </PrimaryButton>
        </>
      }
    >
      <div role="radiogroup" aria-label="Avatar presets" className="grid grid-cols-4 gap-3 sm:grid-cols-6">
        {AVATAR_PRESETS.map((preset) => {
          const id = `preset:${preset.id}`;
          const selected = choice === id;
          return (
            <button
              key={preset.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`Avatar ${preset.id}`}
              onClick={() => setChoice(id)}
              className={cn(
                'relative flex aspect-square items-center justify-center rounded-full bg-gradient-to-br text-3xl transition-transform hover:scale-105',
                preset.gradient,
                selected && 'ring-4 ring-violet-500 ring-offset-2 ring-offset-white dark:ring-offset-navy-900',
              )}
            >
              <span aria-hidden>{preset.emoji}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className={cn(
            'flex items-center gap-3 rounded-2xl border p-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.04]',
            choice.startsWith('data:') ? 'border-violet-400 ring-2 ring-violet-400/40' : 'border-slate-200 dark:border-white/10',
          )}
        >
          {choice.startsWith('data:') ? (
            // eslint-disable-next-line @next/next/no-img-element -- local preview
            <img src={choice} alt="" className="h-12 w-12 rounded-full object-cover" />
          ) : (
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300">
              <ImageUp className="h-5 w-5" aria-hidden />
            </span>
          )}
          <span>
            <span className="block text-sm font-semibold text-slate-900 dark:text-white">{busy ? 'Processing…' : 'Upload a photo'}</span>
            <span className="block text-xs text-slate-500 dark:text-slate-400">Resized to 256 px, saved locally</span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => setChoice('')}
          className={cn(
            'flex items-center gap-3 rounded-2xl border p-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.04]',
            choice === '' ? 'border-violet-400 ring-2 ring-violet-400/40' : 'border-slate-200 dark:border-white/10',
          )}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 font-semibold text-white">
            {initials(name)}
          </span>
          <span>
            <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
              <Type className="h-4 w-4" aria-hidden /> Use initials
            </span>
            <span className="block text-xs text-slate-500 dark:text-slate-400">Based on your display name</span>
          </span>
          {choice === '' && <Check className="ml-auto h-5 w-5 text-violet-600" aria-hidden />}
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept={ACCEPT.join(',')}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          void onFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </Modal>
  );
}
