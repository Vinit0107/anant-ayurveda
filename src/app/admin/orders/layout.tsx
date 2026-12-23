import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Order Management | Anant Ayurveda',
  description: 'Manage Anant Ayurveda orders.',
  robots: { index: false, follow: false },
};

export default function AdminOrdersLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
