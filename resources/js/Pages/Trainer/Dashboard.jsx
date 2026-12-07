import { Head, Link } from '@inertiajs/react';
import AppLayout from '../../Components/AppLayout';
import { Badge, EmptyState, PageHeader, StatCard } from '../../Components/ui';
import { formatDateLong, formatPrice } from '../../lib/format';
import { buttonClass } from '../../lib/ui';

export default function TrainerDashboard({ trainer, bookings, availabilities, stats }) {
    return (
        <AppLayout>
            <Head title="Кабинет тренера" />

            <PageHeader
                eyebrow="Кабинет тренера"
                title={`Здравствуйте, ${trainer.name.split(' ')[0]}`}
                subtitle="Ваши клиенты, расписание и загрузка. График работы задаёт администратор — при изменениях слоты пересоздаются автоматически."
                actions={<Badge tone="brand">{trainer.category}</Badge>}
            />

            <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Предстоящие" value={stats.upcoming} hint="персональных тренировок" accent />
                <StatCard label="На этой неделе" value={stats.week_sessions} />
                <StatCard label="Клиентов" value={stats.clients} />
                <StatCard label="Сумма броней" value={formatPrice(stats.revenue)} hint="без отменённых" />
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
                <section>
                    <h2 className="mb-3 text-xl font-black tracking-tight text-ink-900">Ближайшие занятия</h2>

                    {bookings.length === 0 ? (
                        <EmptyState
                            title="Записей пока нет"
                            text="Как только клиенты забронируют время, их контакты появятся здесь."
                            action={
                                <Link href="/schedule" className={buttonClass('ghost')}>
                                    Смотреть расписание
                                </Link>
                            }
                        />
                    ) : (
                        <div className="space-y-3">
                            {bookings.map((booking) => (
                                <article key={booking.id} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                                                {booking.number} · {formatDateLong(booking.date)}
                                            </p>
                                            <p className="mt-1 text-lg font-black text-ink-900">
                                                {booking.starts_at}–{booking.ends_at}
                                            </p>
                                            <p className="text-sm text-zinc-500">{booking.title}</p>
                                        </div>
                                        <Badge tone="green">подтверждена</Badge>
                                    </div>

                                    <div className="mt-4 grid gap-2 rounded-xl bg-zinc-50 p-4 text-sm sm:grid-cols-2">
                                        <p>
                                            <span className="text-xs uppercase tracking-wide text-zinc-400">Клиент</span>
                                            <br />
                                            <span className="font-semibold text-ink-900">{booking.visitor}</span>
                                        </p>
                                        <p>
                                            <span className="text-xs uppercase tracking-wide text-zinc-400">Телефон</span>
                                            <br />
                                            <span className="font-semibold text-ink-900">{booking.visitor_phone ?? '—'}</span>
                                        </p>
                                    </div>

                                    {booking.notes && (
                                        <p className="mt-3 text-sm text-zinc-500">
                                            <span className="font-semibold text-zinc-700">Комментарий: </span>
                                            {booking.notes}
                                        </p>
                                    )}

                                    {booking.products.length > 0 && (
                                        <p className="mt-2 text-xs text-zinc-400">
                                            Доп. услуги: {booking.products.map((product) => `${product.name} × ${product.quantity}`).join(', ')}
                                        </p>
                                    )}
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <aside className="space-y-6">
                    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-black tracking-tight text-ink-900">Ваша категория</h2>
                        <p className="mt-1 text-sm text-zinc-500">{trainer.category}</p>
                        <p className="mt-4 text-2xl font-black text-ink-900">
                            {formatPrice(trainer.price_per_hour)}
                            <span className="ml-1 text-xs font-normal text-zinc-400">/ час</span>
                        </p>
                        <p className="mt-3 text-sm text-zinc-500">Опыт работы: {trainer.experience_years} лет</p>
                        {trainer.phone && <p className="mt-1 text-sm text-zinc-500">Телефон: {trainer.phone}</p>}
                    </section>

                    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-black tracking-tight text-ink-900">График работы</h2>
                        <p className="mt-1 text-sm text-zinc-500">Устанавливается администратором.</p>

                        {availabilities.length === 0 ? (
                            <p className="mt-4 rounded-xl border border-dashed border-zinc-200 px-3 py-4 text-sm text-zinc-400">
                                График пока не задан.
                            </p>
                        ) : (
                            <ul className="mt-4 divide-y divide-zinc-100 text-sm">
                                {availabilities.map((item, index) => (
                                    <li key={index} className="flex items-center justify-between py-2">
                                        <span className="text-zinc-600">{item.weekday}</span>
                                        <span className="font-semibold text-ink-900">
                                            {item.starts_at}–{item.ends_at}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </aside>
            </div>
        </AppLayout>
    );
}
