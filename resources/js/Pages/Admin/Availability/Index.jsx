import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '../../../Components/AppLayout';
import { Badge, Checkbox, EmptyState, Input, PageHeader, Select } from '../../../Components/ui';
import { buttonClass, cardClass } from '../../../lib/ui';

export default function AvailabilityIndex({ trainers, selectedTrainer, availabilities, weekdays }) {
    const [editing, setEditing] = useState(null);
    const form = useForm({
        trainer_id: selectedTrainer?.id ?? trainers[0]?.id ?? '',
        weekday: 1,
        starts_at: '09:00',
        ends_at: '18:00',
        is_active: true,
    });

    function selectTrainer(event) {
        const trainerId = Number(event.target.value);

        router.get(
            '/admin/availability',
            { trainer_id: trainerId },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setEditing(null);
                    form.setData('trainer_id', trainerId);
                    form.clearErrors();
                },
            }
        );
    }

    function startEdit(availability) {
        setEditing(availability);
        form.setData({
            trainer_id: selectedTrainer.id,
            weekday: availability.weekday,
            starts_at: availability.starts_at,
            ends_at: availability.ends_at,
            is_active: true,
        });
        form.clearErrors();
    }

    function resetForm() {
        setEditing(null);
        form.setData({
            trainer_id: selectedTrainer?.id ?? trainers[0]?.id ?? '',
            weekday: 1,
            starts_at: '09:00',
            ends_at: '18:00',
            is_active: true,
        });
        form.clearErrors();
    }

    function submit(event) {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => resetForm(),
        };

        if (editing) {
            form.put(`/admin/availability/${editing.id}`, options);
        } else {
            form.post('/admin/availability', options);
        }
    }

    function destroy(availability) {
        if (window.confirm('Удалить интервал? Свободные слоты тренера будут пересозданы.')) {
            router.delete(`/admin/availability/${availability.id}`, { preserveScroll: true });
        }
    }

    if (trainers.length === 0) {
        return (
            <AppLayout>
                <Head title="Доступность тренеров" />
                <PageHeader eyebrow="Расписание" title="Доступность тренеров" />
                <EmptyState title="Сначала добавьте тренера" text="График задаётся для профиля тренера." />
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <Head title="Доступность тренеров" />

            <PageHeader
                eyebrow="Расписание"
                title="Доступность тренеров"
                subtitle="Укажите, когда тренер может работать. Система сама создаст свободные часовые слоты и уберёт занятые из расписания."
            />

            <div className="mb-6 max-w-md">
                <Select label="Тренер" value={selectedTrainer?.id ?? ''} onChange={selectTrainer}>
                    {trainers.map((trainer) => (
                        <option key={trainer.id} value={trainer.id}>
                            {trainer.name} — {trainer.category}
                        </option>
                    ))}
                </Select>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
                <section className={`${cardClass} p-6`}>
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-black tracking-tight text-ink-900">{selectedTrainer?.name}</h2>
                        <Badge tone="zinc">{availabilities.length} интервалов</Badge>
                    </div>

                    {availabilities.length === 0 ? (
                        <p className="mt-4 rounded-xl border border-dashed border-zinc-200 px-4 py-6 text-center text-sm text-zinc-400">
                            График не задан. Добавьте первый интервал справа.
                        </p>
                    ) : (
                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="text-xs uppercase tracking-wide text-zinc-400">
                                    <tr>
                                        <th className="py-2 pr-3 font-semibold">День</th>
                                        <th className="py-2 pr-3 font-semibold">Время</th>
                                        <th className="py-2 text-right font-semibold">Действия</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100">
                                    {availabilities.map((availability) => (
                                        <tr key={availability.id}>
                                            <td className="py-3 pr-3 text-zinc-600">{availability.weekday_label}</td>
                                            <td className="py-3 pr-3 font-semibold text-ink-900">
                                                {availability.starts_at}–{availability.ends_at}
                                            </td>
                                            <td className="py-3">
                                                <div className="flex justify-end gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => startEdit(availability)}
                                                        className="text-sm font-medium text-zinc-600 hover:text-ink-900"
                                                    >
                                                        Изменить
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => destroy(availability)}
                                                        className="text-sm font-medium text-red-500 hover:text-red-700"
                                                    >
                                                        Удалить
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <aside>
                    <form onSubmit={submit} className={`${cardClass} p-6`}>
                        <h2 className="text-lg font-black tracking-tight text-ink-900">
                            {editing ? 'Изменить интервал' : 'Добавить интервал'}
                        </h2>
                        <p className="mt-1 text-sm text-zinc-500">Тренер сможет принимать клиентов только в эти часы.</p>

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
                                    label="С"
                                    name="starts_at"
                                    type="time"
                                    value={form.data.starts_at}
                                    onChange={(event) => form.setData('starts_at', event.target.value)}
                                    error={form.errors.starts_at}
                                    required
                                />
                                <Input
                                    label="До"
                                    name="ends_at"
                                    type="time"
                                    value={form.data.ends_at}
                                    onChange={(event) => form.setData('ends_at', event.target.value)}
                                    error={form.errors.ends_at}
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
                            Слоты тренера пересоздаются автоматически. Занятые слоты не удаляются.
                        </p>
                    </form>
                </aside>
            </div>
        </AppLayout>
    );
}
