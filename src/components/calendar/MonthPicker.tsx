'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/utils/cn';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface MonthPickerProps {
  label: string;
  value: Date;
  onSelect: (year: number, month: number) => void;
}

/** Month/year label that opens a quick month picker. */
export function MonthPicker({ label, value, onSelect }: MonthPickerProps) {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(value.getFullYear());
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setYear(value.getFullYear());
    const onPointer = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, value]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="flex h-10 items-center gap-2 rounded-xl px-3 text-lg font-bold text-slate-900 hover:bg-slate-100 sm:text-xl dark:text-white dark:hover:bg-white/[0.06]"
      >
        <span aria-live="polite">{label}</span>
        <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Choose month"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute top-12 left-0 z-30 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-white/10 dark:bg-navy-800"
          >
            <div className="mb-3 flex items-center justify-between">
              <button type="button" onClick={() => setYear((y) => y - 1)} aria-label="Previous year" className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-white/10">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-semibold text-slate-900 dark:text-white">{year}</span>
              <button type="button" onClick={() => setYear((y) => y + 1)} aria-label="Next year" className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-white/10">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {MONTHS.map((m, i) => {
                const active = year === value.getFullYear() && i === value.getMonth();
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      onSelect(year, i);
                      setOpen(false);
                    }}
                    className={cn(
                      'rounded-lg py-2 text-sm font-medium transition-colors',
                      active
                        ? 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.08]',
                    )}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
