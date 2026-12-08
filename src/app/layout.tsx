import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { MotionProvider } from '@/components/common/MotionProvider';
import { ToastProvider } from '@/components/common/ToastNotification';
import { AppLayout } from '@/components/layout/AppLayout';
import { ThemeController } from '@/components/layout/ThemeController';
import { THEME_INIT_SCRIPT } from '@/constants/theme';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
const description =
  'TaskFlow is a premium personal task manager that runs entirely in your browser – organise, prioritise and track your tasks with a dashboard, Kanban board and calendar.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'TaskFlow – Personal Task Management', template: '%s · TaskFlow' },
  description,
  applicationName: 'TaskFlow',
  keywords: ['task manager', 'to-do list', 'kanban board', 'productivity', 'planner', 'calendar'],
  openGraph: {
    type: 'website',
    siteName: 'TaskFlow',
    title: 'TaskFlow – Personal Task Management',
    description,
    url: '/',
    locale: 'en_US',
  },
  twitter: { card: 'summary_large_image', title: 'TaskFlow – Personal Task Management', description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f6fb' },
    { media: '(prefers-color-scheme: dark)', color: '#070b1d' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <head>
        {/* Applies the saved theme before first paint – no flash of the wrong theme */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh font-sans">
        <MotionProvider>
          <ToastProvider>
            <ThemeController />
            <AppLayout>{children}</AppLayout>
          </ToastProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
