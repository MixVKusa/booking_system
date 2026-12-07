import { Head, useForm } from '@inertiajs/react';
import AppLayout from '../../Components/AppLayout';
import PhoneInput from '../../Components/PhoneInput';
import { Badge, Input, PageHeader, StatCard } from '../../Components/ui';
import { formatPrice } from '../../lib/format';
import { buttonClass, cardClass } from '../../lib/ui';

const roleLabels = {
    admin: 'Администратор',
    trainer: 'Тренер',
    visitor: 'Посетитель',
};

export default function ProfileEdit({ user, stats }) {
    const profile = useForm({
        name: user.name,
        email: user.email,
        phone: user.phone ?? '',
    });

    const password = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    function updateProfile(event) {
        event.preventDefault();
        profile.patch('/profile', { preserveScroll: true });
    }

    function updatePassword(event) {
        event.preventDefault();
        password.put('/profile/password', {
            preserveScroll: true,
            onSuccess: () => password.reset(),
        });
    }

    return (
        <AppLayout>
            <Head title="Профиль" />

            <PageHeader
                eyebrow="Личный кабинет"
                title="Мой профиль"
                subtitle={`В клубе с ${user.created_at ?? '—'}. Здесь можно изменить контакты и пароль.`}
                actions={<Badge tone="brand">{roleLabels[user.role] ?? user.role}</Badge>}
            />

            <div className="mb-6 grid gap-4 sm:grid-cols-3">
                <StatCard label="Всего броней" value={stats.total_bookings} />
                <StatCard label="Активные" value={stats.active_bookings} accent />
                <StatCard label="Сумма по активным" value={formatPrice(stats.spent)} hint="оплата на ресепшене" />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <section className={`${cardClass} p-6`}>
                    <h2 className="text-lg font-black tracking-tight text-ink-900">Контактные данные</h2>
                    <p className="mt-1 text-sm text-zinc-500">Используются для связи по брони.</p>

                    <form onSubmit={updateProfile} className="mt-5 space-y-4">
                        <Input
                            label="Имя"
                            name="name"
                            value={profile.data.name}
                            onChange={(event) => profile.setData('name', event.target.value)}
                            error={profile.errors.name}
                            required
                        />
                        <Input
                            label="Email"
                            name="email"
                            type="email"
                            value={profile.data.email}
                            onChange={(event) => profile.setData('email', event.target.value)}
                            error={profile.errors.email}
                            required
                        />
                        <PhoneInput
                            label="Телефон"
                            name="phone"
                            value={profile.data.phone}
                            onChange={(value) => profile.setData('phone', value)}
                            error={profile.errors.phone}
                        />

                        <div className="flex justify-end">
                            <button type="submit" disabled={profile.processing} className={buttonClass('primary')}>
                                {profile.processing ? 'Сохраняем…' : 'Сохранить'}
                            </button>
                        </div>
                    </form>
                </section>

                <section className={`${cardClass} p-6`}>
                    <h2 className="text-lg font-black tracking-tight text-ink-900">Безопасность</h2>
                    <p className="mt-1 text-sm text-zinc-500">Пароль должен содержать не менее 8 символов.</p>

                    <form onSubmit={updatePassword} className="mt-5 space-y-4">
                        <Input
                            label="Текущий пароль"
                            name="current_password"
                            type="password"
                            autoComplete="current-password"
                            value={password.data.current_password}
                            onChange={(event) => password.setData('current_password', event.target.value)}
                            error={password.errors.current_password}
                            required
                        />
                        <Input
                            label="Новый пароль"
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            value={password.data.password}
                            onChange={(event) => password.setData('password', event.target.value)}
                            error={password.errors.password}
                            required
                        />
                        <Input
                            label="Повторите новый пароль"
                            name="password_confirmation"
                            type="password"
                            autoComplete="new-password"
                            value={password.data.password_confirmation}
                            onChange={(event) => password.setData('password_confirmation', event.target.value)}
                            required
                        />

                        <div className="flex justify-end">
                            <button type="submit" disabled={password.processing} className={buttonClass('primary')}>
                                {password.processing ? 'Обновляем…' : 'Обновить пароль'}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </AppLayout>
    );
}
