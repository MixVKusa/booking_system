<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class EmailMask implements ValidationRule
{
    /**
     * Допустимый формат: локальная часть, домен и зона из букв (name@domain.ru).
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || ! preg_match('/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/', $value)) {
            $fail('Поле «:attribute» должно быть в формате name@domain.ru.');
        }
    }
}
