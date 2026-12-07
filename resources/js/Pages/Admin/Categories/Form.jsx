import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '../../../Components/AppLayout';
import { Input, PageHeader, Textarea } from '../../../Components/ui';
import { buttonClass, cardClass } from '../../../lib/ui';

export default function CategoryForm({ category }) {
    const form = useForm({
        name: category?.name ?? '',
        description: category?.description ?? '',
        price_per_hour: category?.price_per_hour ?? 1500,
        sort_order: category?.sort_order ?? 1,
    });

    function submit(event) {
        event.preventDefault();

        if (category) {
            form.put(`/admin/categories/${category.id}`);
        } else {
            form.post('/admin/categories');
        }
    }

    return (
        <AppLayout>
            <Head title={category ? 'Редактирование категории' : 'Новая категория'} />

            <PageHeader
                eyebrow="Справочники"
                title={category ? 'Редактирование категории' : 'Новая категория тренеров'}
                subtitle="Название и цена за час показываются посетителям на главной и в расписании."
                actions={
                    <Link href="/admin/categories" className={buttonClass('ghost')}>
                        ← К списку
                    </Link>
                }
            />

            <form onSubmit={submit} className={`${cardClass} mx-auto max-w-2xl p-6`}>
                <div className="space-y-4">
                    <Input
                        label="Название"
                        name="name"
                        value={form.data.name}
                        onChange={(event) => form.setData('name', event.target.value)}
                        error={form.errors.name}
                        placeholder="Мастер-тренер"
                        required
                    />
                    <Input
                        label="Цена за час, ₽"
                        name="price_per_hour"
                        type="number"
                        min="0"
                        step="50"
                        value={form.data.price_per_hour}
                        onChange={(event) => form.setData('price_per_hour', event.target.value)}
                        error={form.errors.price_per_hour}
                        required
                    />
                    <Input
                        label="Порядок сортировки"
                        name="sort_order"
                        type="number"
                        min="0"
                        value={form.data.sort_order}
                        onChange={(event) => form.setData('sort_order', event.target.value)}
                        error={form.errors.sort_order}
                    />
                    <Textarea
                        label="Описание"
                        name="description"
                        value={form.data.description}
                        onChange={(event) => form.setData('description', event.target.value)}
                        error={form.errors.description}
                        placeholder="Кого готовит тренер, какой опыт и сертификаты"
                    />
                </div>

                <div className="mt-6 flex justify-end gap-2">
                    <Link href="/admin/categories" className={buttonClass('ghost')}>
                        Отмена
                    </Link>
                    <button type="submit" disabled={form.processing} className={buttonClass('brand')}>
                        {form.processing ? 'Сохраняем…' : category ? 'Сохранить' : 'Создать'}
                    </button>
                </div>
            </form>
        </AppLayout>
    );
}
