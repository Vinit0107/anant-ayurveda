import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My Orders | Anant Ayurveda',
  description: 'View your Anant Ayurveda order history and delivery status.',
};

export default function OrdersLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
