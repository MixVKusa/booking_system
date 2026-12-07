import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '../../../Components/AppLayout';
import { Badge, EmptyState, PageHeader } from '../../../Components/ui';
import { formatPrice } from '../../../lib/format';
import { buttonClass, cardClass } from '../../../lib/ui';

export default function TrainingTypesIndex({ types }) {
    function destroy(type) {
        if (window.confirm(`Удалить «${type.name}»? Слоты этого вида будут удалены.`)) {
            router.delete(`/admin/training-types/${type.id}`, { preserveScroll: true });
        }
    }

    return (
        <AppLayout>
            <Head title="Виды тренировок" />

            <PageHeader
                eyebrow="Справочники"
                title="Виды тренировок"
                subtitle="Вместимость определяет количество мест в слоте. Для персональных тренировок цена берётся из категории тренера."
                actions={
                    <Link href="/admin/training-types/create" className={buttonClass('brand')}>
                        Добавить вид
                    </Link>
                }
            />

            {types.length === 0 ? (
                <EmptyState title="Видов тренировок нет" text="Добавьте зал, пилатес, плавание, танцы или персональные занятия." />
            ) : (
                <div className={`${cardClass} overflow-hidden`}>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[820px] text-left text-sm">
                            <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-400">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">Название</th>
                                    <th className="px-5 py-3 font-semibold">Цена</th>
                                    <th className="px-5 py-3 font-semibold">Мест</th>
                                    <th className="px-5 py-3 font-semibold">Тип</th>
                                    <th className="px-5 py-3 font-semibold">Слоты</th>
                                    <th className="px-5 py-3 font-semibold">Статус</th>
                                    <th className="px-5 py-3 text-right font-semibold">Действия</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100">
                                {types.map((type) => (
                                    <tr key={type.id}>
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-ink-900">{type.name}</p>
                                            <p className="text-xs text-zinc-400">{type.slug}</p>
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink-900">
                                            {type.is_trainer_based ? 'по категории' : formatPrice(type.price)}
                                        </td>
                                        <td className="px-5 py-4 text-zinc-600">{type.capacity}</td>
                                        <td className="px-5 py-4">
                                            <Badge tone={type.is_trainer_based ? 'brand' : 'zinc'}>
                                                {type.is_trainer_based ? 'с тренером' : 'групповой'}
                                            </Badge>
                                        </td>
                                        <td className="px-5 py-4 text-zinc-600">{type.hall_slots_count}</td>
                                        <td className="px-5 py-4">
                                            <Badge tone={type.is_active ? 'green' : 'red'}>
                                                {type.is_active ? 'активен' : 'отключён'}
                                            </Badge>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-2">
                                                <Link
                                                    href={`/admin/training-types/${type.id}/edit`}
                                                    className={buttonClass('ghost', 'px-3 py-2')}
                                                >
                                                    Изменить
                                                </Link>
                                                <button type="button" onClick={() => destroy(type)} className={buttonClass('danger', 'px-3 py-2')}>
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
