import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '../../../Components/AppLayout';
import { Badge, EmptyState, PageHeader } from '../../../Components/ui';
import { formatPrice } from '../../../lib/format';
import { buttonClass, cardClass } from '../../../lib/ui';

export default function CategoriesIndex({ categories }) {
    function destroy(category) {
        if (window.confirm(`Удалить категорию «${category.name}»?`)) {
            router.delete(`/admin/categories/${category.id}`, { preserveScroll: true });
        }
    }

    return (
        <AppLayout>
            <Head title="Категории тренеров" />

            <PageHeader
                eyebrow="Справочники"
                title="Категории тренеров"
                subtitle="От категории зависит стоимость персональной тренировки."
                actions={
                    <Link href="/admin/categories/create" className={buttonClass('brand')}>
                        Добавить категорию
                    </Link>
                }
            />

            {categories.length === 0 ? (
                <EmptyState title="Категорий нет" text="Создайте первую категорию тренеров." />
            ) : (
                <div className={`${cardClass} overflow-hidden`}>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] text-left text-sm">
                            <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-400">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">Категория</th>
                                    <th className="px-5 py-3 font-semibold">Описание</th>
                                    <th className="px-5 py-3 font-semibold">Цена / час</th>
                                    <th className="px-5 py-3 font-semibold">Тренеров</th>
                                    <th className="px-5 py-3 text-right font-semibold">Действия</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100">
                                {categories.map((category) => (
                                    <tr key={category.id}>
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-ink-900">{category.name}</p>
                                            <p className="text-xs text-zinc-400">сортировка: {category.sort_order}</p>
                                        </td>
                                        <td className="max-w-sm px-5 py-4 text-zinc-500">{category.description ?? '—'}</td>
                                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink-900">
                                            {formatPrice(category.price_per_hour)}
                                        </td>
                                        <td className="px-5 py-4">
                                            <Badge tone="zinc">{category.trainers_count}</Badge>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-2">
                                                <Link href={`/admin/categories/${category.id}/edit`} className={buttonClass('ghost', 'px-3 py-2')}>
                                                    Изменить
                                                </Link>
                                                <button type="button" onClick={() => destroy(category)} className={buttonClass('danger', 'px-3 py-2')}>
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
