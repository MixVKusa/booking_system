import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '../../Components/AppLayout';
import { Alert, Input } from '../../Components/ui';
import { buttonClass, cardClass } from '../../lib/ui';

const demoAccounts = [
    { role: 'Администратор', email: 'admin@test.ru' },
    { role: 'Тренер', email: 'maria@test.ru' },
];

export default function Login() {
    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });

    function submit(event) {
        event.preventDefault();
        form.post('/login', { onFinish: () => form.reset('password') });
    }

    return (
        <AppLayout>
            <Head title="Вход" />

            <div className={`${cardClass} mx-auto grid max-w-5xl overflow-hidden lg:grid-cols-2`}>
                <div className="relative hidden bg-ink-900 p-10 text-white lg:block">
                    <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-400/20 blur-3xl" aria-hidden="true" />
                    <div className="relative flex h-full flex-col">
                        <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand-300">Форма</p>
                        <h1 className="mt-4 text-3xl font-black leading-tight">С возвращением в клуб</h1>
                        <p className="mt-3 text-sm text-zinc-400">
                            Войдите, чтобы управлять бронями, выбирать доп. услуги и видеть расписание тренеров.
                        </p>

                        <ul className="mt-10 space-y-4 text-sm text-zinc-300">
                            <li className="flex gap-3">
                                <span className="text-brand-300">01</span>
                                Свободная тренировка в зале на 30 мест
                            </li>
                            <li className="flex gap-3">
                                <span className="text-brand-300">02</span>
                                Пилатес, плавание и танцевальные группы
                            </li>
                            <li className="flex gap-3">
                                <span className="text-brand-300">03</span>
                                Персональные тренировки по цене категории тренера
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="p-6 sm:p-10">
                    <h2 className="text-2xl font-black tracking-tight text-ink-900">Вход в аккаунт</h2>
                    <p className="mt-1 text-sm text-zinc-500">Показываем цены и свободные слоты без регистрации.</p>

                    <form onSubmit={submit} className="mt-6 space-y-4">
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
                        <Input
                            label="Пароль"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            value={form.data.password}
                            onChange={(event) => form.setData('password', event.target.value)}
                            error={form.errors.password}
                            placeholder="••••••••"
                            required
                        />

                        <label className="flex items-center gap-2 text-sm text-zinc-600">
                            <input
                                type="checkbox"
                                checked={form.data.remember}
                                onChange={(event) => form.setData('remember', event.target.checked)}
                                className="h-4 w-4 rounded border-zinc-300 text-brand-500 focus:ring-brand-300"
                            />
                            Запомнить меня
                        </label>

                        <button type="submit" disabled={form.processing} className={buttonClass('brand', 'w-full py-3')}>
                            {form.processing ? 'Входим…' : 'Войти'}
                        </button>
                    </form>

                    <p className="mt-5 text-center text-sm text-zinc-500">
                        Нет профиля?{' '}
                        <Link href="/register" className="font-semibold text-brand-700 hover:underline">
                            Создать профиль
                        </Link>
                    </p>

                    <div className="mt-7">
                        <p className="text-xs font-bold uppercase tracking-wide text-zinc-400">Быстрый вход</p>
                        <div className="mt-2 space-y-2">
                            {demoAccounts.map((account) => (
                                <button
                                    key={account.email}
                                    type="button"
                                    onClick={() =>
                                        form.setData({
                                            ...form.data,
                                            email: account.email,
                                            password: '12345678',
                                        })
                                    }
                                    className="flex w-full items-center justify-center gap-3 rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm font-semibold text-ink-900 transition hover:border-brand-400 hover:bg-brand-50"
                                >
                                    {account.role}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mt-6">
                        <Alert tone="zinc">
                            Создание профиля доступно только посетителям. Аккаунты тренеров создаёт администратор.
                        </Alert>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
