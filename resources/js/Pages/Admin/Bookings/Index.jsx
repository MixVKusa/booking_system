import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '../../../Components/AppLayout';
import Pagination from '../../../Components/Pagination';
import { Badge, EmptyState, PageHeader } from '../../../Components/ui';
import { formatDateLong, formatPrice } from '../../../lib/format';
import { buttonClass, cardClass } from '../../../lib/ui';

export default function AdminBookingsIndex({ bookings, filters }) {
    const [form, setForm] = useState({
        date: filters.date ?? '',
        status: filters.status ?? '',
        q: filters.q ?? '',
    });

    function apply(event) {
        event.preventDefault();
        router.get('/admin/bookings', form, { preserveState: true, preserveScroll: true, replace: true });
    }

    function reset() {
        setForm({ date: '', status: '', q: '' });
        router.get('/admin/bookings', {}, { preserveState: true, preserveScroll: true, replace: true });
    }

    function cancel(booking) {
        if (window.confirm(`Отменить бронь ${booking.number}? Товары вернутся в наличие.`)) {
            router.post(`/admin/bookings/${booking.id}/cancel`, {}, { preserveScroll: true });
        }
    }

    return (
        <AppLayout>
            <Head title="Брони" />

            <PageHeader
                eyebrow="Управление"
                title="Все брони"
                subtitle="Фильтруйте по дате, статусу и клиенту. Отмена возвращает доп. услуги в наличие."
            />

            <form onSubmit={apply} className={`${cardClass} mb-5 flex flex-wrap items-end gap-3 p-4`}>
                <div className="w-full sm:w-40">
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-500" htmlFor="filter-date">
                        Дата
                    </label>
                    <input
                        id="filter-date"
                        type="date"
                        value={form.date}
                        onChange={(event) => setForm({ ...form, date: event.target.value })}
                        className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
                    />
                </div>

                <div className="w-full sm:w-44">
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-500" htmlFor="filter-status">
                        Статус
                    </label>
                    <select
                        id="filter-status"
                        value={form.status}
                        onChange={(event) => setForm({ ...form, status: event.target.value })}
                        className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
                    >
                        <option value="">Все</option>
                        <option value="confirmed">Подтверждённые</option>
                        <option value="cancelled">Отменённые</option>
                    </select>
                </div>

                <div className="min-w-[12rem] flex-1">
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-500" htmlFor="filter-q">
                        Клиент
                    </label>
                    <input
                        id="filter-q"
                        value={form.q}
                        onChange={(event) => setForm({ ...form, q: event.target.value })}
                        placeholder="Имя, email или телефон"
                        className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
                    />
                </div>

                <button type="submit" className={buttonClass('primary')}>
                    Найти
                </button>
                <button type="button" onClick={reset} className={buttonClass('ghost')}>
                    Сбросить
                </button>
            </form>

            {bookings.data.length === 0 ? (
                <EmptyState title="Броней не найдено" text="Попробуйте изменить фильтры или очистить поиск." />
            ) : (
                <div className={`${cardClass} overflow-hidden`}>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px] text-left text-sm">
                            <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-400">
                                <tr>
                                    <th className="px-4 py-3 font-semibold">Бронь</th>
                                    <th className="px-4 py-3 font-semibold">Клиент</th>
                                    <th className="px-4 py-3 font-semibold">Занятие</th>
                                    <th className="px-4 py-3 font-semibold">Дата и время</th>
                                    <th className="px-4 py-3 font-semibold">Сумма</th>
                                    <th className="px-4 py-3 font-semibold">Статус</th>
                                    <th className="px-4 py-3 text-right font-semibold">Действие</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100">
                                {bookings.data.map((booking) => (
                                    <tr key={booking.id} className="align-top">
                                        <td className="px-4 py-3">
                                            <p className="font-semibold text-ink-900">{booking.number}</p>
                                            <p className="text-xs text-zinc-400">{booking.created_at}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-ink-900">{booking.visitor}</p>
                                            <p className="text-xs text-zinc-400">{booking.visitor_phone ?? booking.visitor_email}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-ink-900">{booking.title}</p>
                                            {booking.trainer && <p className="text-xs text-zinc-400">{booking.trainer}</p>}
                                            {booking.products.length > 0 && (
                                                <p className="max-w-xs text-xs text-zinc-400">
                                                    {booking.products.map((product) => `${product.name} × ${product.quantity}`).join(', ')}
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-zinc-600">
                                            <p>{formatDateLong(booking.date)}</p>
                                            <p className="text-xs text-zinc-400">
                                                {booking.starts_at}–{booking.ends_at}
                                            </p>
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 font-semibold text-ink-900">
                                            {formatPrice(booking.total)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge tone={booking.status === 'cancelled' ? 'red' : 'green'}>
                                                {booking.status === 'cancelled' ? 'отменена' : 'подтверждена'}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end">
                                                {booking.status === 'confirmed' && booking.can_cancel ? (
                                                    <button type="button" onClick={() => cancel(booking)} className={buttonClass('danger', 'px-3 py-2')}>
                                                        Отменить
                                                    </button>
                                                ) : (
                                                    <span className="text-xs text-zinc-400">—</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <Pagination paginator={bookings} />
        </AppLayout>
    );
}
