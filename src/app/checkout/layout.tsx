import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Checkout | Anant Ayurveda',
  description: 'Review your shipping details and continue to payment.',
};

export default function CheckoutLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
