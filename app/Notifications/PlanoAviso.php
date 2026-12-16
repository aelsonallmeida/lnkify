<?php

namespace App\Notifications;

use App\Models\Organization;
use App\Support\Planos;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Carbon;

/** Avisos de assinatura: plano ativado, vencendo e expirado (sino + e-mail). */
class PlanoAviso extends Notification
{
    public function __construct(public string $tipo, public Organization $org, public ?Carbon $vence = null, public ?string $planoAnterior = null) {}

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    private function textos(): array
    {
        $plano = Planos::nome($this->planoAnterior ?? $this->org->plan);
        $data = $this->vence?->format('d/m/Y');

        return match ($this->tipo) {
            'ativado' => ["Plano {$plano} ativado!", "Pagamento confirmado. Seu plano vale até {$data}."],
            'vencendo' => ["Seu plano {$plano} vence em {$data}", 'Renove para não perder os temas e recursos pagos.'],
            default => ["Seu plano {$plano} terminou", 'Sua página voltou para o plano Grátis. Renove quando quiser — nada foi apagado.'],
        };
    }

    public function toArray(object $notifiable): array
    {
        [$titulo, $texto] = $this->textos();

        return ['titulo' => $titulo, 'texto' => $texto, 'link' => route('billing.index'), 'icone' => $this->tipo === 'ativado' ? 'sparkles' : 'bell'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        [$titulo, $texto] = $this->textos();

        return (new MailMessage)->subject($titulo)->greeting('Olá, '.strtok($notifiable->name, ' ').'!')->line($texto)
            ->action($this->tipo === 'ativado' ? 'Abrir minha página' : 'Renovar agora', $this->tipo === 'ativado' ? route('studio.page') : route('billing.index'));
    }
}
