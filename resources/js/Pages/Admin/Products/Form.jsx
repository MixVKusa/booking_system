import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '../../../Components/AppLayout';
import { Checkbox, Input, PageHeader, Select, Textarea } from '../../../Components/ui';
import { buttonClass, cardClass } from '../../../lib/ui';

export default function ProductForm({ product, categories }) {
    const form = useForm({
        name: product?.name ?? '',
        category: product?.category ?? categories[0] ?? 'Спортпит',
        price: product?.price ?? 250,
        stock: product?.stock ?? 20,
        description: product?.description ?? '',
        is_active: product?.is_active ?? true,
    });

    function submit(event) {
        event.preventDefault();

        if (product) {
            form.put(`/admin/products/${product.id}`);
        } else {
            form.post('/admin/products');
        }
    }

    return (
        <AppLayout>
            <Head title={product ? 'Редактирование товара' : 'Новый товар'} />

            <PageHeader
                eyebrow="Доп. услуги"
                title={product ? 'Редактирование товара' : 'Новый товар'}
                subtitle="Товар появится в форме бронирования, если активен и есть в наличии."
                actions={
                    <Link href="/admin/products" className={buttonClass('ghost')}>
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
                        placeholder="Изотоник 0,5 л"
                        required
                    />
                    <Select
                        label="Категория"
                        name="category"
                        value={form.data.category}
                        onChange={(event) => form.setData('category', event.target.value)}
                        error={form.errors.category}
                    >
                        {categories.map((category) => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </Select>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Цена, ₽"
                            name="price"
                            type="number"
                            min="0"
                            step="10"
                            value={form.data.price}
                            onChange={(event) => form.setData('price', event.target.value)}
                            error={form.errors.price}
                            required
                        />
                        <Input
                            label="В наличии, шт."
                            name="stock"
                            type="number"
                            min="0"
                            value={form.data.stock}
                            onChange={(event) => form.setData('stock', event.target.value)}
                            error={form.errors.stock}
                            required
                        />
                    </div>
                    <Textarea
                        label="Описание"
                        name="description"
                        rows={3}
                        value={form.data.description}
                        onChange={(event) => form.setData('description', event.target.value)}
                        error={form.errors.description}
                    />
                    <Checkbox
                        label="Товар активен и доступен к брони"
                        name="is_active"
                        checked={form.data.is_active}
                        onChange={(event) => form.setData('is_active', event.target.checked)}
                    />
                </div>

                <div className="mt-6 flex justify-end gap-2">
                    <Link href="/admin/products" className={buttonClass('ghost')}>
                        Отмена
                    </Link>
                    <button type="submit" disabled={form.processing} className={buttonClass('brand')}>
                        {form.processing ? 'Сохраняем…' : product ? 'Сохранить' : 'Создать'}
                    </button>
                </div>
            </form>
        </AppLayout>
    );
}
