import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '../../Components/AppLayout';
import PhoneInput from '../../Components/PhoneInput';
import { Input } from '../../Components/ui';
import { buttonClass, cardClass } from '../../lib/ui';

export default function Register() {
    const form = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
    });

    function submit(event) {
        event.preventDefault();
        form.post('/register');
    }

    return (
        <AppLayout>
            <Head title="Регистрация" />

            <div className={`${cardClass} mx-auto grid max-w-5xl overflow-hidden lg:grid-cols-2`}>
                <div className="relative hidden bg-ink-900 p-10 text-white lg:block">
                    <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-brand-400/20 blur-3xl" aria-hidden="true" />
                    <div className="relative flex h-full flex-col">
                        <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand-300">Форма</p>
                        <h1 className="mt-4 text-3xl font-black leading-tight">Создайте профиль посетителя</h1>
                        <p className="mt-3 text-sm text-zinc-400">
                            Один профиль — все брони, история тренировок и быстрая запись в пару кликов.
                        </p>

                        <ul className="mt-10 space-y-4 text-sm text-zinc-300">
                            <li className="flex gap-3"><span className="text-brand-300">✓</span> Запись в зал и на групповые занятия</li>
                            <li className="flex gap-3"><span className="text-brand-300">✓</span> Персональные тренировки с тренером</li>
                            <li className="flex gap-3"><span className="text-brand-300">✓</span> Спортпит и экипировка к брони</li>
                            <li className="flex gap-3"><span className="text-brand-300">✓</span> Бесплатная отмена до начала занятия</li>
                        </ul>

                        <div className="mt-auto text-xs text-zinc-500">
                            Тренерам аккаунт создаёт администратор клуба — регистрация доступна только посетителям.
                        </div>
                    </div>
                </div>

                <div className="p-6 sm:p-10">
                    <h2 className="text-2xl font-black tracking-tight text-ink-900">Регистрация</h2>
                    <p className="mt-1 text-sm text-zinc-500">Заполните данные — и можно выбирать время.</p>

                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <Input
                            label="Имя и фамилия"
                            name="name"
                            autoComplete="name"
                            value={form.data.name}
                            onChange={(event) => form.setData('name', event.target.value)}
                            error={form.errors.name}
                            placeholder="Иван Петров"
                            required
                        />
                        <Input
                            label="Email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            value={form.data.email}
                            onChange={(event) => form.setData('email', event.target.value)}
                            error={form.errors.email}
                            placeholder="name@test.ru"
                            required
                        />
                        <PhoneInput
                            label="Телефон"
                            name="phone"
                            value={form.data.phone}
                            onChange={(value) => form.setData('phone', value)}
                            error={form.errors.phone}
                        />
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Input
                                label="Пароль"
                                name="password"
                                type="password"
                                autoComplete="new-password"
                                value={form.data.password}
                                onChange={(event) => form.setData('password', event.target.value)}
                                error={form.errors.password}
                                placeholder="минимум 8 символов"
                                required
                            />
                            <Input
                                label="Повторите пароль"
                                name="password_confirmation"
                                type="password"
                                autoComplete="new-password"
                                value={form.data.password_confirmation}
                                onChange={(event) => form.setData('password_confirmation', event.target.value)}
                                placeholder="ещё раз"
                                required
                            />
                        </div>

                        <button type="submit" disabled={form.processing} className={buttonClass('brand', 'w-full py-3')}>
                            {form.processing ? 'Создаём…' : 'Создать профиль'}
                        </button>
                    </form>

                    <p className="mt-5 text-center text-sm text-zinc-500">
                        Уже есть аккаунт?{' '}
                        <Link href="/login" className="font-semibold text-brand-700 hover:underline">
                            Войти
                        </Link>
                    </p>
                </div>
            </div>
        </AppLayout>
    );
}
