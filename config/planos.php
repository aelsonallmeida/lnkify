<?php

/*
| Planos do LNKIFY. Os PREÇOS e os NOMES podem ser alterados pelo administrador em
| Plataforma → Configurações → Planos (ficam salvos no banco e sobrepõem estes valores).
| "recursos" liga/desliga funções; "lista" é o texto mostrado ao cliente.
| Anual padrão = 10× o mensal (2 meses grátis).
*/

return [
    'tolerancia_dias' => 3,      // dias após o vencimento antes de voltar ao Grátis
    'lembrete_dias' => 3,        // aviso por e-mail X dias antes de vencer

    'lista' => [
        'free' => [
            'nome' => 'Grátis', 'mensal' => 0, 'anual' => 0, 'destaque' => false,
            'descricao' => 'Para começar agora.',
            'recursos' => [],
            'lista' => ['Página com até 50 botões', 'Cartão de visitas instalável', 'Temas e modelos grátis (claro e escuro)', 'Redes sociais e canais', 'Visitas e cliques (total)', 'Figurinhas básicas', 'Marca LNKIFY no rodapé'],
        ],
        'start' => [
            'nome' => 'Start', 'mensal' => 9.90, 'anual' => 99.00, 'destaque' => false,
            'descricao' => 'Sua marca em primeiro lugar.',
            'recursos' => ['temas_pro', 'sem_marca', 'figurinhas_pro'],
            'lista' => ['Tudo do Grátis', 'Todos os temas e modelos de cartão Pro', 'Sem a marca LNKIFY', 'Todas as figurinhas para destaques'],
        ],
        'pro' => [
            'nome' => 'Pro', 'mensal' => 19.90, 'anual' => 199.00, 'destaque' => true,
            'descricao' => 'Para quem vive do digital.',
            'recursos' => ['temas_pro', 'sem_marca', 'figurinhas_pro', 'verificado', 'estatisticas'],
            'lista' => ['Tudo do Start', 'Selo de verificado', 'Estatísticas por dia (90 dias)', 'Prioridade no suporte'],
        ],
        'loja' => [
            'nome' => 'Loja', 'mensal' => 29.90, 'anual' => 299.00, 'destaque' => false,
            'descricao' => 'Venda direto pela sua página.',
            'recursos' => ['temas_pro', 'sem_marca', 'figurinhas_pro', 'verificado', 'estatisticas', 'loja', 'cartoes_equipe'],
            'lista' => ['Tudo do Pro', 'Até 10 cartões (um para cada pessoa da equipe)', 'Lojinha com checkout Mercado Pago (em breve)', 'Dinheiro direto na sua conta', '0% de comissão LNKIFY'],
        ],
    ],
];
