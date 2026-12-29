import { redirect } from 'next/navigation';

export default function LegacyRenterDashboardPage() {
  redirect('/browse');
}
