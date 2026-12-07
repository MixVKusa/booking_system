import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const navLink = 'rounded-lg px-3 py-2 text-sm font-medium text-zinc-400 transition hover:bg-white/5 hover:text-white';
const navLinkActive = 'bg-white/10 text-white';

const adminTabs = [
    { href: '/admin', label: 'Дашборд' },
    { href: '/admin/trainers', label: 'Тренеры' },
    { href: '/admin/categories', label: 'Категории' },
    { href: '/admin/training-types', label: 'Виды тренировок' },
    { href: '/admin/products', label: 'Товары' },
    { href: '/admin/hours', label: 'Часы зала' },
    { href: '/admin/availability', label: 'Доступность тренеров' },
    { href: '/admin/bookings', label: 'Брони' },
];

function isActive(url, href) {
    if (href === '/admin') {
        return url === '/admin';
    }

    if (href === '/schedule') {
        return url.startsWith('/schedule');
    }

    return url === href || url.startsWith(`${href}/`) || url.startsWith(`${href}?`);
}

export default function AppLayout({ children, title }) {
    const { auth, flash } = usePage().props;
    const { url } = usePage();
    const user = auth?.user ?? null;
    const [notice, setNotice] = useState(null);

    useEffect(() => {
        if (flash?.success) {
            setNotice({ tone: 'success', text: flash.success });
        } else if (flash?.error) {
            setNotice({ tone: 'error', text: flash.error });
        } else {
            setNotice(null);
        }
    }, [flash?.success, flash?.error]);

    const links = [
        { href: '/schedule', label: 'Расписание' },
        { href: '/trainers', label: 'Тренеры' },
    ];

    if (user?.role === 'visitor') {
        links.push({ href: '/bookings', label: 'Мои брони' });
    }

    if (user?.role === 'admin') {
        links.push({ href: '/admin', label: 'Админка' });
    }

    if (user?.role === 'trainer') {
        links.push({ href: '/trainer', label: 'Кабинет тренера' });
    }

    const showAdminTabs = user?.role === 'admin' && url.startsWith('/admin');

    return (
        <div className="flex min-h-screen flex-col">
            <header className="bg-ink-900 text-white">
                <div className="container-page flex items-center justify-between gap-4 py-4">
                    <Link href="/" className="flex items-center gap-2 text-lg font-black uppercase tracking-[0.2em]">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-300 text-sm text-ink-900">F</span>
                        <span>Forma</span>
                    </Link>

                    <nav className="hidden items-center gap-1 md:flex">
                        {links.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`${navLink} ${isActive(url, link.href) ? navLinkActive : ''}`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="hidden items-center gap-3 md:flex">
                        {user ? (
                            <>
                                <Link
                                    href="/profile"
                                    className="max-w-[12rem] truncate text-sm text-zinc-300 transition hover:text-white"
                                >
                                    {user.name}
                                </Link>
                                <Link href="/logout" method="post" as="button" className="text-sm text-zinc-400 transition hover:text-white">
                                    Выйти
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link href="/login" className="text-sm font-medium text-zinc-300 transition hover:text-white">
                                    Войти
                                </Link>
                                <Link
                                    href="/register"
                                    className="rounded-lg bg-brand-300 px-3.5 py-2 text-sm font-semibold text-ink-900 transition hover:bg-brand-400"
                                >
                                    Создать профиль
                                </Link>
                            </>
                        )}
                    </div>
                </div>

                <div className="container-page flex gap-1 overflow-x-auto pb-3 md:hidden">
                    {links.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`whitespace-nowrap ${navLink} ${isActive(url, link.href) ? navLinkActive : ''}`}
                        >
                            {link.label}
                        </Link>
                    ))}
                    {user ? (
                        <Link href="/logout" method="post" as="button" className="whitespace-nowrap px-3 py-2 text-sm text-zinc-400">
                            Выйти
                        </Link>
                    ) : (
                        <Link href="/login" className="whitespace-nowrap px-3 py-2 text-sm text-zinc-300">
                            Войти
                        </Link>
                    )}
                </div>
            </header>

            {showAdminTabs && (
                <div className="border-b border-zinc-200 bg-white">
                    <div className="container-page flex gap-1 overflow-x-auto py-3">
                        {adminTabs.map((tab) => (
                            <Link
                                key={tab.href}
                                href={tab.href}
                                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                                    isActive(url, tab.href)
                                        ? 'bg-ink-900 text-white'
                                        : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                                }`}
                            >
                                {tab.label}
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {notice && (
                <div className="fixed right-4 top-4 z-50 max-w-sm">
                    <div
                        className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg ${
                            notice.tone === 'success'
                                ? 'border-brand-200 bg-brand-50 text-brand-900'
                                : 'border-red-200 bg-red-50 text-red-700'
                        }`}
                    >
                        <span className="mt-0.5">{notice.tone === 'success' ? '✓' : '!'}</span>
                        <p className="flex-1">{notice.text}</p>
                        <button type="button" onClick={() => setNotice(null)} className="text-xs opacity-60 hover:opacity-100">
                            ✕
                        </button>
                    </div>
                </div>
            )}

            <main className="flex-1 py-8">
                <div className="container-page">{children}</div>
            </main>

            <footer className="mt-10 border-t border-zinc-200 bg-white">
                <div className="container-page flex flex-col gap-6 py-8 text-sm text-zinc-500 md:flex-row md:items-center md:justify-between">
                    <div>
                        <p className="text-base font-black uppercase tracking-[0.2em] text-ink-900">Forma</p>
                        <p className="mt-1">Спортивный клуб · зал, пилатес, плавание, танцы</p>
                    </div>
                    <div className="flex flex-col gap-1 md:items-end">
                        <p>Саратов</p>
                        <p>+7 (8452) 00-00-00 · hello@test.ru</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
