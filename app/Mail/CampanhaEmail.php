<?php

namespace App\Mail;

use App\Models\Campaign;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Headers;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;

/** E-mail de campanha, com link de descadastro (LGPD) e cabeçalho List-Unsubscribe. */
class CampanhaEmail extends Mailable
{
    use Queueable;

    public string $descadastro;

    public function __construct(public Campaign $campanha, public User $usuario)
    {
        $this->descadastro = URL::signedRoute('campaigns.unsubscribe', ['user' => $usuario->id]);
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: $this->campanha->subject);
    }

    public function headers(): Headers
    {
        return new Headers(text: ['List-Unsubscribe' => '<'.$this->descadastro.'>']);
    }

    public function content(): Content
    {
        $texto = str_replace(['{nome}', '{primeiro_nome}'], [$this->usuario->name, strtok($this->usuario->name, ' ')], $this->campanha->body);

        return new Content(markdown: 'emails.campanha', with: [
            'conteudo' => Str::markdown($texto, ['html_input' => 'escape', 'allow_unsafe_links' => false]),
            'descadastro' => $this->descadastro,
        ]);
    }
}
