import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';

export default function RenterLayout(_props: { children: ReactNode }) {
  redirect('/browse');
}
