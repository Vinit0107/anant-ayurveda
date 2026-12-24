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
  const clean = (text: string) =>
    text.replace(/\s*Last updated: December 2026\.?\s*/g, " ").trim();
  return (
    <div className="min-h-screen bg-[#0C0C0C] text-white">
      <header className="border-b border-white/10 px-4 sm:px-6 lg:px-8 py-5">
        <nav className="max-w-4xl mx-auto flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href="/" className="font-playfair font-bold text-[#1B7A53] text-lg">Anant Ayurveda</a>
          <a href="/" className="text-gray-300 hover:text-white">Home</a>
          <a href="/#products" className="text-gray-300 hover:text-white">Products</a>
          <a href="/about" className="text-gray-300 hover:text-white">About</a>
          <a href="/#contact" className="text-gray-300 hover:text-white">Contact</a>
        </nav>
      </header>
      <main className="pt-16 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl md:text-5xl font-playfair font-bold text-[#1B7A53] mb-4">{title}</h1>
          <p className="text-gray-400 mb-8">Last updated: December 2026</p>
          <div className="space-y-8 text-gray-300">
            {sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-xl font-bold text-white mb-3">{section.heading}</h2>
                {section.paragraphs.map(clean).filter(Boolean).map((paragraph) => (
                  <p key={paragraph} className="mb-3 leading-relaxed">{paragraph}</p>
                ))}
              </section>
            ))}
          </div>
        </div>
      </main>
      <footer className="border-t border-white/10 px-4 sm:px-6 lg:px-8 py-8">
        <nav className="max-w-4xl mx-auto flex flex-wrap gap-x-6 gap-y-2 text-gray-300">
          <a href="/shipping-policy" className="hover:text-white">Shipping Policy</a>
          <a href="/returns" className="hover:text-white">Returns &amp; Exchanges</a>
          <a href="/privacy-policy" className="hover:text-white">Privacy Policy</a>
          <a href="/terms" className="hover:text-white">Terms of Service</a>
          <a href="/" className="hover:text-white">Back to home</a>
        </nav>
      </footer>
    </div>
  );
}
