import type { Picture } from '@profitstudio/online-store-engine/react';

export interface Scent { name: string; note: string; sweet?: string; strong?: number; room?: string; picture: Picture; colour?: string; allergens?: string }
const WORDS = ['', 'Light', 'Medium', 'Strong'];
/** One, two or three petals, and the word. */
export const Strong = ({ n }: { n: number | undefined }) => (n ? <span className="strong"><span aria-hidden="true">{[1, 2, 3].map((i) => <i key={i} className={i <= n ? 'on' : ''} />)}</span>{WORDS[n] ?? ''}</span> : null);
