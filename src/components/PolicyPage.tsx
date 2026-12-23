import Link from 'next/link';

type PolicySection = {
  heading: string;
  paragraphs: string[];
};

export default function PolicyPage({
  title,
  sections,
}: {
  title: string;
  sections: PolicySection[];
}) {
  return (
    <main className="min-h-screen bg-[#0C0C0C] text-white px-4 sm:px-6 lg:px-8">
      <header className="max-w-4xl mx-auto flex items-center justify-between py-6 border-b border-white/10">
        <Link href="/" className="font-bold tracking-wide text-[#1B7A53]">ANANT AYURVEDA</Link>
        <nav className="flex gap-5 text-sm text-gray-300">
          <Link href="/" className="hover:text-white">Home</Link>
          <Link href="/about" className="hover:text-white">Our Story</Link>
          <Link href="/#products" className="hover:text-white">Products</Link>
        </nav>
      </header>
      <div className="max-w-4xl mx-auto pt-16 pb-24">
        <h1 className="text-3xl md:text-5xl font-playfair font-bold text-[#1B7A53] mb-4">{title}</h1>
        <p className="text-gray-400 mb-8">Last updated: December 2026</p>
        <div className="space-y-8 text-gray-300">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl font-bold text-white mb-3">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mb-3 leading-relaxed">{paragraph}</p>
              ))}
            </section>
          ))}
        </div>
        <footer className="mt-16 pt-8 border-t border-white/10 text-sm text-gray-400 flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/shipping-policy" className="hover:text-white">Shipping Policy</Link>
          <Link href="/returns" className="hover:text-white">Returns &amp; Exchanges</Link>
          <Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-white">Terms of Service</Link>
          <Link href="/" className="hover:text-white">Back to home</Link>
        </footer>
      </div>
    </main>
  );
}
