<?php

namespace App\Console\Commands;

use App\Services\Assinaturas;
use Illuminate\Console\Command;

class VerificarPlanos extends Command
{
    protected $signature = 'lnkify:verificar-planos';

    protected $description = 'Envia lembretes de vencimento e devolve ao Grátis os planos vencidos (após a tolerância)';

    public function handle(Assinaturas $assinaturas): int
    {
        $r = $assinaturas->verificarVencimentos();
        $this->info("Lembretes enviados: {$r['lembrados']} · Planos encerrados: {$r['rebaixados']}");

        return self::SUCCESS;
    }
}
