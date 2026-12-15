<?php

namespace App\Notifications;

use App\Models\Invitation;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** E-mail de convite para entrar numa organização (o link leva o token em texto; no banco fica só o hash). */
class ConviteOrganizacao extends Notification
{
    public function __construct(public Invitation $convite, public string $token, public string $remetente) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $org = $this->convite->organization()->withoutGlobalScopes()->first();

        return (new MailMessage)
            ->subject("Convite para {$org->name} — ".config('app.name'))
            ->greeting('Olá!')
            ->line("{$this->remetente} convidou você para fazer parte de **{$org->name}** como **{$this->convite->role->name}**.")
            ->action('Aceitar convite', route('invitations.show', $this->token))
            ->line('O convite vale até '.$this->convite->expires_at->timezone(config('app.timezone'))->format('d/m/Y \à\s H:i').'.')
            ->line('Se você não esperava este convite, pode ignorar este e-mail.');
    }
}
