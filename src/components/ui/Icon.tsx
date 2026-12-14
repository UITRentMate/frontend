export function Icon({ file, className = '' }: { file: string; className?: string }) {
  return <img src={`/assets/${file}`} alt="" className={`block max-w-none shrink-0 ${className}`} />;
}
