<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class PhoneMask implements ValidationRule
{
    /**
     * Допустимый формат: +7(9XX)-XXX-XX-XX.
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || ! preg_match('/^\+7\(9\d{2}\)-\d{3}-\d{2}-\d{2}$/', $value)) {
            $fail('Поле «:attribute» должно быть в формате +7(9XX)-XXX-XX-XX.');
        }
    }
}
