<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

/** Contadores diários da Lnkify Page (visitas e cliques por dia). */
class Estatisticas
{
    public static function registrar(int $pageId, string $campo): void
    {
        if (! in_array($campo, ['views', 'clicks'], true)) {
            return;
        }
        $hoje = now()->toDateString();
        DB::table('page_daily_stats')->insertOrIgnore(['page_id' => $pageId, 'day' => $hoje, 'views' => 0, 'clicks' => 0]);
        DB::table('page_daily_stats')->where('page_id', $pageId)->where('day', $hoje)->increment($campo);
    }
}
