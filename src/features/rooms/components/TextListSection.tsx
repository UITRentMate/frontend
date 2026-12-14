export function TextListSection({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      <ul className="list-disc space-y-1.5 pl-5 text-ink">
        {items.map((t) => <li key={t}>{t}</li>)}
      </ul>
    </section>
  );
}
