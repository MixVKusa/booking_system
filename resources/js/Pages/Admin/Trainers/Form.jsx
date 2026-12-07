import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '../../../Components/AppLayout';
import PhoneInput from '../../../Components/PhoneInput';
import { Checkbox, Input, PageHeader, Select, Textarea } from '../../../Components/ui';
import { formatPrice } from '../../../lib/format';
import { buttonClass, cardClass } from '../../../lib/ui';

export default function TrainerForm({ trainer, categories }) {
    const form = useForm({
        name: trainer?.name ?? '',
        email: trainer?.email ?? '',
        password: '',
        phone: trainer?.phone ?? '',
        trainer_category_id: trainer?.trainer_category_id ?? categories[0]?.id ?? '',
        bio: trainer?.bio ?? '',
        experience_years: trainer?.experience_years ?? 0,
        is_active: trainer?.is_active ?? true,
    });

    const selectedCategory = categories.find((category) => Number(category.id) === Number(form.data.trainer_category_id));

    function submit(event) {
        event.preventDefault();

        if (trainer) {
            form.put(`/admin/trainers/${trainer.id}`);
        } else {
            form.post('/admin/trainers');
        }
    }

    return (
        <AppLayout>
            <Head title={trainer ? 'Редактирование тренера' : 'Новый тренер'} />

            <PageHeader
                eyebrow="Управление"
                title={trainer ? 'Редактирование тренера' : 'Новый тренер'}
                subtitle="Тренер получает доступ в личный кабинет с указанным email и паролем."
                actions={
                    <Link href="/admin/trainers" className={buttonClass('ghost')}>
                        ← К списку
                    </Link>
                }
            />

            <form onSubmit={submit} className={`${cardClass} mx-auto max-w-3xl p-6`}>
                <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                        label="Имя и фамилия"
                        name="name"
                        value={form.data.name}
                        onChange={(event) => form.setData('name', event.target.value)}
                        error={form.errors.name}
                        placeholder="Алексей Морозов"
                        required
                    />
                    <Input
                        label="Email для входа"
                        name="email"
                        type="email"
                        value={form.data.email}
                        onChange={(event) => form.setData('email', event.target.value)}
                        error={form.errors.email}
                        placeholder="trainer@test.ru"
                        required
                    />
                    <Input
                        label={trainer ? 'Новый пароль (необязательно)' : 'Пароль'}
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        value={form.data.password}
                        onChange={(event) => form.setData('password', event.target.value)}
                        error={form.errors.password}
                        placeholder="минимум 8 символов"
                        required={!trainer}
                    />
                    <PhoneInput
                        label="Телефон"
                        name="phone"
                        value={form.data.phone}
                        onChange={(value) => form.setData('phone', value)}
                        error={form.errors.phone}
                    />
                    <Select
                        label="Категория"
                        name="trainer_category_id"
                        value={form.data.trainer_category_id}
                        onChange={(event) => form.setData('trainer_category_id', event.target.value)}
                        error={form.errors.trainer_category_id}
                        required
                    >
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name} — {formatPrice(category.price_per_hour)} / час
                            </option>
                        ))}
                    </Select>
                    <Input
                        label="Опыт, лет"
                        name="experience_years"
                        type="number"
                        min="0"
                        max="60"
                        value={form.data.experience_years}
                        onChange={(event) => form.setData('experience_years', event.target.value)}
                        error={form.errors.experience_years}
                    />
                </div>

                <div className="mt-4">
                    <Textarea
                        label="О тренере"
                        name="bio"
                        rows={4}
                        value={form.data.bio}
                        onChange={(event) => form.setData('bio', event.target.value)}
                        error={form.errors.bio}
                        placeholder="Специализация, сертификаты, достижения"
                    />
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-brand-50 px-4 py-3">
                    <p className="text-sm text-zinc-600">
                        Ставка: {selectedCategory ? formatPrice(selectedCategory.price_per_hour) : '—'} / час
                    </p>
                    <Checkbox
                        label="Тренер активен и принимает записи"
                        name="is_active"
                        checked={form.data.is_active}
                        onChange={(event) => form.setData('is_active', event.target.checked)}
                    />
                </div>

                <div className="mt-6 flex justify-end gap-2">
                    <Link href="/admin/trainers" className={buttonClass('ghost')}>
                        Отмена
                    </Link>
                    <button type="submit" disabled={form.processing} className={buttonClass('brand')}>
                        {form.processing ? 'Сохраняем…' : trainer ? 'Сохранить' : 'Создать тренера'}
                    </button>
                </div>
            </form>
        </AppLayout>
    );
}
