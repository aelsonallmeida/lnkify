<x-mail::message>
{!! $conteudo !!}

<x-mail::subcopy>
Você recebe este e-mail porque tem uma conta no {{ config('app.name') }}. [Não quero mais receber novidades]({{ $descadastro }})
</x-mail::subcopy>
</x-mail::message>
