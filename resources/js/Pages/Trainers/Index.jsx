import { Link } from '@inertiajs/react';
import AppLayout from '../../Components/AppLayout';
import { Badge, EmptyState, PageHeader } from '../../Components/ui';
import { formatPrice, plural } from '../../lib/format';
import { buttonClass } from '../../lib/ui';

export default function TrainersIndex({ trainers }) {
    return (
        <AppLayout>
            <PageHeader
                eyebrow="Команда"
                title="Тренеры клуба"
                subtitle="Стоимость персональной тренировки зависит от категории тренера. Один слот — 60 минут, в зале занимается только один клиент."
                actions={
                    <Link href="/schedule" className={buttonClass('brand')}>
                        Смотреть расписание
                    </Link>
                }
            />

            {trainers.length === 0 ? (
                <EmptyState title="Тренеров пока нет" text="Администратор ещё не добавил тренеров." />
            ) : (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {trainers.map((trainer) => (
                        <article
                            key={trainer.id}
                            className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm"
                        >
                            <div className="flex items-center gap-4 bg-ink-900 px-5 py-5 text-white">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-300 text-xl font-black text-ink-900">
                                    {trainer.name.slice(0, 1)}
                                </div>
                                <div className="min-w-0">
                                    <h2 className="truncate text-lg font-black">{trainer.name}</h2>
                                    <p className="truncate text-xs text-zinc-400">{trainer.category}</p>
                                </div>
                            </div>

                            <div className="flex flex-1 flex-col p-5">
                                <div className="flex items-center justify-between gap-3">
                                    <Badge tone="brand">опыт {trainer.experience_years} лет</Badge>
                                    <p className="text-lg font-black text-ink-900">
                                        {formatPrice(trainer.price_per_hour)}
                                        <span className="ml-1 text-xs font-normal text-zinc-400">/ час</span>
                                    </p>
                                </div>

                                <p className="mt-3 line-clamp-4 flex-1 text-sm text-zinc-500">{trainer.bio}</p>

                                <p className="mt-4 text-xs text-zinc-400">
                                    {trainer.available_slots_count > 0
                                        ? `${trainer.available_slots_count} ${plural(
                                              trainer.available_slots_count,
                                              'свободное окно',
                                              'свободных окна',
                                              'свободных окон'
                                          )} в расписании`
                                        : 'Ближайшие окна появятся позже'}
                                </p>

                                <div className="mt-4 flex gap-2 border-t border-zinc-100 pt-4">
                                    <Link href={`/trainers/${trainer.id}`} className={buttonClass('ghost', 'flex-1')}>
                                        Подробнее
                                    </Link>
                                    <Link href={`/trainers/${trainer.id}`} className={buttonClass('primary', 'flex-1')}>
                                        Записаться
                                    </Link>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </AppLayout>
    );
}
