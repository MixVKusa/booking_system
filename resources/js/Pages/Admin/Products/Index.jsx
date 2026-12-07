import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '../../../Components/AppLayout';
import { Badge, EmptyState, PageHeader } from '../../../Components/ui';
import { formatPrice } from '../../../lib/format';
import { buttonClass, cardClass } from '../../../lib/ui';

export default function ProductsIndex({ products }) {
    function destroy(product) {
        if (window.confirm(`Удалить товар «${product.name}»?`)) {
            router.delete(`/admin/products/${product.id}`, { preserveScroll: true });
        }
    }

    return (
        <AppLayout>
            <Head title="Товары и услуги" />

            <PageHeader
                eyebrow="Доп. услуги"
                title="Товары и услуги"
                subtitle="Спортпит, экипировка и аксессуары, которые посетитель может добавить к брони."
                actions={
                    <Link href="/admin/products/create" className={buttonClass('brand')}>
                        Добавить товар
                    </Link>
                }
            />

            {products.length === 0 ? (
                <EmptyState title="Товаров нет" text="Добавьте спортивное питание, экипировку или аксессуары." />
            ) : (
                <div className={`${cardClass} overflow-hidden`}>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-400">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">Товар</th>
                                    <th className="px-5 py-3 font-semibold">Категория</th>
                                    <th className="px-5 py-3 font-semibold">Цена</th>
                                    <th className="px-5 py-3 font-semibold">Наличие</th>
                                    <th className="px-5 py-3 font-semibold">Статус</th>
                                    <th className="px-5 py-3 text-right font-semibold">Действия</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100">
                                {products.map((product) => (
                                    <tr key={product.id}>
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-ink-900">{product.name}</p>
                                            <p className="max-w-sm truncate text-xs text-zinc-400">{product.description}</p>
                                        </td>
                                        <td className="px-5 py-4 text-zinc-600">{product.category}</td>
                                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink-900">
                                            {formatPrice(product.price)}
                                        </td>
                                        <td className="px-5 py-4">
                                            <Badge tone={product.stock > 0 ? 'green' : 'red'}>{product.stock} шт.</Badge>
                                        </td>
                                        <td className="px-5 py-4">
                                            <Badge tone={product.is_active ? 'green' : 'red'}>
                                                {product.is_active ? 'активен' : 'отключён'}
                                            </Badge>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-2">
                                                <Link
                                                    href={`/admin/products/${product.id}/edit`}
                                                    className={buttonClass('ghost', 'px-3 py-2')}
                                                >
                                                    Изменить
                                                </Link>
                                                <button type="button" onClick={() => destroy(product)} className={buttonClass('danger', 'px-3 py-2')}>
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
