import type { School, Visit } from './types';

export const TODAY = '2026-11-20';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const fmt = (d: string) => (d ? `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}` : '—');
export const lastVisit = (s: School): Visit | undefined => s.visits[0];
export const tagOf = (s: School) => lastVisit(s)?.lead ?? 'Not Visited';
export const tel = (p: string) => `tel:${p.replace(/\s/g, '')}`;
