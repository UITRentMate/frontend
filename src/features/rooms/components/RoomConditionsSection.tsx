import type { RoomConditionsSectionProps } from '../types';

export function RoomConditionsSection({
  conditions,
  fallbackConditions,
  houseRules,
}: RoomConditionsSectionProps) {
  const extraRules = houseRules
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6">
      <h2 className="mb-3 text-lg font-bold tracking-tight text-ink">
        Điều kiện thuê &amp; Nội quy
      </h2>

      {conditions.length > 0 ? (
        <dl className="divide-y divide-zinc-200 border-t border-zinc-200 text-sm">
          {conditions.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-baseline justify-between gap-2 py-3"
            >
              <dt className="text-muted">
                {item.label}
                {item.subValue && (
                  <span className="ml-2 text-xs text-soft">({item.subValue})</span>
                )}
              </dt>
              <dd className="font-semibold text-ink tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink">
          {fallbackConditions.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      )}

      {extraRules.length > 0 && (
        <p className="mt-4 border-t border-zinc-200 pt-3 text-xs leading-5 text-muted">
          <strong className="font-semibold text-ink">Nội quy khu trọ:</strong>{' '}
          {extraRules.join(' · ')}
        </p>
      )}
    </section>
  );
}
