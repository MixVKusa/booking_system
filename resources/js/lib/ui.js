export const inputClass =
    'w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 shadow-sm outline-none transition placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 disabled:cursor-not-allowed disabled:bg-zinc-100';

export const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-500';

const buttonVariants = {
    primary: 'bg-ink-900 text-white hover:bg-ink-700 focus-visible:ring-ink-900/30',
    brand: 'bg-brand-300 text-ink-900 hover:bg-brand-400 focus-visible:ring-brand-400/40',
    ghost: 'border border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400 hover:text-zinc-900 focus-visible:ring-zinc-300/50',
    danger: 'border border-red-200 bg-white text-red-600 hover:bg-red-50 focus-visible:ring-red-200',
    dark: 'bg-white/10 text-white hover:bg-white/20 focus-visible:ring-white/30',
};

export function buttonClass(variant = 'primary', extra = '') {
    return [
        'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-50',
        buttonVariants[variant] ?? buttonVariants.primary,
        extra,
    ]
        .filter(Boolean)
        .join(' ');
}

export const cardClass = 'rounded-2xl border border-zinc-200 bg-white shadow-sm';
