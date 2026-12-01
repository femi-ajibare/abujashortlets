import { Icon } from "./Icons";

export const SEO_FAQS = [
  {
    question: "How do I book a shortlet?",
    answer:
      "Open a listing and choose Book on WhatsApp. The link opens a chat with our host; share your dates and confirm availability and final pricing directly.",
  },
  {
    question: "Where are shortlets available?",
    answer:
      "Abujashortlets lists apartments in Abuja and Lagos. Use the city switcher and area filter to browse the current listings.",
  },
  {
    question: "Are the listed prices per night?",
    answer:
      "Yes. Prices are shown in Nigerian naira per night. Availability and final booking details should be confirmed with the host.",
  },
  {
    question: "What kinds of shortlets are listed?",
    answer:
      "Depending on the city and current availability, listings include apartments, penthouses, duplexes, studios and houses.",
  },
];

export default function FAQSection() {
  return (
    <section id="faq" className="scroll-mt-24 border-t border-sand/80 bg-white py-12 sm:py-16">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-5 sm:px-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16 lg:px-12">
        <div>
          <p className="flex items-center gap-2 text-[9.5px] font-bold uppercase tracking-[0.2em] text-clay">
            <span className="h-1.5 w-1.5 rounded-full bg-clay" />
            Before you book
          </p>
          <h2 className="mt-2 font-display text-[31px] font-light leading-tight tracking-[-0.025em] text-forest sm:text-[38px]">
            Good to know.
          </h2>
          <p className="mt-2 max-w-sm text-[12px] leading-relaxed text-forest/60">
            Clear answers about areas, nightly rates and booking directly with the host.
          </p>
        </div>

        <div className="border-t border-sand/80">
          {SEO_FAQS.map((item) => (
            <details key={item.question} className="group border-b border-sand/80">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-[12.5px] font-bold text-forest marker:hidden">
                {item.question}
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-sand text-forest/60 transition group-open:rotate-45 group-open:border-forest group-open:bg-forest group-open:text-white">
                  <Icon name="plus" className="h-3.5 w-3.5" />
                </span>
              </summary>
              <p className="max-w-2xl pb-4 pr-8 text-[11.5px] leading-relaxed text-forest/65">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}