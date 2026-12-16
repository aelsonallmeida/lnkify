# Fase 3 — Planos, Mercado Pago, e-mail, campanhas e figurinhas

## Planos (editáveis em Plataforma → Configurações → Planos e preços)
| Plano | Mensal | Anual | Libera |
|---|---|---|---|
| Grátis | R$ 0 | — | página, temas grátis, redes, contadores, figurinhas básicas, marca LNKIFY |
| Start | R$ 9,90 | R$ 99 | todos os temas Pro, sem marca LNKIFY, todas as figurinhas |
| Pro | R$ 19,90 | R$ 199 | + selo verificado, estatísticas por dia (90 dias) |
| Loja | R$ 29,90 | R$ 299 | + lojinha com checkout (módulo em construção) |

- **Experimente tudo**: o cliente testa temas e figurinhas Pro à vontade; ao **aplicar/baixar**, aparece a sugestão de plano.
- **Pagamento por período** (mensal/anual), Pix, cartão ou boleto pelo Checkout Pro do Mercado Pago.
- **Liberação na hora**: confirmação pelo webhook (site no ar) ou ao voltar do checkout / botão "Já paguei".
  O pagamento é sempre reconsultado na API do Mercado Pago e o valor é conferido antes de liberar.
- **Renovação**: os dias novos somam ao que resta. **Lembrete por e-mail 3 dias antes** de vencer.
- **Tolerância de 3 dias** após o vencimento; depois volta ao Grátis (nada é apagado). Ajuste em `config/planos.php`.
- Admin pode liberar plano manualmente (cortesia) em **Organizações**, com ou sem data de vencimento.

## Mercado Pago (Plataforma → Configurações → Mercado Pago)
1. mercadopago.com.br/developers → Suas integrações → Criar aplicação (Checkout Pro).
2. Cole Public Key e Access Token (para testar, use as credenciais de **teste**, que começam com `TEST-`).
3. Webhooks: cadastre a URL mostrada na tela (evento **Pagamentos**) e cole a assinatura secreta.
   No XAMPP o Mercado Pago não alcança seu computador: use o botão **Já paguei** na tela Assinatura.
Token e segredos ficam **criptografados** no banco (com a APP_KEY) e nunca voltam para a tela.

## E-mail (Plataforma → Configurações → E-mail)
SMTP de qualquer provedor (atalhos para Brevo, Gmail, Hostinger, Amazon SES) + botão de e-mail de teste.
Vale para recuperação de senha, confirmação, convites, avisos de plano e campanhas.

## Campanhas (Plataforma → Campanhas)
Rascunho → teste para você → enviar para: todos, Grátis, pagantes ou um plano. Personalização `{primeiro_nome}`.
Todo e-mail tem link de descadastro (LGPD) e cabeçalho List-Unsubscribe; quem saiu fica de fora sozinho.
Envio em segundo plano: na VPS é automático; no XAMPP rode `php artisan queue:work` em outro Shell.

## Outros
- **Figurinhas** (menu): capas para destaques do Instagram, 12 estilos (4 grátis) × 50 ícones, PNG 1080×1080.
- **Redes e canais**: Instagram, WhatsApp, canal do WhatsApp, TikTok, YouTube, Telegram, Kwai, Threads, Facebook,
  X, LinkedIn, Pinterest, Twitch, Discord, Spotify, site e e-mail.
- **Temas** ganhou atalho no menu.
- **Agendador**: `php artisan schedule:work` (XAMPP, opcional) — na VPS roda sozinho. Executa os lembretes e vencimentos.

## Atualizar
Copie os arquivos por cima (mantendo `.env` e o banco) e rode `php artisan migrate`.
