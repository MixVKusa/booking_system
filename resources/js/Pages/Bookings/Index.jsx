import { Link, router } from '@inertiajs/react';
import AppLayout from '../../Components/AppLayout';
import { Badge, EmptyState, PageHeader } from '../../Components/ui';
import { formatDateLong, formatPrice } from '../../lib/format';
import { buttonClass } from '../../lib/ui';

function BookingCard({ booking, onCancel }) {
    const cancelled = booking.status === 'cancelled';

    return (
        <article className={`rounded-2xl border bg-white p-5 shadow-sm ${cancelled ? 'border-zinc-200 opacity-70' : 'border-zinc-200'}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={cancelled ? 'red' : 'green'}>{cancelled ? 'Отменена' : 'Подтверждена'}</Badge>
                        <span className="text-xs font-semibold uppercase tracking-wide text-zinc-400">{booking.number}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-ink-900">{booking.title}</h3>
                    {booking.trainer && <p className="text-sm text-zinc-500">Тренер: {booking.trainer}</p>}
                </div>

                <div className="text-right">
                    <p className="text-xl font-black text-ink-900">{formatPrice(booking.total)}</p>
                    <p className="text-xs text-zinc-400">{booking.type === 'trainer' ? 'персональная' : 'групповая'}</p>
                </div>
            </div>

            <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                <p className="rounded-lg bg-zinc-50 px-3 py-2 text-zinc-600">
                    <span className="font-semibold text-ink-900">{formatDateLong(booking.date)}</span>
                    <br />
                    {booking.starts_at}–{booking.ends_at}
                </p>
                <p className="rounded-lg bg-zinc-50 px-3 py-2 text-zinc-600">
                    Оплата на ресепшене
                    <br />
                    <span className="text-xs text-zinc-400">Создана {booking.created_at}</span>
                </p>
            </div>

            {booking.products.length > 0 && (
                <div className="mt-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-zinc-400">Доп. услуги</p>
                    <ul className="mt-2 space-y-1 text-sm text-zinc-600">
                        {booking.products.map((product) => (
                            <li key={product.name} className="flex justify-between gap-3">
                                <span>
                                    {product.name} × {product.quantity}
                                </span>
                                <span className="whitespace-nowrap font-medium text-ink-900">{formatPrice(product.sum)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {booking.notes && (
                <p className="mt-3 rounded-lg border border-zinc-100 bg-zinc-50 px-3 py-2 text-xs text-zinc-500">
                    Комментарий: {booking.notes}
                </p>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4">
                <p className="text-xs text-zinc-400">
                    Тренировка {formatPrice(booking.price)}
                    {booking.products_total > 0 && ` · доп. услуги ${formatPrice(booking.products_total)}`}
                </p>

                {booking.can_cancel ? (
                    <button type="button" onClick={() => onCancel(booking)} className={buttonClass('danger', 'px-3 py-2')}>
                        Отменить бронь
                    </button>
                ) : (
                    <Link href="/schedule" className={buttonClass('ghost', 'px-3 py-2')}>
                        Записаться снова
                    </Link>
                )}
            </div>
        </article>
    );
}

export default function BookingsIndex({ upcoming, history }) {
    function cancel(booking) {
        if (window.confirm(`Отменить бронь ${booking.number}? Доп. услуги вернутся в наличие.`)) {
            router.post(`/bookings/${booking.id}/cancel`, {}, { preserveScroll: true });
        }
    }

    return (
        <AppLayout>
            <PageHeader
                eyebrow="Личный кабинет"
                title="Мои брони"
                subtitle="Здесь собраны все записи: предстоящие тренировки и история посещений."
                actions={
                    <Link href="/schedule" className={buttonClass('brand')}>
                        Записаться на тренировку
                    </Link>
                }
            />

            <section>
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-xl font-black tracking-tight text-ink-900">Предстоящие</h2>
                    <Badge tone="zinc">{upcoming.length}</Badge>
                </div>

                {upcoming.length === 0 ? (
                    <EmptyState
                        title="Активных броней нет"
                        text="Выберите удобное время в расписании — первое занятие можно записать уже сегодня."
                        action={
                            <Link href="/schedule" className={buttonClass('brand')}>
                                Открыть расписание
                            </Link>
                        }
                    />
                ) : (
                    <div className="grid gap-4 lg:grid-cols-2">
                        {upcoming.map((booking) => (
                            <BookingCard key={booking.id} booking={booking} onCancel={cancel} />
                        ))}
                    </div>
                )}
            </section>

            <section className="mt-10">
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-xl font-black tracking-tight text-ink-900">История</h2>
                    <Badge tone="zinc">{history.length}</Badge>
                </div>

                {history.length === 0 ? (
                    <p className="rounded-2xl border border-dashed border-zinc-300 bg-white px-5 py-8 text-center text-sm text-zinc-400">
                        История посещений пока пуста.
                    </p>
                ) : (
                    <div className="grid gap-4 lg:grid-cols-2">
                        {history.map((booking) => (
                            <BookingCard key={booking.id} booking={booking} onCancel={cancel} />
                        ))}
                    </div>
                )}
            </section>
        </AppLayout>
    );
}
