import { Link } from '@inertiajs/react';
import AppLayout from '../../Components/AppLayout';
import { Alert, Badge, EmptyState, PageHeader } from '../../Components/ui';
import { formatDateLong, formatPrice, seatsLabel } from '../../lib/format';
import { buttonClass } from '../../lib/ui';

const typeIcons = {
    'gym-free': '🏋️',
    pilates: '🧘',
    swimming: '🏊',
    dance: '💃',
};

function HallSlotChip({ slot, booked }) {
    const full = slot.left <= 0;

    if (booked) {
        return (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-center">
                <p className="text-sm font-black text-emerald-800">{slot.starts_at}</p>
                <p className="text-[11px] font-semibold text-emerald-700">вы записаны</p>
            </div>
        );
    }

    if (full) {
        return (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-center opacity-70">
                <p className="text-sm font-black text-zinc-400">{slot.starts_at}</p>
                <p className="text-[11px] text-zinc-400">мест нет</p>
            </div>
        );
    }

    return (
        <Link
            href={`/bookings/create?type=hall&slot=${slot.id}`}
            className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-center transition hover:border-brand-500 hover:bg-brand-50"
        >
            <p className="text-sm font-black text-ink-900">{slot.starts_at}</p>
            <p className={`text-[11px] ${slot.left <= 3 ? 'font-semibold text-amber-600' : 'text-zinc-500'}`}>
                {seatsLabel(slot.left)}
            </p>
        </Link>
    );
}

function TrainerSlotChip({ slot }) {
    return (
        <Link
            href={`/bookings/create?type=trainer&slot=${slot.id}`}
            className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-center transition hover:border-brand-500 hover:bg-brand-50"
        >
            <p className="text-sm font-black text-ink-900">{slot.starts_at}</p>
            <p className="text-[11px] text-zinc-500">свободно</p>
        </Link>
    );
}

export default function ScheduleIndex({
    date,
    dates,
    types,
    hallSlots,
    trainers,
    bookedHallSlotIds,
    isAuthenticated,
}) {
    const hallSlotGroups = hallSlots ?? {};
    const totalHallSlots = Object.values(hallSlotGroups).reduce((sum, group) => sum + group.length, 0);
    const totalTrainerSlots = trainers.reduce((sum, trainer) => sum + trainer.slots.length, 0);

    return (
        <AppLayout>
            <PageHeader
                eyebrow="Расписание"
                title="Выберите время"
                subtitle="Один слот — 60 минут. Зал вмещает до 30 человек, на групповых занятиях количество мест ограничено форматом. Тренировка с тренером — только один клиент."
                actions={
                    <Link href="/trainers" className={buttonClass('ghost')}>
                        Все тренеры
                    </Link>
                }
            />

            {!isAuthenticated && (
                <Alert tone="brand" className="mb-6">
                    Чтобы записаться, <Link href="/login" className="font-bold underline">войдите</Link> или{' '}
                    <Link href="/register" className="font-bold underline">создайте профиль</Link>. Это займёт меньше минуты.
                </Alert>
            )}

            <div className="mb-8 -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
                {dates.map((day) => {
                    const selected = day.value === date;

                    return (
                        <Link
                            key={day.value}
                            href={`/schedule?date=${day.value}`}
                            preserveScroll
                            className={`flex min-w-[4.75rem] flex-col items-center rounded-2xl border px-3 py-2.5 transition ${
                                selected
                                    ? 'border-ink-900 bg-ink-900 text-white'
                                    : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400'
                            }`}
                        >
                            <span className={`text-[11px] uppercase tracking-wide ${selected ? 'text-brand-300' : 'text-zinc-400'}`}>
                                {day.weekday}
                            </span>
                            <span className="text-xl font-black leading-tight">{day.day}</span>
                            <span className={`text-[11px] ${selected ? 'text-zinc-300' : 'text-zinc-400'}`}>{day.month}</span>
                        </Link>
                    );
                })}
            </div>

            <div className="mb-8 flex flex-wrap items-center gap-2 text-sm text-zinc-500">
                <span className="font-semibold text-ink-900">{formatDateLong(date)}</span>
                <span>·</span>
                <span>{totalHallSlots} свободных слотов в зале</span>
                <span>·</span>
                <span>{totalTrainerSlots} окон у тренеров</span>
            </div>

            <section>
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-xl font-black tracking-tight text-ink-900">Свободная тренировка и группы</h2>
                    <Badge tone="zinc">оплата на ресепшене</Badge>
                </div>

                {types.length === 0 ? (
                    <EmptyState title="Виды тренировок не настроены" text="Администратор ещё не добавил виды тренировок." />
                ) : (
                    <div className="grid gap-4 lg:grid-cols-2">
                        {types.map((type) => {
                            const slots = hallSlotGroups[type.id] ?? hallSlotGroups[String(type.id)] ?? [];

                            return (
                                <article key={type.id} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex items-start gap-3">
                                            <span className="text-2xl" aria-hidden="true">
                                                {typeIcons[type.slug] ?? '🏅'}
                                            </span>
                                            <div>
                                                <h3 className="font-bold text-ink-900">{type.name}</h3>
                                                <p className="text-xs text-zinc-500">
                                                    до {type.capacity} человек · 60 минут
                                                </p>
                                            </div>
                                        </div>
                                        <p className="whitespace-nowrap text-lg font-black text-ink-900">{formatPrice(type.price)}</p>
                                    </div>

                                    {slots.length === 0 ? (
                                        <p className="mt-5 rounded-xl border border-dashed border-zinc-200 px-3 py-4 text-center text-sm text-zinc-400">
                                            Нет свободных окон на этот день
                                        </p>
                                    ) : (
                                        <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                                            {slots.map((slot) => (
                                                <HallSlotChip
                                                    key={slot.id}
                                                    slot={slot}
                                                    booked={bookedHallSlotIds.includes(slot.id)}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            <section className="mt-10">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-xl font-black tracking-tight text-ink-900">Тренировка с тренером</h2>
                    <Link href="/trainers" className="text-sm font-semibold text-brand-700 hover:underline">
                        О тренерах →
                    </Link>
                </div>

                {trainers.length === 0 ? (
                    <EmptyState
                        title="На этот день тренеры не работают"
                        text="Выберите другую дату — расписание тренеров обновляется автоматически по их графику."
                    />
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {trainers.map((trainer) => (
                            <article key={trainer.id} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink-900 text-base font-black text-brand-300">
                                        {trainer.name.slice(0, 1)}
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="truncate font-bold text-ink-900">{trainer.name}</h3>
                                        <p className="truncate text-xs text-zinc-500">{trainer.category}</p>
                                    </div>
                                    <p className="ml-auto whitespace-nowrap text-sm font-bold text-ink-900">
                                        {formatPrice(trainer.price)}
                                    </p>
                                </div>

                                <div className="mt-4 grid grid-cols-3 gap-2">
                                    {trainer.slots.map((slot) => (
                                        <TrainerSlotChip key={slot.id} slot={slot} />
                                    ))}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </AppLayout>
    );
}
