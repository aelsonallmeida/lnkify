<?php

namespace App\Notifications;

use Illuminate\Notifications\Notification;

/** Notificação simples exibida no sino do painel. */
class AvisoSistema extends Notification
{
    public function __construct(public string $titulo, public string $texto = '', public ?string $link = null, public string $icone = 'bell') {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return ['titulo' => $this->titulo, 'texto' => $this->texto, 'link' => $this->link, 'icone' => $this->icone];
    }
}
