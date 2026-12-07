import { Link, useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import AppLayout from '../../Components/AppLayout';
import { Alert, Badge, PageHeader } from '../../Components/ui';
import { formatDateLong, formatPrice, seatsLabel } from '../../lib/format';
import { buttonClass, cardClass } from '../../lib/ui';

export default function BookingsCreate({ slot, products }) {
    const [quantities, setQuantities] = useState({});
    const form = useForm({
        type: slot.kind,
        slot_id: slot.id,
        notes: '',
    });

    const groupedProducts = useMemo(() => {
        return products.reduce((groups, product) => {
            groups[product.category] = groups[product.category] ?? [];
            groups[product.category].push(product);
            return groups;
        }, {});
    }, [products]);

    const selectedProducts = Object.entries(quantities)
        .filter(([, quantity]) => quantity > 0)
        .map(([id, quantity]) => ({ id: Number(id), quantity }));

    const productsTotal = selectedProducts.reduce((sum, item) => {
        const product = products.find((entry) => entry.id === item.id);
        return sum + (product ? product.price * item.quantity : 0);
    }, 0);

    const total = slot.price + productsTotal;
    const isTrainer = slot.kind === 'trainer';
    const blocked = slot.already_booked || slot.left <= 0;

    function changeQuantity(product, delta) {
        setQuantities((current) => {
            const next = Math.max(0, Math.min(product.stock, (current[product.id] ?? 0) + delta));
            return { ...current, [product.id]: next };
        });
    }

    function submit(event) {
        event.preventDefault();

        form.transform((data) => ({ ...data, products: selectedProducts }));
        form.post('/bookings', { preserveScroll: false });
    }

    return (
        <AppLayout>
            <PageHeader
                eyebrow="Бронирование"
                title="Подтвердите запись"
                subtitle="Проверьте время и добавьте дополнительные услуги. Оплата — на ресепшене перед занятием."
                actions={
                    <Link href="/schedule" className={buttonClass('ghost')}>
                        ← В расписание
                    </Link>
                }
            />

            {slot.already_booked && (
                <Alert tone="brand" className="mb-5">
                    Вы уже записаны на это занятие. Посмотреть бронь можно в разделе{' '}
                    <Link href="/bookings" className="font-bold underline">«Мои брони»</Link>.
                </Alert>
            )}

            {!slot.already_booked && slot.left <= 0 && (
                <Alert tone="red" className="mb-5">
                    Свободных мест не осталось. Выберите другое время в расписании.
                </Alert>
            )}

            <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
                <div className="space-y-6">
                    <section className={`${cardClass} p-6`}>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <Badge tone={isTrainer ? 'brand' : 'zinc'}>
                                    {isTrainer ? 'Персональная тренировка' : 'Групповое занятие'}
                                </Badge>
                                <h2 className="mt-3 text-2xl font-black tracking-tight text-ink-900">{slot.type.name}</h2>
                                <p className="mt-1 text-sm text-zinc-500">{slot.type.description}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-2xl font-black text-ink-900">{formatPrice(slot.price)}</p>
                                <p className="text-xs text-zinc-400">за 60 минут</p>
                            </div>
                        </div>

                        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
                            <div className="rounded-xl bg-zinc-50 px-4 py-3">
                                <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Дата</dt>
                                <dd className="mt-1 font-semibold text-ink-900">{formatDateLong(slot.date)}</dd>
                            </div>
                            <div className="rounded-xl bg-zinc-50 px-4 py-3">
                                <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Время</dt>
                                <dd className="mt-1 font-semibold text-ink-900">
                                    {slot.starts_at}–{slot.ends_at}
                                </dd>
                            </div>
                            {isTrainer ? (
                                <div className="rounded-xl bg-zinc-50 px-4 py-3">
                                    <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Тренер</dt>
                                    <dd className="mt-1 font-semibold text-ink-900">
                                        {slot.trainer.name}
                                        <span className="block text-xs font-normal text-zinc-500">
                                            {slot.trainer.category}
                                        </span>
                                    </dd>
                                </div>
                            ) : (
                                <div className="rounded-xl bg-zinc-50 px-4 py-3">
                                    <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Свободно</dt>
                                    <dd className="mt-1 font-semibold text-ink-900">
                                        {seatsLabel(slot.left)} из {slot.capacity}
                                    </dd>
                                </div>
                            )}
                        </dl>
                    </section>

                    <section className={`${cardClass} p-6`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="text-lg font-black tracking-tight text-ink-900">Дополнительные услуги</h2>
                                <p className="text-sm text-zinc-500">Спортпит, экипировка и аксессуары к вашей тренировке.</p>
                            </div>
                            <Badge tone="zinc">оплата на месте</Badge>
                        </div>

                        {products.length === 0 ? (
                            <p className="mt-5 rounded-xl border border-dashed border-zinc-200 px-4 py-6 text-center text-sm text-zinc-400">
                                Дополнительные услуги временно недоступны.
                            </p>
                        ) : (
                            <div className="mt-5 space-y-6">
                                {Object.entries(groupedProducts).map(([category, items]) => (
                                    <div key={category}>
                                        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-zinc-400">
                                            {category}
                                        </p>
                                        <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200">
                                            {items.map((product) => (
                                                <div key={product.id} className="flex items-center gap-4 px-4 py-3">
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-sm font-semibold text-ink-900">{product.name}</p>
                                                        <p className="truncate text-xs text-zinc-500">{product.description}</p>
                                                        <p className="mt-1 text-xs text-zinc-400">
                                                            {formatPrice(product.price)} · осталось {product.stock} шт.
                                                        </p>
                                                    </div>

                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => changeQuantity(product, -1)}
                                                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-lg leading-none text-zinc-600 transition hover:border-zinc-400 disabled:opacity-40"
                                                            disabled={(quantities[product.id] ?? 0) === 0}
                                                            aria-label={`Убрать ${product.name}`}
                                                        >
                                                            −
                                                        </button>
                                                        <span className="w-7 text-center text-sm font-bold text-ink-900">
                                                            {quantities[product.id] ?? 0}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => changeQuantity(product, 1)}
                                                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-lg leading-none text-zinc-600 transition hover:border-zinc-400 disabled:opacity-40"
                                                            disabled={(quantities[product.id] ?? 0) >= product.stock}
                                                            aria-label={`Добавить ${product.name}`}
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {form.errors.products && (
                            <p className="mt-3 text-sm font-medium text-red-600">{form.errors.products}</p>
                        )}
                    </section>

                    <section className={`${cardClass} p-6`}>
                        <h2 className="text-lg font-black tracking-tight text-ink-900">Комментарий</h2>
                        <p className="mb-3 text-sm text-zinc-500">Необязательно: цели тренировки, ограничения по здоровью.</p>
                        <textarea
                            value={form.data.notes}
                            onChange={(event) => form.setData('notes', event.target.value)}
                            rows={3}
                            maxLength={500}
                            className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm shadow-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
                            placeholder="Например: первое занятие, нужна консультация по технике"
                        />
                        {form.errors.notes && <p className="mt-1 text-xs text-red-600">{form.errors.notes}</p>}
                    </section>
                </div>

                <aside className="lg:sticky lg:top-6 lg:self-start">
                    <div className={`${cardClass} p-6`}>
                        <h2 className="text-lg font-black tracking-tight text-ink-900">Ваша бронь</h2>

                        <dl className="mt-4 space-y-2 text-sm">
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-zinc-500">Тренировка</dt>
                                <dd className="font-semibold text-ink-900">{formatPrice(slot.price)}</dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-zinc-500">Доп. услуги</dt>
                                <dd className="font-semibold text-ink-900">{formatPrice(productsTotal)}</dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-zinc-500">Время</dt>
                                <dd className="font-semibold text-ink-900">
                                    {slot.starts_at}–{slot.ends_at}
                                </dd>
                            </div>
                        </dl>

                        <div className="mt-4 flex items-end justify-between border-t border-zinc-200 pt-4">
                            <span className="text-sm text-zinc-500">Итого</span>
                            <span className="text-2xl font-black text-ink-900">{formatPrice(total)}</span>
                        </div>

                        {form.errors.slot && (
                            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{form.errors.slot}</p>
                        )}

                        <button
                            type="submit"
                            disabled={form.processing || blocked}
                            className={buttonClass('brand', 'mt-5 w-full py-3')}
                        >
                            {form.processing ? 'Оформляем…' : 'Подтвердить бронь'}
                        </button>

                        <p className="mt-3 text-center text-xs text-zinc-400">
                            Оплата на ресепшене. Отмена — бесплатно до начала занятия.
                        </p>
                    </div>
                </aside>
            </form>
        </AppLayout>
    );
}
