import type { Metadata } from 'next';
import { CategoriesView } from '@/components/categories/CategoriesView';

export const metadata: Metadata = {
  title: 'Categories',
  description: 'Create, edit and organise colour-coded task categories and track their progress.',
  openGraph: { title: 'Categories · TaskFlow' },
};

export default function CategoriesPage() {
  return <CategoriesView />;
}
