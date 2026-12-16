# Fase 4 — Cartão de visitas virtual (instalável)

## Para o cliente (Studio → Cartão de visitas)
- Dados: foto (vira o ícone do app), logo, nome, cargo, empresa, apresentação, WhatsApp, telefone, e-mail, site,
  endereço (abre no mapa), chave Pix (botão copiar) e redes. Tudo vira botão clicável.
- 10 modelos com claro/escuro — grátis: Executivo, Minimal, Lnkify, Comércio · Pro: Luxo, Neon, Criativo,
  Saúde & Beleza, Corporativo, Cristal. Testa todos; aplicar um Pro sugere o plano (como nos temas).
- Compartilhar: link `/c/endereco`, QR Code para baixar e imprimir, WhatsApp.
- Contatos recebidos ("Deixe seu contato"), com consentimento (LGPD), aviso no sino e exportação em planilha (CSV).
- Métricas: aberturas, instalações, contatos salvos na agenda, contatos recebidos.
- Plano Loja: até 10 cartões (um por pessoa da equipe). Demais planos: 1.

## Para quem recebe
- Abre o link (bio, QR, NFC, e-mail) → cartão em tela cheia.
- **Instalar na tela do celular** (app web/PWA): Android mostra "Instalar"; iPhone mostra o guia
  Compartilhar → Adicionar à Tela de Início. O ícone é a foto da pessoa e o cartão abre como app, até offline.
- **Salvar contato**: baixa um vCard (.vcf) com foto — vai direto para a agenda do iPhone/Android.
- Botão de QR/compartilhar: QR em tela cheia para mostrar pessoalmente, enviar, WhatsApp, copiar link.
- A Lnkify Page ganha o botão "Meu cartão de visitas" (pode desligar).

## Observação técnica
A instalação como app exige HTTPS (no XAMPP funciona em `127.0.0.1` no computador; no celular, só com o site no ar
na VPS). Cada cartão tem manifesto, ícones e service worker próprios (`/c/endereco/...`), por isso vários cartões
podem ser instalados no mesmo celular.
