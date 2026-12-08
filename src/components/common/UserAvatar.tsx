'use client';

import { useState } from 'react';
import { AVATAR_PRESETS } from '@/constants';
import { cn } from '@/utils/cn';

const SIZES = {
  xs: 'h-7 w-7 text-xs',
  sm: 'h-9 w-9 text-sm',
  md: 'h-11 w-11 text-base',
  lg: 'h-16 w-16 text-2xl',
  xl: 'h-28 w-28 text-5xl',
};

interface UserAvatarProps {
  name: string;
  /** "preset:<id>", a data: URL, or "" (initials). */
  avatar?: string | null;
  size?: keyof typeof SIZES;
  className?: string;
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

/** Avatar: uploaded image, preset emoji avatar, or gradient initials. */
export function UserAvatar({ name, avatar, size = 'md', className }: UserAvatarProps) {
  const [failed, setFailed] = useState(false);
  const preset = avatar?.startsWith('preset:') ? AVATAR_PRESETS.find((p) => `preset:${p.id}` === avatar) : undefined;
  const image = avatar?.startsWith('data:image/') && !failed ? avatar : null;

  return (
    <span
      role="img"
      aria-label={`${name}'s avatar`}
      className={cn(
        'relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-gradient-to-br font-semibold text-white',
        preset ? preset.gradient : 'from-indigo-500 via-violet-500 to-fuchsia-500',
        SIZES[size],
        className,
      )}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- local data: URL chosen by the user
        <img src={image} alt="" className="h-full w-full object-cover" onError={() => setFailed(true)} />
      ) : preset ? (
        <span className="leading-none" aria-hidden>
          {preset.emoji}
        </span>
      ) : (
        <span aria-hidden>{initials(name)}</span>
      )}
    </span>
  );
}
