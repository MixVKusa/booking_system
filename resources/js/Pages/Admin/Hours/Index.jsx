import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '../../../Components/AppLayout';
import { Badge, Checkbox, Input, PageHeader, Select } from '../../../Components/ui';
import { plural } from '../../../lib/format';
import { buttonClass, cardClass } from '../../../lib/ui';

export default function HoursIndex({ hours, weekdays }) {
    const [editing, setEditing] = useState(null);
    const form = useForm({
        weekday: 1,
        opens_at: '08:00',
        closes_at: '22:00',
        is_active: true,
    });

    function startEdit(hour) {
        setEditing(hour);
        form.setData({
            weekday: hour.weekday,
            opens_at: hour.opens_at,
            closes_at: hour.closes_at,
            is_active: hour.is_active,
        });
        form.clearErrors();
    }

    function resetForm() {
        setEditing(null);
        form.setData({ weekday: 1, opens_at: '08:00', closes_at: '22:00', is_active: true });
        form.clearErrors();
    }

    function submit(event) {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => resetForm(),
        };

        if (editing) {
            form.put(`/admin/hours/${editing.id}`, options);
        } else {
            form.post('/admin/hours', options);
        }
    }

    function destroy(hour) {
        if (window.confirm('Удалить интервал? Свободные слоты будут пересозданы.')) {
            router.delete(`/admin/hours/${hour.id}`, { preserveScroll: true });
        }
    }

    return (
        <AppLayout>
            <Head title="Часы работы зала" />

            <PageHeader
                eyebrow="Расписание"
                title="Часы работы зала"
                subtitle="Из этих интервалов система автоматически создаёт часовые слоты для зала на 30 дней вперёд. Брони не удаляются при пересоздании."
            />

            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                <section className="space-y-4">
                    {weekdays.map((day) => {
                        const dayHours = hours.filter((hour) => hour.weekday === day.value);

                        return (
                            <div key={day.value} className={`${cardClass} p-5`}>
                                <div className="flex items-center justify-between">
                                    <h2 className="font-bold text-ink-900">{day.label}</h2>
                                    <Badge tone={dayHours.length > 0 ? 'green' : 'zinc'}>
                                        {dayHours.length > 0
                                            ? `${dayHours.length} ${plural(dayHours.length, 'интервал', 'интервала', 'интервалов')}`
                                            : 'закрыто'}
                                    </Badge>
                                </div>

                                {dayHours.length === 0 ? (
                                    <p className="mt-3 text-sm text-zinc-400">Нет рабочих интервалов — зал закрыт.</p>
                                ) : (
                                    <ul className="mt-3 divide-y divide-zinc-100">
                                        {dayHours.map((hour) => (
                                            <li key={hour.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-sm font-semibold text-ink-900">
                                                        {hour.opens_at}–{hour.closes_at}
                                                    </span>
                                                    {!hour.is_active && <Badge tone="red">отключён</Badge>}
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => startEdit(hour)}
                                                        className="text-sm font-medium text-zinc-600 hover:text-ink-900"
                                                    >
                                                        Изменить
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => destroy(hour)}
                                                        className="text-sm font-medium text-red-500 hover:text-red-700"
                                                    >
                                                        Удалить
                                                    </button>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        );
                    })}
                </section>

                <aside className="lg:sticky lg:top-6 lg:self-start">
                    <form onSubmit={submit} className={`${cardClass} p-6`}>
                        <h2 className="text-lg font-black tracking-tight text-ink-900">
                            {editing ? 'Изменить интервал' : 'Добавить интервал'}
                        </h2>
                        <p className="mt-1 text-sm text-zinc-500">Время в 24-часовом формате, слоты по 60 минут.</p>

                        <div className="mt-5 space-y-4">
                            <Select
                                label="День недели"
                                name="weekday"
                                value={form.data.weekday}
                                onChange={(event) => form.setData('weekday', Number(event.target.value))}
                                error={form.errors.weekday}
                            >
                                {weekdays.map((day) => (
                                    <option key={day.value} value={day.value}>
                                        {day.label}
                                    </option>
                                ))}
                            </Select>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Input
                                    label="Открытие"
                                    name="opens_at"
                                    type="time"
                                    value={form.data.opens_at}
                                    onChange={(event) => form.setData('opens_at', event.target.value)}
                                    error={form.errors.opens_at}
                                    required
                                />
                                <Input
                                    label="Закрытие"
                                    name="closes_at"
                                    type="time"
                                    value={form.data.closes_at}
                                    onChange={(event) => form.setData('closes_at', event.target.value)}
                                    error={form.errors.closes_at}
                                    required
                                />
                            </div>

                            <Checkbox
                                label="Интервал активен"
                                name="is_active"
                                checked={form.data.is_active}
                                onChange={(event) => form.setData('is_active', event.target.checked)}
                            />
                        </div>

                        <div className="mt-5 flex gap-2">
                            <button type="submit" disabled={form.processing} className={buttonClass('brand', 'flex-1')}>
                                {form.processing ? 'Сохраняем…' : editing ? 'Сохранить' : 'Добавить'}
                            </button>
                            {editing && (
                                <button type="button" onClick={resetForm} className={buttonClass('ghost')}>
                                    Отмена
                                </button>
                            )}
                        </div>

                        <p className="mt-4 text-xs text-zinc-400">
                            При сохранении слоты зала пересоздаются. Уже забронированные слоты сохраняются.
                        </p>
                    </form>
                </aside>
            </div>
        </AppLayout>
    );
}
