<?php

namespace App\Jobs;

use App\Mail\CampanhaEmail;
use App\Models\Campaign;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\Mail;
use Throwable;

/** Envia uma campanha em lotes. Na VPS roda na fila; com fila "sync" roda na hora. */
class EnviarCampanha implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable;

    public int $timeout = 3600;

    public function __construct(public int $campanhaId) {}

    public function handle(): void
    {
        $c = Campaign::find($this->campanhaId);
        if (! $c || $c->status === 'enviada') {
            return;
        }
        $enviados = 0;
        Campaign::destinatarios($c->audience)->orderBy('id')->chunkById(100, function ($usuarios) use ($c, &$enviados) {
            foreach ($usuarios as $u) {
                /** @var User $u */
                try {
                    Mail::to($u->email)->send(new CampanhaEmail($c, $u));
                    $enviados++;
                } catch (Throwable $e) {
                    report($e);
                }
            }
            $c->update(['sent' => $enviados]);
        });
        $c->update(['status' => 'enviada', 'sent' => $enviados, 'sent_at' => now()]);
    }
}
