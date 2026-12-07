<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('trainer_slots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trainer_id')->constrained()->cascadeOnDelete();
            $table->date('date');
            $table->time('starts_at');
            $table->time('ends_at');
            $table->timestamps();

            $table->unique(['trainer_id', 'date', 'starts_at']);
            $table->index(['date', 'starts_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('trainer_slots');
    }
};
