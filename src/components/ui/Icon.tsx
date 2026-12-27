import type { DiscoveryIconProps } from '@/types/ui.types';

export function Icon({ file, className = '' }: DiscoveryIconProps) {
  return (
    <img src={`/assets/${file}`} alt="" className={`block max-w-none shrink-0 ${className}`} />
  );
}
