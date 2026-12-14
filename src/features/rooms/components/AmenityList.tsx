import type { Amenity } from '../../../types/room';

export function AmenityList({ title, items }: { title: string; items: Amenity[] }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-muted">Chưa có thông tin.</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {items.map((a) => <li key={a.id} className="rounded-full bg-white px-3 py-1 text-sm ring-1 ring-line-strong">{a.label}</li>)}
        </ul>
      )}
    </section>
  );
}
