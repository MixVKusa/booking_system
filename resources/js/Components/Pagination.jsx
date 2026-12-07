import { Link } from '@inertiajs/react';

function cleanLabel(label) {
    return label
        .replace('&laquo; Previous', '←')
        .replace('Next &raquo;', '→')
        .replace('&laquo;', '←')
        .replace('&raquo;', '→')
        .replace('Previous', '←')
        .replace('Next', '→');
}

export default function Pagination({ paginator }) {
    if (!paginator || paginator.last_page <= 1) {
        return null;
    }

    return (
        <div className="mt-6 flex flex-wrap items-center gap-2">
            {paginator.links.map((link, index) => {
                const label = cleanLabel(link.label);

                if (!link.url) {
                    return (
                        <span
                            key={index}
                            className="inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-zinc-200 px-3 text-sm text-zinc-300"
                        >
                            {label}
                        </span>
                    );
                }

                return (
                    <Link
                        key={index}
                        href={link.url}
                        preserveScroll
                        className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition ${
                            link.active
                                ? 'border-ink-900 bg-ink-900 text-white'
                                : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-900'
                        }`}
                    >
                        {label}
                    </Link>
                );
            })}

            <span className="ml-2 text-xs text-zinc-500">
                Всего: {paginator.total}
            </span>
        </div>
    );
}
