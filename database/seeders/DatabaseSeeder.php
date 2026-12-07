<?php

namespace Database\Seeders;

use App\Models\HallHour;
use App\Models\Product;
use App\Models\Trainer;
use App\Models\TrainerCategory;
use App\Models\TrainingType;
use App\Models\User;
use App\Services\ScheduleService;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $keepEmails = ['admin@test.ru', 'maria@test.ru'];

        User::query()->whereNotIn('email', $keepEmails)->delete();
        Trainer::query()->whereNull('user_id')->delete();

        User::query()->updateOrCreate(
            ['email' => 'admin@test.ru'],
            [
                'name' => 'Администратор FORMA',
                'password' => '12345678',
                'role' => User::ROLE_ADMIN,
                'phone' => '+7(900)-000-00-01',
            ]
        );

        $trainerUser = User::query()->updateOrCreate(
            ['email' => 'maria@test.ru'],
            [
                'name' => 'Мария Соколова',
                'password' => '12345678',
                'role' => User::ROLE_TRAINER,
                'phone' => '+7(900)-111-22-44',
            ]
        );

        $categories = [
            ['name' => 'Начинающий инструктор', 'price_per_hour' => 1200, 'sort_order' => 1, 'description' => 'Молодые специалисты с профильным образованием и опытом от 2 лет.'],
            ['name' => 'Инструктор', 'price_per_hour' => 1800, 'sort_order' => 2, 'description' => 'Опытные тренеры с сертификатами и стабильными результатами клиентов.'],
            ['name' => 'Мастер-тренер', 'price_per_hour' => 2500, 'sort_order' => 3, 'description' => 'Тренеры с опытом более 10 лет, работают со спортсменами и реабилитацией.'],
            ['name' => 'Элитный тренер', 'price_per_hour' => 3500, 'sort_order' => 4, 'description' => 'Персональные тренировки с экспертами уровня сборных и премиум-клубов.'],
        ];

        foreach ($categories as $category) {
            TrainerCategory::query()->updateOrCreate(['name' => $category['name']], $category);
        }

        $trainerCategory = TrainerCategory::query()->where('name', 'Инструктор')->firstOrFail();

        $trainer = Trainer::query()->updateOrCreate(
            ['user_id' => $trainerUser->id],
            [
                'trainer_category_id' => $trainerCategory->id,
                'name' => 'Мария Соколова',
                'phone' => '+7(900)-111-22-44',
                'bio' => 'Специалист по пилатесу и стретчингу. Работает с осанкой, гибкостью и восстановлением после сидячей работы.',
                'experience_years' => 7,
                'is_active' => true,
            ]
        );

        $types = [
            ['name' => 'Свободная тренировка в зале', 'slug' => 'gym-free', 'price' => 500, 'capacity' => 30, 'is_trainer_based' => false, 'sort_order' => 1, 'description' => 'Самостоятельная тренировка на тренажёрах и свободных весах. В зале одновременно до 30 человек.'],
            ['name' => 'Пилатес', 'slug' => 'pilates', 'price' => 800, 'capacity' => 15, 'is_trainer_based' => false, 'sort_order' => 2, 'description' => 'Групповое занятие на укрепление центра тела, гибкость и осанку. До 15 участников.'],
            ['name' => 'Плавание', 'slug' => 'swimming', 'price' => 900, 'capacity' => 12, 'is_trainer_based' => false, 'sort_order' => 3, 'description' => 'Свободное плавание с дорожками по уровням подготовки. До 12 человек в бассейне.'],
            ['name' => 'Танцевальная группа', 'slug' => 'dance', 'price' => 700, 'capacity' => 20, 'is_trainer_based' => false, 'sort_order' => 4, 'description' => 'Групповые танцевальные тренировки: латина, хип-хоп и современная хореография. До 20 участников.'],
            ['name' => 'Индивидуальная тренировка с тренером', 'slug' => 'personal-training', 'price' => 0, 'capacity' => 1, 'is_trainer_based' => true, 'sort_order' => 5, 'description' => 'Персональная тренировка один на один. Стоимость зависит от категории тренера.'],
        ];

        foreach ($types as $type) {
            TrainingType::query()->updateOrCreate(['slug' => $type['slug']], $type);
        }

        $products = [
            ['name' => 'Изотоник 0,5 л', 'category' => 'Спортпит', 'price' => 250, 'stock' => 40, 'description' => 'Восстанавливает солевой баланс после тренировки.'],
            ['name' => 'Протеиновый батончик', 'category' => 'Спортпит', 'price' => 180, 'stock' => 60, 'description' => '20 г белка, без сахара.'],
            ['name' => 'Протеиновый коктейль (порция)', 'category' => 'Спортпит', 'price' => 350, 'stock' => 35, 'description' => 'Готовим на банане и молоке после занятия.'],
            ['name' => 'Аренда полотенца', 'category' => 'Аксессуары', 'price' => 100, 'stock' => 50, 'description' => 'Чистое махровое полотенце на время тренировки.'],
            ['name' => 'Аренда боксёрских перчаток', 'category' => 'Экипировка', 'price' => 350, 'stock' => 20, 'description' => 'Перчатки 10–16 унций, обрабатываются после каждого клиента.'],
            ['name' => 'Аренда кроссовок', 'category' => 'Экипировка', 'price' => 300, 'stock' => 15, 'description' => 'Сменная обувь для зала, размеры 36–46.'],
            ['name' => 'Бутылка для воды', 'category' => 'Аксессуары', 'price' => 450, 'stock' => 25, 'description' => 'Многоразовая бутылка FORMA, 750 мл.'],
        ];

        foreach ($products as $product) {
            Product::query()->updateOrCreate(['name' => $product['name']], $product);
        }

        HallHour::query()->delete();

        $hallHours = [
            [1, '08:00', '22:00'],
            [2, '08:00', '22:00'],
            [3, '08:00', '22:00'],
            [4, '08:00', '22:00'],
            [5, '08:00', '22:00'],
            [6, '09:00', '20:00'],
            [7, '10:00', '18:00'],
        ];

        foreach ($hallHours as [$weekday, $opens, $closes]) {
            HallHour::query()->create([
                'weekday' => $weekday,
                'opens_at' => $opens.':00',
                'closes_at' => $closes.':00',
                'is_active' => true,
            ]);
        }

        $trainer->availabilities()->delete();

        foreach ([[1, '10:00', '15:00'], [2, '10:00', '15:00'], [3, '10:00', '15:00'], [4, '10:00', '15:00'], [5, '10:00', '15:00'], [6, '10:00', '14:00']] as [$weekday, $starts, $ends]) {
            $trainer->availabilities()->create([
                'weekday' => $weekday,
                'starts_at' => $starts.':00',
                'ends_at' => $ends.':00',
                'is_active' => true,
            ]);
        }

        app(ScheduleService::class)->regenerateAll();

        $this->command?->info('Администратор: admin@test.ru / 12345678');
        $this->command?->info('Тренер: maria@test.ru / 12345678');
    }
}
