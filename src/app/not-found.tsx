import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#0C0C0C] text-white flex flex-col items-center justify-center px-4 text-center">
      <p className="text-sm tracking-widest text-[#1B7A53] mb-4">ANANT AYURVEDA</p>
      <h1 className="text-4xl font-bold mb-4">404</h1>
      <p className="text-gray-400 mb-8">This page could not be found.</p>
      <Link href="/" className="bg-[#1B7A53] text-white px-6 py-3 rounded-xl font-bold">Back to home</Link>
    </main>
  );
}
