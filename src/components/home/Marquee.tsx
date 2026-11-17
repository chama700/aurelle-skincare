const ITEMS = [
  "Dermatologically tested",
  "Formulated in Grasse",
  "Refillable glass",
  "Vegan & cruelty-free",
  "Dermatologist tested",
  "Fragrance-free options",
];

export function Marquee() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div className="overflow-hidden border-y border-line bg-ivory py-6" aria-label="Our commitments">
      <ul className="animate-marquee flex w-max items-center" aria-hidden>
        {[...row, ...row].map((t, i) => (
          <li key={i} className="flex items-center whitespace-nowrap">
            <span className="px-8 font-serif text-2xl text-umber sm:text-3xl">{t}</span>
            <span className="h-1.5 w-1.5 rotate-45 bg-champagne" />
          </li>
        ))}
      </ul>
      <p className="sr-only">{ITEMS.join(", ")}</p>
    </div>
  );
}
