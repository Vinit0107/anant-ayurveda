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
    <main className="min-h-screen bg-[#0C0C0C] text-white pt-24 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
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
      </div>
    </main>
  );
}
