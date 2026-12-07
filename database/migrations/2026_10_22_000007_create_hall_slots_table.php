<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('hall_slots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('training_type_id')->constrained()->cascadeOnDelete();
            $table->date('date');
            $table->time('starts_at');
            $table->time('ends_at');
            $table->unsignedSmallInteger('capacity');
            $table->timestamps();

            $table->unique(['training_type_id', 'date', 'starts_at']);
            $table->index(['date', 'starts_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hall_slots');
    }
};
