import { Link } from '@inertiajs/react';
import AppLayout from '../../Components/AppLayout';
import { Alert, Badge, EmptyState } from '../../Components/ui';
import { formatDateLong, formatPrice } from '../../lib/format';
import { buttonClass } from '../../lib/ui';

export default function TrainersShow({ trainer, schedule, availabilities }) {
    return (
        <AppLayout>
            <Link href="/trainers" className="mb-5 inline-flex items-center gap-1 text-sm font-medium text-zinc-500 hover:text-zinc-900">
                ← Все тренеры
            </Link>

            <section className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
                <div className="flex flex-col gap-6 bg-ink-900 px-6 py-8 text-white md:flex-row md:items-center md:justify-between md:px-8">
                    <div className="flex items-center gap-5">
                        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-300 text-3xl font-black text-ink-900">
                            {trainer.name.slice(0, 1)}
                        </div>
                        <div>
                            <h1 className="text-3xl font-black tracking-tight">{trainer.name}</h1>
                            <p className="mt-1 text-sm text-zinc-400">{trainer.category}</p>
                            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-zinc-300">
                                Опыт {trainer.experience_years} лет
                            </div>
                        </div>
                    </div>

                    <div className="md:text-right">
                        <p className="text-sm text-zinc-400">Персональная тренировка</p>
                        <p className="text-3xl font-black text-brand-300">{formatPrice(trainer.price_per_hour)}</p>
                        <p className="text-xs text-zinc-400">60 минут · один на один</p>
                    </div>
                </div>

                <div className="grid gap-8 p-6 md:grid-cols-[1.4fr_1fr] md:p-8">
                    <div>
                        <h2 className="text-sm font-bold uppercase tracking-wide text-zinc-500">О тренере</h2>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                            {trainer.bio ?? 'Тренер клуба FORMA.'}
                        </p>

                        <h2 className="mt-6 text-sm font-bold uppercase tracking-wide text-zinc-500">График работы</h2>
                        {availabilities.length === 0 ? (
                            <p className="mt-2 text-sm text-zinc-400">График пока не задан администратором.</p>
                        ) : (
                            <div className="mt-3 flex flex-wrap gap-2">
                                {availabilities.map((item, index) => (
                                    <Badge key={index} tone="zinc">
                                        {item.weekday}: {item.starts_at}–{item.ends_at}
                                    </Badge>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="rounded-2xl bg-zinc-50 p-5">
                        <p className="text-sm font-bold text-ink-900">Как записаться</p>
                        <ol className="mt-3 space-y-2 text-sm text-zinc-600">
                            <li>1. Выберите свободное время ниже.</li>
                            <li>2. Добавьте доп. услуги, если нужно.</li>
                            <li>3. Подтвердите бронь — тренер ждёт вас.</li>
                        </ol>
                        {trainer.phone && <p className="mt-4 text-xs text-zinc-400">Телефон: {trainer.phone}</p>}
                    </div>
                </div>
            </section>

            <section className="mt-8">
                <h2 className="text-xl font-black tracking-tight text-ink-900">Свободное время</h2>
                <p className="mt-1 text-sm text-zinc-500">Ближайшие окна на 30 дней. Слот исчезает из списка после записи.</p>

                {schedule.length === 0 ? (
                    <EmptyState
                        title="Свободных окон пока нет"
                        text="Все слоты заняты или график тренера ещё не задан. Загляните позже."
                        action={
                            <Link href="/schedule" className={buttonClass('brand')}>
                                Всё расписание
                            </Link>
                        }
                    />
                ) : (
                    <div className="mt-5 space-y-4">
                        {schedule.map((day) => (
                            <div key={day.date} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <h3 className="font-bold text-ink-900">{formatDateLong(day.date)}</h3>
                                    <span className="text-xs text-zinc-400">{day.slots.length} слотов</span>
                                </div>
                                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-8">
                                    {day.slots.map((slot) => (
                                        <Link
                                            key={slot.id}
                                            href={`/bookings/create?type=trainer&slot=${slot.id}`}
                                            className="rounded-xl border border-zinc-200 px-3 py-2 text-center transition hover:border-brand-500 hover:bg-brand-50"
                                        >
                                            <p className="text-sm font-black text-ink-900">{slot.starts_at}</p>
                                            <p className="text-[11px] text-zinc-500">{formatPrice(slot.trainer.price)}</p>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <div className="mt-8">
                <Alert tone="zinc">
                    Оплата производится на ресепшене перед занятием. Отменить бронь можно бесплатно до начала тренировки.
                </Alert>
            </div>
        </AppLayout>
    );
}
