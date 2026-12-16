import { CalendarClock, Clock, PawPrint, ShieldCheck, Users } from 'lucide-react';

import type { RoomContractCondition } from '@/types/room';

import type { RoomConditionsSectionProps } from '../types';

function ConditionIcon({ iconKey }: { iconKey: RoomContractCondition['iconKey'] }) {
  const cls = 'size-4 text-brand';
  if (iconKey === 'deposit') return <ShieldCheck className={cls} aria-hidden="true" />;
  if (iconKey === 'duration') return <CalendarClock className={cls} aria-hidden="true" />;
  if (iconKey === 'occupancy') return <Users className={cls} aria-hidden="true" />;
  if (iconKey === 'pet') return <PawPrint className={cls} aria-hidden="true" />;
  return <Clock className={cls} aria-hidden="true" />;
}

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
    <section className="rounded-2xl border border-line-strong/70 bg-white p-6 shadow-xs">
      <h2 className="mb-4 flex items-center gap-2.5 text-lg font-bold text-ink">
        <span className="h-5 w-1 rounded-full bg-brand" aria-hidden="true" />
        Điều kiện thuê &amp; Quy định hợp đồng
      </h2>

      {conditions.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {conditions.map((item) => (
            <div
              key={item.id}
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-wash/75 px-4 py-3.5 ${
                item.fullWidth ? 'sm:col-span-2' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-chip">
                  <ConditionIcon iconKey={item.iconKey} />
                </span>
                <div>
                  <p className="text-[11px] font-bold tracking-[0.45px] text-muted uppercase">
                    {item.label}
                  </p>
                  {item.subValue && <p className="mt-0.5 text-xs text-soft">{item.subValue}</p>}
                </div>
              </div>
              <p className="text-sm font-bold text-ink">{item.value}</p>
            </div>
          ))}
        </div>
      ) : (
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink">
          {fallbackConditions.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      )}

      {extraRules.length > 0 && (
        <p className="mt-3 text-xs text-muted">
          <strong className="text-ink">Nội quy khu trọ:</strong> {extraRules.join(' • ')}
        </p>
      )}
    </section>
  );
}
