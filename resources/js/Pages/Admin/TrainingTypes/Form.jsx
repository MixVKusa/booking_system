import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '../../../Components/AppLayout';
import { Checkbox, Input, PageHeader, Textarea } from '../../../Components/ui';
import { buttonClass, cardClass } from '../../../lib/ui';

export default function TrainingTypeForm({ type }) {
    const form = useForm({
        name: type?.name ?? '',
        slug: type?.slug ?? '',
        description: type?.description ?? '',
        price: type?.price ?? 500,
        capacity: type?.capacity ?? 30,
        is_trainer_based: type?.is_trainer_based ?? false,
        is_active: type?.is_active ?? true,
        sort_order: type?.sort_order ?? 1,
    });

    function submit(event) {
        event.preventDefault();

        if (type) {
            form.put(`/admin/training-types/${type.id}`);
        } else {
            form.post('/admin/training-types');
        }
    }

    return (
        <AppLayout>
            <Head title={type ? 'Редактирование вида тренировки' : 'Новый вид тренировки'} />

            <PageHeader
                eyebrow="Справочники"
                title={type ? 'Редактирование вида тренировки' : 'Новый вид тренировки'}
                subtitle="После сохранения расписание свободных слотов зала пересоздаётся автоматически."
                actions={
                    <Link href="/admin/training-types" className={buttonClass('ghost')}>
                        ← К списку
                    </Link>
                }
            />

            <form onSubmit={submit} className={`${cardClass} mx-auto max-w-3xl p-6`}>
                <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                        label="Название"
                        name="name"
                        value={form.data.name}
                        onChange={(event) => form.setData('name', event.target.value)}
                        error={form.errors.name}
                        placeholder="Пилатес"
                        required
                    />
                    <Input
                        label="Slug (латиница)"
                        name="slug"
                        value={form.data.slug}
                        onChange={(event) => form.setData('slug', event.target.value)}
                        error={form.errors.slug}
                        placeholder="pilates"
                        hint="Можно оставить пустым — сгенерируется из названия"
                    />
                    <Input
                        label="Цена, ₽ / час"
                        name="price"
                        type="number"
                        min="0"
                        step="50"
                        value={form.data.price}
                        onChange={(event) => form.setData('price', event.target.value)}
                        error={form.errors.price}
                        disabled={form.data.is_trainer_based}
                        required
                    />
                    <Input
                        label="Вместимость (мест)"
                        name="capacity"
                        type="number"
                        min="1"
                        max="200"
                        value={form.data.capacity}
                        onChange={(event) => form.setData('capacity', event.target.value)}
                        error={form.errors.capacity}
                        disabled={form.data.is_trainer_based}
                        hint={form.data.is_trainer_based ? 'Для персональных тренировок — 1 место' : 'Например, 30 для зала'}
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
                </div>

                <div className="mt-4">
                    <Textarea
                        label="Описание"
                        name="description"
                        rows={3}
                        value={form.data.description}
                        onChange={(event) => form.setData('description', event.target.value)}
                        error={form.errors.description}
                    />
                </div>

                <div className="mt-4 space-y-3 rounded-xl bg-brand-50 px-4 py-3">
                    <Checkbox
                        label="Персональная тренировка с тренером (цена по категории, 1 место)"
                        name="is_trainer_based"
                        checked={form.data.is_trainer_based}
                        onChange={(event) => {
                            form.setData('is_trainer_based', event.target.checked);
                            if (event.target.checked) {
                                form.setData('capacity', 1);
                                form.setData('price', 0);
                            }
                        }}
                    />
                    <Checkbox
                        label="Вид тренировки активен и доступен для брони"
                        name="is_active"
                        checked={form.data.is_active}
                        onChange={(event) => form.setData('is_active', event.target.checked)}
                    />
                </div>

                <div className="mt-6 flex justify-end gap-2">
                    <Link href="/admin/training-types" className={buttonClass('ghost')}>
                        Отмена
                    </Link>
                    <button type="submit" disabled={form.processing} className={buttonClass('brand')}>
                        {form.processing ? 'Сохраняем…' : type ? 'Сохранить' : 'Создать'}
                    </button>
                </div>
            </form>
        </AppLayout>
    );
}
