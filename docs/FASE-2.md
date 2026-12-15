# Fase 2 (parte 1) — Lnkify Page, temas e novo site

## O que entrou
- **Minha página** (Lnkify Studio → menu "Minha página"): foto, nome, profissão, descrição, endereço
  (`lnkify.app/seunome`, com verificação na hora), botões (link, WhatsApp, e-mail, telefone — ícone automático,
  destaque com brilho, mostrar/esconder, ordenar), redes sociais, modo de cor e tema. Prévia ao vivo num celular,
  em claro e escuro; no celular, botão "Prévia".
- **Página pública** `/{endereco}`: feita para o celular, botões grandes (58px), modo automático/claro/escuro e
  botão para o visitante alternar. Conta visitas e cliques (robôs não contam). Metatags para prévia no WhatsApp.
- **10 temas** (`config/temas.php`): 4 grátis (Lnkify, Essencial, Oceano, Grafite) e 6 Pro (Aurora, Neon,
  Cristal, Ouro, Pôr do sol, Editorial). Tema Pro exige plano pago — conferido no servidor. Se o plano cair, a
  página volta sozinha a um tema grátis.
- **Planos**: `free`, `pro`, `business`. O admin muda em **Plataforma → Organizações** (a cobrança automática vem
  numa fase futura). Plano pago também remove o rodapé "Crie a sua Lnkify Page" e mostra o selo de verificado.
- **Cadastro com endereço**: o campo "lnkify.app/seunome" do site reserva o endereço e a página já nasce criada.
- **Novo site (abertura)**: hero com celulares mostrando temas reais, recursos, passo a passo, vitrine interativa
  de temas (claro/escuro), planos e chamada final. Slogan: "Sua presença digital em um só link."

## Segurança
- Destinos validados (só http/https, mailto, tel, wa.me); `javascript:` e afins recusados.
- Foto: só JPG/PNG/WebP até 2 MB, guardada fora da pasta pública e servida com `nosniff`.
- Botões e página isolados por organização (outro cliente recebe 404); Leitor vê, mas não edita.
- Endereços reservados (painel, admin, entrar…) não podem ser usados.

## Atualizar uma instalação existente
1. Substitua os arquivos (mantenha seu `.env` e `database/database.sqlite`).
2. `php artisan migrate`
