import React from 'react';
import { PELAYANAN_TAB_META } from '@/lib/pelayanan-content';
import { PelayananCategoryClient } from './pelayanan-category-client';

export function generateStaticParams() {
  return PELAYANAN_TAB_META.map((c) => ({ category: c.id }));
}

export default function PelayananCategoryPage() {
  return <PelayananCategoryClient />;
}
