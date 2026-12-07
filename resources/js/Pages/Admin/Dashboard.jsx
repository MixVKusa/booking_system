import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '../../Components/AppLayout';
import { Badge, EmptyState, PageHeader, StatCard } from '../../Components/ui';
import { formatDateLong, formatPrice } from '../../lib/format';
import { buttonClass, cardClass } from '../../lib/ui';

export default function AdminDashboard({ stats, recentBookings, schedule }) {
    function regenerate() {
        if (window.confirm('Пересоздать расписание зала и тренеров на весь горизонт?')) {
            router.post('/admin/schedule/regenerate', {}, { preserveScroll: true });
        }
    }

    return (
        <AppLayout>
            <Head title="Админ-панель" />

            <PageHeader
                eyebrow="Администрирование"
                title="Дашборд клуба"
                subtitle="Ключевые показатели, последние брони и управление расписанием."
                actions={
                    <>
                        <button type="button" onClick={regenerate} className={buttonClass('ghost')}>
                            Пересоздать расписание
                        </button>
                        <Link href="/admin/trainers/create" className={buttonClass('brand')}>
                            Добавить тренера
                        </Link>
                    </>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                <StatCard label="Посетители" value={stats.visitors} />
                <StatCard label="Тренеры" value={stats.trainers} />
                <StatCard label="Брони сегодня" value={stats.bookings_today} accent />
                <StatCard label="Предстоящие" value={stats.upcoming} />
                <StatCard label="Выручка за месяц" value={formatPrice(stats.revenue_month)} hint="по подтверждённым броням" />
                <StatCard label="Товары" value={stats.products} />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
                <section className={`${cardClass} overflow-hidden`}>
                    <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
                        <h2 className="text-lg font-black tracking-tight text-ink-900">Последние брони</h2>
                        <Link href="/admin/bookings" className="text-sm font-semibold text-brand-700 hover:underline">
                            Все брони →
                        </Link>
                    </div>

                    {recentBookings.length === 0 ? (
                        <div className="p-5">
                            <EmptyState title="Броней пока нет" text="Как только посетители запишутся, брони появятся здесь." />
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[640px] text-left text-sm">
                                <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-400">
                                    <tr>
                                        <th className="px-5 py-3 font-semibold">Бронь</th>
                                        <th className="px-5 py-3 font-semibold">Клиент</th>
                                        <th className="px-5 py-3 font-semibold">Занятие</th>
                                        <th className="px-5 py-3 font-semibold">Сумма</th>
                                        <th className="px-5 py-3 font-semibold">Статус</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100">
                                    {recentBookings.map((booking) => (
                                        <tr key={booking.id} className="align-top">
                                            <td className="whitespace-nowrap px-5 py-3">
                                                <p className="font-semibold text-ink-900">{booking.number}</p>
                                                <p className="text-xs text-zinc-400">{formatDateLong(booking.date)}</p>
                                                <p className="text-xs text-zinc-400">
                                                    {booking.starts_at}–{booking.ends_at}
                                                </p>
                                            </td>
                                            <td className="px-5 py-3">
                                                <p className="text-ink-900">{booking.visitor}</p>
                                                <p className="whitespace-nowrap text-xs text-zinc-400">
                                                    {booking.visitor_phone ?? booking.visitor_email}
                                                </p>
                                            </td>
                                            <td className="px-5 py-3">
                                                <p className="text-ink-900">{booking.title}</p>
                                                {booking.trainer && <p className="text-xs text-zinc-400">{booking.trainer}</p>}
                                            </td>
                                            <td className="px-5 py-3 font-semibold text-ink-900">{formatPrice(booking.total)}</td>
                                            <td className="px-5 py-3">
                                                <Badge tone={booking.status === 'cancelled' ? 'red' : 'green'}>
                                                    {booking.status === 'cancelled' ? 'отменена' : 'подтверждена'}
                                                </Badge>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <aside className="space-y-6">
                    <section className={`${cardClass} p-6`}>
                        <h2 className="text-lg font-black tracking-tight text-ink-900">Расписание</h2>
                        <dl className="mt-4 space-y-2 text-sm">
                            <div className="flex justify-between gap-3">
                                <dt className="text-zinc-500">Интервалов зала</dt>
                                <dd className="font-semibold text-ink-900">{schedule.hall_hours}</dd>
                            </div>
                            <div className="flex justify-between gap-3">
                                <dt className="text-zinc-500">Интервалов тренеров</dt>
                                <dd className="font-semibold text-ink-900">{schedule.trainer_availability}</dd>
                            </div>
                            <div className="flex justify-between gap-3">
                                <dt className="text-zinc-500">Горизонт</dt>
                                <dd className="font-semibold text-ink-900">{schedule.horizon_days} дней</dd>
                            </div>
                        </dl>
                        <div className="mt-4 space-y-2">
                            <Link href="/admin/hours" className={buttonClass('ghost', 'w-full')}>
                                Часы работы зала
                            </Link>
                            <Link href="/admin/availability" className={buttonClass('ghost', 'w-full')}>
                                График тренеров
                            </Link>
                        </div>
                    </section>

                    <section className={`${cardClass} p-6`}>
                        <h2 className="text-lg font-black tracking-tight text-ink-900">Быстрые действия</h2>
                        <div className="mt-4 grid gap-2">
                            <Link href="/admin/training-types/create" className={buttonClass('primary', 'w-full')}>
                                Новый вид тренировки
                            </Link>
                            <Link href="/admin/products/create" className={buttonClass('ghost', 'w-full')}>
                                Добавить товар
                            </Link>
                            <Link href="/admin/categories/create" className={buttonClass('ghost', 'w-full')}>
                                Новая категория тренеров
                            </Link>
                        </div>
                    </section>
                </aside>
            </div>
        </AppLayout>
    );
}
