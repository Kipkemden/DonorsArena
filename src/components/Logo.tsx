import { classnames } from '@/lib/utils';

export function Logo({ className = '', showText = true }: { className?: string; showText?: boolean }) {
  return (
    <div className={classnames('flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="40" height="40" rx="8" fill="#101C2C" />
        <path d="M20 8 L28 16 L20 32 L12 16 Z" fill="#087F5B" />
        <circle cx="20" cy="14" r="3" fill="#D6A84B" />
        <path d="M16 18 L20 22 L24 18" stroke="#F8F6F0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {showText && (
        <div className="flex flex-col leading-none">
          <span className="font-serif text-lg font-semibold tracking-tight text-midnight-700">Donors Arena</span>
          <span className="text-[10px] font-medium uppercase tracking-widest text-emerald-500">Where Generosity Makes a Difference</span>
        </div>
      )}
    </div>
  );
}
