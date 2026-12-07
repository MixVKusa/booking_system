import { inputClass, labelClass } from '../lib/ui';

export function formatPhone(value) {
    let digits = String(value ?? '').replace(/\D/g, '');

    if (digits.startsWith('8')) {
        digits = `7${digits.slice(1)}`;
    }

    if (digits.startsWith('7')) {
        digits = digits.slice(1);
    }

    digits = digits.slice(0, 10);

    if (!digits) {
        return '';
    }

    const code = digits.slice(0, 3);
    const first = digits.slice(3, 6);
    const second = digits.slice(6, 8);
    const third = digits.slice(8, 10);

    let result = `+7(${code}`;

    if (code.length === 3) {
        result += ')';
    }

    if (first) {
        result += `-${first}`;
    }

    if (second) {
        result += `-${second}`;
    }

    if (third) {
        result += `-${third}`;
    }

    return result;
}

export default function PhoneInput({ label, error, hint, id, className = '', value, onChange, ...props }) {
    const inputId = id ?? props.name;

    return (
        <div>
            {label && (
                <label htmlFor={inputId} className={labelClass}>
                    {label}
                </label>
            )}
            <input
                id={inputId}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={17}
                className={`${inputClass} ${className}`}
                {...props}
                value={value ?? ''}
                onChange={(event) => onChange?.(formatPhone(event.target.value))}
                placeholder="+7(900)-000-00-00"
            />
            {hint && !error && <p className="mt-1 text-xs text-zinc-400">{hint}</p>}
            {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
        </div>
    );
}
