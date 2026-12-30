import type { School, Visit } from './types';

export const TODAY = (() => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
})();
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const fmt = (d: string) => (d ? `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}` : '—');
export const lastVisit = (s: School): Visit | undefined => s.visits[0];
export const tagOf = (s: School) => lastVisit(s)?.lead ?? 'Not Visited';
export const tel = (p: string) => `tel:${p.replace(/\s/g, '')}`;
