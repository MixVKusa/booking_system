import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '../../../Components/AppLayout';
import { Badge, EmptyState, PageHeader } from '../../../Components/ui';
import { buttonClass, cardClass } from '../../../lib/ui';

export default function TrainersIndex({ trainers }) {
    function destroy(trainer) {
        if (window.confirm(`Удалить тренера «${trainer.name}» и его аккаунт?`)) {
            router.delete(`/admin/trainers/${trainer.id}`, { preserveScroll: true });
        }
    }

    return (
        <AppLayout>
            <Head title="Тренеры" />

            <PageHeader
                eyebrow="Управление"
                title="Тренеры"
                subtitle="Профиль тренера создаётся вместе с аккаунтом для входа. Категория определяет цену часа."
                actions={
                    <Link href="/admin/trainers/create" className={buttonClass('brand')}>
                        Добавить тренера
                    </Link>
                }
            />

            {trainers.length === 0 ? (
                <EmptyState title="Тренеров нет" text="Добавьте первого тренера и создайте ему аккаунт." />
            ) : (
                <div className={`${cardClass} overflow-hidden`}>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[820px] text-left text-sm">
                            <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-400">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">Тренер</th>
                                    <th className="px-5 py-3 font-semibold">Категория</th>
                                    <th className="px-5 py-3 font-semibold">Опыт</th>
                                    <th className="px-5 py-3 font-semibold">Брони</th>
                                    <th className="px-5 py-3 font-semibold">Статус</th>
                                    <th className="px-5 py-3 text-right font-semibold">Действия</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100">
                                {trainers.map((trainer) => (
                                    <tr key={trainer.id}>
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-ink-900">{trainer.name}</p>
                                            <p className="text-xs text-zinc-400">{trainer.email ?? 'без аккаунта'}</p>
                                            <p className="text-xs text-zinc-400">{trainer.phone ?? ''}</p>
                                        </td>
                                        <td className="px-5 py-4 text-zinc-600">{trainer.category}</td>
                                        <td className="whitespace-nowrap px-5 py-4 text-zinc-600">{trainer.experience_years} лет</td>
                                        <td className="px-5 py-4">
                                            <Badge tone="zinc">{trainer.bookings_count}</Badge>
                                        </td>
                                        <td className="px-5 py-4">
                                            <Badge tone={trainer.is_active ? 'green' : 'red'}>
                                                {trainer.is_active ? 'активен' : 'отключён'}
                                            </Badge>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-2">
                                                <Link href={`/admin/trainers/${trainer.id}/edit`} className={buttonClass('ghost', 'px-3 py-2')}>
                                                    Изменить
                                                </Link>
                                                <button type="button" onClick={() => destroy(trainer)} className={buttonClass('danger', 'px-3 py-2')}>
                                                    Удалить
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
