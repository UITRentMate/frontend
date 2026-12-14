import { Link } from 'react-router-dom';
import { Icon } from '../../../components/ui/Icon';

export function HomeLogo({ footer = false }: { footer?: boolean }) {
  return (
    <Link to="/home" className={`inline-flex w-fit items-center gap-3 ${footer ? '' : 'p-1'}`} aria-label="RentMate – Trang chủ">
      <span className={`grid shrink-0 place-items-center rounded-xl border border-line-strong/80 bg-chip ${footer ? 'size-9' : 'size-10'}`}><Icon file={footer ? '3a478.svg' : '06855.svg'} /></span>
      <span>
        <span className="block text-xl leading-5 font-bold tracking-[-.5px]">RentMate</span>
        {!footer && <span className="mt-1 block w-[92px] text-xs leading-3 font-medium text-muted">Kênh Thuê Phòng &amp; Ở Ghép</span>}
      </span>
    </Link>
  );
}
