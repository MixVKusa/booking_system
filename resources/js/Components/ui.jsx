import { inputClass, labelClass } from '../lib/ui';

export function Input({ label, error, hint, id, className = '', ...props }) {
    const inputId = id ?? props.name;

    return (
        <div>
            {label && (
                <label htmlFor={inputId} className={labelClass}>
                    {label}
                </label>
            )}
            <input id={inputId} className={`${inputClass} ${className}`} {...props} />
            {hint && !error && <p className="mt-1 text-xs text-zinc-400">{hint}</p>}
            {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
        </div>
    );
}

export function Textarea({ label, error, id, className = '', rows = 4, ...props }) {
    const inputId = id ?? props.name;

    return (
        <div>
            {label && (
                <label htmlFor={inputId} className={labelClass}>
                    {label}
                </label>
            )}
            <textarea id={inputId} rows={rows} className={`${inputClass} ${className}`} {...props} />
            {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
        </div>
    );
}

export function Select({ label, error, id, className = '', children, ...props }) {
    const inputId = id ?? props.name;

    return (
        <div>
            {label && (
                <label htmlFor={inputId} className={labelClass}>
                    {label}
                </label>
            )}
            <select id={inputId} className={`${inputClass} ${className}`} {...props}>
                {children}
            </select>
            {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
        </div>
    );
}

export function Checkbox({ label, id, error, ...props }) {
    const inputId = id ?? props.name;

    return (
        <div>
            <label htmlFor={inputId} className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-700">
                <input
                    id={inputId}
                    type="checkbox"
                    className="h-4 w-4 rounded border-zinc-300 text-brand-500 focus:ring-brand-300"
                    {...props}
                />
                {label}
            </label>
            {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
        </div>
    );
}

const badgeTones = {
    zinc: 'bg-zinc-100 text-zinc-600',
    brand: 'bg-brand-100 text-brand-800',
    green: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-red-50 text-red-600',
    dark: 'bg-ink-900 text-white',
};

export function Badge({ children, tone = 'zinc', className = '' }) {
    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${badgeTones[tone] ?? badgeTones.zinc} ${className}`}
        >
            {children}
        </span>
    );
}

export function PageHeader({ eyebrow, title, subtitle, actions }) {
    return (
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
                {eyebrow && <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-brand-700">{eyebrow}</p>}
                <h1 className="text-3xl font-black tracking-tight text-ink-900 md:text-4xl">{title}</h1>
                {subtitle && <p className="mt-2 max-w-2xl text-sm text-zinc-500">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}

export function StatCard({ label, value, hint, accent = false }) {
    return (
        <div className={`rounded-2xl border p-5 ${accent ? 'border-brand-200 bg-brand-50' : 'border-zinc-200 bg-white'}`}>
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{label}</p>
            <p className="mt-2 text-3xl font-black tracking-tight text-ink-900">{value}</p>
            {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
        </div>
    );
}

export function EmptyState({ title, text, action }) {
    return (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
            <p className="text-lg font-bold text-ink-900">{title}</p>
            {text && <p className="mx-auto mt-2 max-w-md text-sm text-zinc-500">{text}</p>}
            {action && <div className="mt-5 flex justify-center">{action}</div>}
        </div>
    );
}

export function Alert({ tone = 'amber', children, className = '' }) {
    const tones = {
        amber: 'border-amber-200 bg-amber-50 text-amber-800',
        red: 'border-red-200 bg-red-50 text-red-700',
        brand: 'border-brand-200 bg-brand-50 text-brand-900',
        zinc: 'border-zinc-200 bg-zinc-50 text-zinc-600',
    };

    return (
        <div className={`rounded-xl border px-4 py-3 text-sm ${tones[tone] ?? tones.zinc} ${className}`}>
            {children}
        </div>
    );
}

export function Divider({ className = '' }) {
    return <div className={`h-px w-full bg-zinc-200 ${className}`} />;
}
