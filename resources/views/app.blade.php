<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title inertia>{{ config('app.name', 'FORMA') }}</title>
    <meta name="description" content="FORMA — спортивный клуб: бронирование тренировок, занятия с тренером и свободные тренировки в зале.">
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    @inertiaHead
</head>
<body class="min-h-screen bg-[#f3f5f2] text-zinc-900 antialiased">
    @inertia
</body>
</html>
