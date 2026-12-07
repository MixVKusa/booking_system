import { Link } from '@inertiajs/react';
import AppLayout from '../Components/AppLayout';
import { formatPrice, plural } from '../lib/format';
import { buttonClass } from '../lib/ui';

const typeIcons = {
    'gym-free': '🏋️',
    pilates: '🧘',
    swimming: '🏊',
    dance: '💃',
};

function HeroStat({ value, label }) {
    return (
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <p className="text-2xl font-black text-brand-300">{value}</p>
            <p className="mt-0.5 text-xs text-zinc-400">{label}</p>
        </div>
    );
}

export default function Home({ trainingTypes, personalType, categories, trainers, stats }) {
    return (
        <AppLayout>
            <section className="relative overflow-hidden rounded-3xl bg-ink-900 px-6 py-12 text-white md:px-12 md:py-16">
                <div
                    className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-400/20 blur-3xl"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-brand-500/10 blur-3xl"
                    aria-hidden="true"
                />

                <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
                    <div>
                        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-brand-200">
                            Спортивный клуб · Саратов
                        </p>
                        <h1 className="text-4xl font-black leading-tight tracking-tight md:text-6xl">
                            Твой зал.
                            <br />
                            <span className="text-brand-300">Твоё время.</span>
                        </h1>
                        <p className="mt-5 max-w-xl text-base text-zinc-300">
                            Бронируйте свободную тренировку в зале, групповые занятия или персональную
                            тренировку с тренером. Зал вмещает {stats.hall_capacity} человек, расписание
                            открыто на {stats.horizon_days} дней вперёд.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <Link href="/schedule" className={buttonClass('brand', 'px-6 py-3')}>
                                Выбрать время
                            </Link>
                            <Link href="/trainers" className={buttonClass('dark', 'px-6 py-3')}>
                                Наши тренеры
                            </Link>
                        </div>

                        <div className="mt-10 grid max-w-lg grid-cols-3 gap-3">
                            <HeroStat value={stats.hall_capacity} label="мест в зале" />
                            <HeroStat value={trainingTypes.length} label="видов тренировок" />
                            <HeroStat value={stats.trainers} label={plural(stats.trainers, 'тренер', 'тренера', 'тренеров')} />
                        </div>
                    </div>

                    <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-300">Как это работает</p>
                        <ol className="mt-5 space-y-4 text-sm text-zinc-300">
                            <li className="flex gap-3">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-300 text-xs font-black text-ink-900">
                                    1
                                </span>
                                Выберите день и удобное время в расписании.
                            </li>
                            <li className="flex gap-3">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-300 text-xs font-black text-ink-900">
                                    2
                                </span>
                                Добавьте спортивное питание, экипировку или другие доп. услуги.
                            </li>
                            <li className="flex gap-3">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-300 text-xs font-black text-ink-900">
                                    3
                                </span>
                                Подтвердите бронь — место закреплено за вами.
                            </li>
                        </ol>
                        <div className="mt-6 rounded-2xl bg-white/5 p-4 text-xs text-zinc-400">
                            Отмена брони — бесплатно, пока занятие не началось.
                        </div>
                    </div>
                </div>
            </section>

            <section className="mt-14">
                <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">Виды тренировок</p>
                        <h2 className="mt-1 text-3xl font-black tracking-tight text-ink-900">Найдите свой формат</h2>
                    </div>
                    <Link href="/schedule" className={buttonClass('ghost')}>
                        Всё расписание →
                    </Link>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {trainingTypes.map((type) => (
                        <article key={type.id} className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                            <div className="flex items-start justify-between">
                                <span className="text-3xl" aria-hidden="true">
                                    {typeIcons[type.slug] ?? '🏅'}
                                </span>
                                <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-600">
                                    до {type.capacity} чел.
                                </span>
                            </div>
                            <h3 className="mt-4 text-lg font-bold text-ink-900">{type.name}</h3>
                            <p className="mt-1 flex-1 text-sm text-zinc-500">{type.description}</p>
                            <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-4">
                                <span className="text-xl font-black text-ink-900">{formatPrice(type.price)}</span>
                                <span className="text-xs text-zinc-400">за час</span>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            <section className="mt-14 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
                <div className="rounded-3xl border border-brand-200 bg-brand-50 p-7">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">Персонально</p>
                    <h2 className="mt-2 text-2xl font-black tracking-tight text-ink-900">Тренировка с тренером</h2>
                    <p className="mt-3 text-sm text-zinc-600">
                        {personalType?.description ??
                            'Индивидуальная программа, контроль техники и питание. Один час один на один с тренером.'}
                    </p>
                    <div className="mt-5 flex items-end gap-2">
                        <span className="text-sm text-zinc-500">от</span>
                        <span className="text-3xl font-black text-ink-900">
                            {formatPrice(categories.length ? Math.min(...categories.map((category) => category.price_per_hour)) : 0)}
                        </span>
                        <span className="pb-1 text-sm text-zinc-500">/ час</span>
                    </div>
                    <Link href="/trainers" className={buttonClass('primary', 'mt-6')}>
                        Выбрать тренера
                    </Link>
                </div>

                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">Цены</p>
                    <h2 className="mt-1 text-3xl font-black tracking-tight text-ink-900">Категории тренеров</h2>
                    <div className="mt-5 divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white">
                        {categories.map((category) => (
                            <div key={category.id} className="flex items-center justify-between gap-4 px-5 py-4">
                                <div>
                                    <p className="font-bold text-ink-900">{category.name}</p>
                                    <p className="text-xs text-zinc-500">{category.description}</p>
                                </div>
                                <div className="text-right">
                                    <p className="whitespace-nowrap text-lg font-black text-ink-900">
                                        {formatPrice(category.price_per_hour)}
                                    </p>
                                    <p className="text-xs text-zinc-400">за час</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="mt-14">
                <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">Команда</p>
                        <h2 className="mt-1 text-3xl font-black tracking-tight text-ink-900">Тренеры клуба</h2>
                    </div>
                    <Link href="/trainers" className={buttonClass('ghost')}>
                        Все тренеры →
                    </Link>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {trainers.map((trainer) => (
                        <article key={trainer.id} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink-900 text-lg font-black text-brand-300">
                                    {trainer.name.slice(0, 1)}
                                </div>
                                <div>
                                    <h3 className="font-bold text-ink-900">{trainer.name}</h3>
                                    <p className="text-xs text-zinc-500">{trainer.category}</p>
                                </div>
                            </div>
                            <p className="mt-3 line-clamp-3 text-sm text-zinc-500">{trainer.bio}</p>
                            <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-4 text-sm">
                                <span className="text-zinc-500">Опыт {trainer.experience_years} лет</span>
                                <span className="font-bold text-ink-900">{formatPrice(trainer.price_per_hour)} / час</span>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            <section className="mt-14 flex flex-col items-center justify-between gap-5 rounded-3xl bg-ink-900 px-8 py-10 text-white md:flex-row">
                <div>
                    <h2 className="text-2xl font-black tracking-tight">Готовы тренироваться?</h2>
                    <p className="mt-1 text-sm text-zinc-400">
                        Создайте профиль, выберите время и добавьте доп. услуги к брони.
                    </p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <Link href="/register" className={buttonClass('brand')}>
                        Создать профиль
                    </Link>
                    <Link href="/schedule" className={buttonClass('dark')}>
                        Смотреть расписание
                    </Link>
                </div>
            </section>
        </AppLayout>
    );
}
