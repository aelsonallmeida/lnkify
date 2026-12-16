<?php

use Illuminate\Support\Facades\Schedule;

/* Agendador (na VPS roda sozinho no contêiner "scheduler"; no XAMPP: php artisan schedule:work) */
Schedule::command('lnkify:verificar-planos')->hourly()->withoutOverlapping();
