import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Our Story | Anant Ayurveda',
  description: 'Learn about Anant Ayurveda, a Bhavnagar-based brand inspired by traditional Indian personal care practices.',
};

export default function AboutLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
