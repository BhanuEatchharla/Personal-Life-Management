import type { Metadata } from 'next';
import { SettingsView } from '@/components/settings/SettingsView';

export const metadata: Metadata = {
  title: 'Settings',
  description: 'Manage your profile, theme, notification preferences and data (export, import, clear).',
  openGraph: { title: 'Settings · TaskFlow' },
};

export default function SettingsPage() {
  return <SettingsView />;
}
