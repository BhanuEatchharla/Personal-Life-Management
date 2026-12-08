'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, BarChart3, Bell, CalendarDays, Camera, Check, Clock, Database, Laptop, Lock, Monitor, Moon, Settings, Sun, UserRound } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { fieldA11y, FormField } from '@/components/common/FormField';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import { UserAvatar } from '@/components/common/UserAvatar';
import { PageHeader } from '@/components/layout/PageHeader';
import { usePreferences } from '@/hooks/usePreferences';
import { useTheme } from '@/hooks/useTheme';
import { profileSchema, type ProfileFormValues } from '@/lib/validations';
import type { NotificationPreferences, ThemePreference } from '@/types';
import { cn, INPUT, SURFACE } from '@/utils/cn';
import { AvatarPicker } from './AvatarPicker';
import { DataManagementCard } from './DataManagementCard';
import { SettingsCard } from './SettingsCard';
import { ToggleSwitch } from './ToggleSwitch';

const SECTIONS = [
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'appearance', label: 'Appearance', icon: Monitor },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'data', label: 'Data Management', icon: Database },
];

const THEMES: { value: ThemePreference; label: string; description: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', description: 'Clean and bright interface', icon: Sun },
  { value: 'dark', label: 'Dark', description: 'Easy on your eyes', icon: Moon },
  { value: 'system', label: 'System', description: 'Match your device settings', icon: Laptop },
];

const NOTIFICATION_ROWS: { key: keyof NotificationPreferences; label: string; description: string; icon: typeof Bell }[] = [
  { key: 'taskReminders', label: 'Task Reminders', description: 'Get notified about tasks due in the next 3 days.', icon: CalendarDays },
  { key: 'dueDateAlerts', label: 'Due Date Alerts', description: 'Receive alerts for tasks due today.', icon: Clock },
  { key: 'overdueAlerts', label: 'Overdue Alerts', description: 'Be reminded when tasks pass their due date.', icon: AlertTriangle },
  { key: 'dailySummary', label: 'Daily Summary', description: 'Get a daily summary of your tasks and progress.', icon: BarChart3 },
];

function ThemePreview({ variant }: { variant: ThemePreference }) {
  if (variant === 'system') {
    return (
      <span className="flex h-12 w-16 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-slate-100 from-50% to-navy-800 to-50% ring-1 ring-slate-200 dark:ring-white/10" aria-hidden>
        <Sun className="h-4 w-4 text-amber-500" />
        <Moon className="h-4 w-4 text-indigo-200" />
      </span>
    );
  }
  const dark = variant === 'dark';
  return (
    <span className={cn('flex h-12 w-16 flex-col justify-center gap-1.5 rounded-lg px-2.5 ring-1', dark ? 'bg-navy-800 ring-white/10' : 'bg-indigo-50 ring-indigo-100')} aria-hidden>
      <span className={cn('h-1.5 w-full rounded-full', dark ? 'bg-white/30' : 'bg-indigo-300')} />
      <span className={cn('h-1.5 w-3/4 rounded-full', dark ? 'bg-white/20' : 'bg-indigo-200')} />
      <span className={cn('h-1.5 w-full rounded-full', dark ? 'bg-white/30' : 'bg-indigo-300')} />
    </span>
  );
}

/** Screen 6 – profile, appearance, notifications and data management. */
export function SettingsView() {
  const uid = useId();
  const { preferences, hydrated, updatePreferences } = usePreferences();
  const { theme, setTheme, mounted } = useTheme();
  const [avatar, setAvatar] = useState(preferences.avatar);
  const [notificationsEnabled, setNotificationsEnabled] = useState(preferences.notificationsEnabled);
  const [notifications, setNotifications] = useState(preferences.notifications);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('profile');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { displayName: preferences.displayName, email: preferences.email },
  });

  // Load saved values once Local Storage has been read (after mount)
  const resetAll = () => {
    reset({ displayName: preferences.displayName, email: preferences.email });
    setAvatar(preferences.avatar);
    setNotificationsEnabled(preferences.notificationsEnabled);
    setNotifications(preferences.notifications);
  };
  // Only profile/notification fields – changing the theme must not discard unsaved edits
  const savedKey = JSON.stringify([preferences.displayName, preferences.email, preferences.avatar, preferences.notificationsEnabled, preferences.notifications]);
  useEffect(() => {
    if (hydrated) resetAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run when the saved values change
  }, [hydrated, savedKey]);

  // Highlight the section currently in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActiveSection((visible.target as HTMLElement).dataset.section ?? 'profile');
      },
      { rootMargin: '-20% 0px -60% 0px' },
    );
    document.querySelectorAll('[data-section]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const dirty =
    isDirty ||
    avatar !== preferences.avatar ||
    notificationsEnabled !== preferences.notificationsEnabled ||
    JSON.stringify(notifications) !== JSON.stringify(preferences.notifications);

  const save = handleSubmit((values) => {
    updatePreferences(
      { displayName: values.displayName.trim(), email: values.email.trim(), avatar, notificationsEnabled, notifications },
      { message: 'Settings saved' },
    );
  });

  const displayName = watch('displayName') || preferences.displayName;

  return (
    <form onSubmit={save} noValidate className="pb-24">
      <PageHeader title="Settings" description="Manage your profile, appearance, notifications, and data preferences." icon={Settings} />

      <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        <nav aria-label="Settings sections" className={cn(SURFACE, 'h-fit p-3 lg:sticky lg:top-28')}>
          <ul className="scrollbar-none flex gap-1 overflow-x-auto lg:flex-col">
            {SECTIONS.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={activeSection === id ? 'true' : undefined}
                  onClick={() => setActiveSection(id)}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-medium whitespace-nowrap transition-colors',
                    activeSection === id
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.04] dark:hover:text-white',
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-6">
          {/* Profile */}
          <SettingsCard id="profile" title="Profile" description="Update your display name and profile picture." icon={UserRound}>
            <div className="flex flex-col gap-6 md:flex-row md:items-start">
              <div className="relative mx-auto shrink-0 md:mx-0">
                <UserAvatar name={displayName} avatar={hydrated ? avatar : ''} size="xl" className="ring-4 ring-white shadow-xl dark:ring-navy-900" />
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  aria-label="Change avatar"
                  className="absolute right-0 bottom-1 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg ring-4 ring-white transition-transform hover:scale-110 dark:ring-navy-900"
                >
                  <Camera className="h-4 w-4" />
                </button>
              </div>
              <div className="grid flex-1 gap-5 sm:grid-cols-2">
                <FormField id={`${uid}-name`} label="Display Name" required error={errors.displayName?.message}>
                  <input
                    {...fieldA11y(`${uid}-name`, errors.displayName?.message)}
                    {...register('displayName')}
                    autoComplete="name"
                    maxLength={60}
                    className={cn(INPUT, 'h-12 text-base', errors.displayName && 'border-rose-400')}
                  />
                </FormField>
                <FormField id={`${uid}-email`} label="Email Address (optional)" error={errors.email?.message}>
                  <input
                    {...fieldA11y(`${uid}-email`, errors.email?.message)}
                    {...register('email')}
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    className={cn(INPUT, 'h-12 text-base', errors.email && 'border-rose-400')}
                  />
                </FormField>
                <p className="flex items-center gap-1.5 text-xs text-slate-500 sm:col-span-2 dark:text-slate-400">
                  <Lock className="h-3.5 w-3.5" aria-hidden />
                  Your profile is saved only in this browser and never sent anywhere.
                </p>
              </div>
            </div>
          </SettingsCard>

          <div className="grid gap-6 2xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <div className="space-y-6">
              {/* Appearance */}
              <SettingsCard id="appearance" title="Appearance" description="Choose how TaskFlow looks for you. Changes apply instantly." icon={Monitor} delay={0.05}>
                <div role="radiogroup" aria-label="Theme" className="grid gap-3 sm:grid-cols-3">
                  {THEMES.map(({ value, label, description }) => {
                    const active = mounted && theme === value;
                    return (
                      <motion.button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setTheme(value)}
                        whileTap={{ scale: 0.98 }}
                        className={cn(
                          'relative flex flex-col gap-3 rounded-2xl border-2 p-4 text-left transition-colors',
                          active ? 'border-violet-500 bg-violet-50/50 dark:border-violet-400 dark:bg-violet-500/[0.08]' : 'border-slate-200 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/20',
                        )}
                      >
                        <span className="flex items-start justify-between">
                          <span
                            className={cn(
                              'flex h-5 w-5 items-center justify-center rounded-full border-2',
                              active ? 'border-violet-500' : 'border-slate-300 dark:border-slate-600',
                            )}
                            aria-hidden
                          >
                            {active && <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />}
                          </span>
                          <ThemePreview variant={value} />
                        </span>
                        <span>
                          <span className="block font-semibold text-slate-900 dark:text-white">{label}</span>
                          <span className="block text-xs text-slate-500 dark:text-slate-400">{description}</span>
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </SettingsCard>

              {/* Notifications */}
              <SettingsCard id="notifications" title="Notification Preferences" description="Control how and when you receive reminders." icon={Bell} delay={0.1}>
                <div className="rounded-xl bg-slate-50 px-4 dark:bg-white/[0.03]">
                  <ToggleSwitch
                    checked={notificationsEnabled}
                    onChange={setNotificationsEnabled}
                    label="Enable notifications"
                    description="Show reminders in the bell menu and as pop-up toasts."
                  />
                </div>
                <div className="mt-2 divide-y divide-slate-100 dark:divide-white/[0.05]">
                  {NOTIFICATION_ROWS.map((row) => (
                    <ToggleSwitch
                      key={row.key}
                      icon={row.icon}
                      label={row.label}
                      description={row.description}
                      checked={notifications[row.key]}
                      disabled={!notificationsEnabled}
                      onChange={(value) => setNotifications((n) => ({ ...n, [row.key]: value }))}
                    />
                  ))}
                </div>
              </SettingsCard>
            </div>

            <DataManagementCard />
          </div>
        </div>
      </div>

      {/* Save bar */}
      <AnimatePresence>
        {dirty && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed inset-x-4 bottom-20 z-30 sm:inset-x-auto sm:right-8 lg:bottom-6"
          >
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 pl-5 shadow-2xl backdrop-blur dark:border-white/10 dark:bg-navy-800/95">
              <p className="mr-2 hidden text-sm font-medium text-slate-600 sm:block dark:text-slate-300">You have unsaved changes</p>
              <SecondaryButton onClick={resetAll}>Cancel</SecondaryButton>
              <PrimaryButton type="submit" icon={Check}>
                Save Changes
              </PrimaryButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AvatarPicker open={pickerOpen} name={displayName} value={avatar} onClose={() => setPickerOpen(false)} onSelect={setAvatar} />
    </form>
  );
}
