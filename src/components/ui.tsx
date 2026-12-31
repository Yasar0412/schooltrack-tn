import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';

export const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ');

type Variant = 'primary' | 'outline' | 'ghost' | 'danger';
const VARIANT: Record<Variant, string> = {
  primary: 'bg-brand text-white',
  outline: 'border border-brand bg-white text-brand',
  ghost: 'border border-line bg-white text-ink',
  danger: 'border border-red-200 bg-red-50 text-danger',
};
export const btnCls = (v: Variant = 'primary', extra?: string) =>
  cx('block w-full cursor-pointer rounded-[10px] px-4 py-3 text-center font-semibold no-underline disabled:opacity-40', VARIANT[v], extra);

export function Btn({ variant = 'primary', className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={btnCls(variant, className)} {...p} />;
}

export const inputCls = 'w-full rounded-[10px] border border-line bg-white p-[11px]';

export function Spinner({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cx('inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent', className)}
    />
  );
}

export function LoadingScreen({ label = 'Loading SchoolTrack TN...' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="fixed inset-0 z-[100] flex min-h-[100dvh] w-screen flex-col items-center justify-center gap-5 overflow-hidden bg-[#f7f6ff] px-6 text-center text-sm font-medium text-muted"
    >
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white shadow-lg shadow-brand/10 ring-1 ring-brand/10">
        <span className="text-4xl" aria-hidden="true">🏫</span>
      </div>
      <div className="flex flex-col items-center gap-3">
        <Spinner className="h-9 w-9 border-brand border-r-transparent" />
        <span className="text-base font-semibold text-ink">{label}</span>
        <span className="text-xs font-normal text-muted">Getting everything ready for you</span>
      </div>
    </div>
  );
}

export function Frame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx(
        'relative mx-auto flex min-h-screen max-w-frame flex-col bg-white',
        className
      )}
    >
      {children}
    </div>
  );
}
export const Page = ({ children }: { children: ReactNode }) => <main className="flex-1 overflow-auto p-4 pb-24">{children}</main>;

export function Top({
  title,
  back,
  right,
}: {
  title: string;
  back?: (() => void) | null;
  right?: ReactNode;
}) {
  return (
    <header className="flex items-center gap-3 border-b border-line px-4 py-3.5 text-lg font-bold">
      {back && (
        <button aria-label="Back" className="text-xl" onClick={back}>
          ←
        </button>
      )}

      <span className="flex-1 min-w-0 pl-12 md:pl-0">
        {title}
      </span>

      {right}
    </header>
  );
}

export const H3 = ({ children }: { children: ReactNode }) => <h3 className="mb-2 mt-[18px] text-base font-bold">{children}</h3>;
export const Sub = ({ children }: { children: ReactNode }) => <span className="block text-xs text-muted">{children}</span>;
export const Card = ({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) => (
  <div onClick={onClick} className={cx('rounded-2xl border border-line bg-white p-3', onClick && 'cursor-pointer', className)}>{children}</div>
);
export const Avatar = ({ children = '🏫' }: { children?: ReactNode }) => (
  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] bg-gradient-to-br from-green-300 to-sky-400 text-xl">{children}</div>
);
export const Item = ({ children, onClick }: { children: ReactNode; onClick?: () => void }) => (
  <div onClick={onClick} className="flex cursor-pointer items-center gap-3 border-b border-line py-3">{children}</div>
);
export const SectionLabel = ({ children }: { children: ReactNode }) => (
  <div className="mb-1.5 mt-3.5 rounded-lg bg-brand-light px-2.5 py-1.5 text-[13px] font-bold text-brand">{children}</div>
);

const TAG: Record<string, string> = {
  Interested: 'bg-blue-100 text-info', New: 'bg-green-100 text-ok', Successful: 'bg-green-100 text-ok',
  Lost: 'bg-red-100 text-danger', 'Follow-up': 'bg-orange-100 text-warn',
};
export const Tag = ({ t }: { t: string }) => (
  <span className={cx('inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold', TAG[t] ?? 'bg-gray-100 text-muted')}>{t}</span>
);

export const Chip = ({ on, children, onClick }: { on?: boolean; children: ReactNode; onClick?: () => void }) => (
  <button onClick={onClick} className={cx('rounded-full border px-3 py-1.5 text-[13px]', on ? 'border-brand bg-brand text-white' : 'border-line bg-white')}>{children}</button>
);

export function Tabs({ items, value, onChange }: { items: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="my-3.5 flex border-b border-line">
      {items.map((i) => (
        <button key={i} onClick={() => onChange(i)} className={cx('flex-1 py-2.5', i === value ? 'border-b-2 border-brand font-bold text-brand' : 'text-muted')}>{i}</button>
      ))}
    </div>
  );
}

export function Field({ l, req, children }: { l: string; req?: boolean; children: ReactNode }) {
  return (
    <div>
      <label className="mb-1 mt-3 block text-xs font-semibold">{l}{req && <i className="not-italic text-danger"> *</i>}</label>
      {children}
    </div>
  );
}
export const Sel = ({ v, set, opts }: { v: string; set: (v: string) => void; opts: string[] }) => (
  <select className={inputCls} value={v} onChange={(e) => set(e.target.value)}>{opts.map((o) => <option key={o}>{o}</option>)}</select>
);
export const Inp = ({ v, set, ...p }: { v: string; set: (v: string) => void } & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) => (
  <input className={inputCls} value={v} onChange={(e) => set(e.target.value)} {...p} />
);
export const TextArea = ({ v, set, rows = 3 }: { v: string; set: (v: string) => void; rows?: number }) => (
  <textarea className={inputCls} rows={rows} value={v} onChange={(e) => set(e.target.value)} />
);

export const NotFound = () => (
  <>
    <Top title="Not found" />
    <Page><p className="text-muted">School not found.</p></Page>
  </>
);
