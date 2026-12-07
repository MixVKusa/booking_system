const priceFormatter = new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 0,
});

export function formatPrice(value) {
    return `${priceFormatter.format(Number(value) || 0)} ₽`;
}

export function parseDate(iso) {
    if (!iso) {
        return new Date();
    }

    const [year, month, day] = iso.split('-').map(Number);

    return new Date(year, month - 1, day);
}

export function formatDateLong(iso) {
    return parseDate(iso).toLocaleDateString('ru-RU', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });
}

export function formatDateShort(iso) {
    return parseDate(iso).toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
}

export function formatDateWithWeekday(iso) {
    return parseDate(iso).toLocaleDateString('ru-RU', {
        weekday: 'short',
        day: 'numeric',
        month: 'long',
    });
}

export function plural(count, one, few, many) {
    const mod10 = count % 10;
    const mod100 = count % 100;

    if (mod10 === 1 && mod100 !== 11) {
        return one;
    }

    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
        return few;
    }

    return many;
}

export function seatsLabel(left) {
    if (left <= 0) {
        return 'мест нет';
    }

    return `${left} ${plural(left, 'место', 'места', 'мест')}`;
}
