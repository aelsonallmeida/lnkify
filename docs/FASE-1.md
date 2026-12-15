# Relatório — Fase 1: Fundação

## Funcionalidades implementadas
**Autenticação**
- Cadastro, login, saída, "manter conectado"
- Confirmação de e-mail (o painel só libera depois de confirmar)
- Recuperação e redefinição de senha por e-mail
- Troca de senha; perfil (nome e e-mail — trocar o e-mail exige confirmar de novo); exclusão da conta com senha
- **Aparelhos conectados:** lista de sessões, encerrar uma ou todas as outras (com senha)
- Bloqueio por tentativas: 5 por e-mail + IP e 20 por IP em 15 minutos
- Conta suspensa: desconectada na hora e avisada ao tentar entrar
- Senha forte (letras e números; em produção, também recusa senhas vazadas)

**Multi-tenant, equipes e permissões**
- Espaço pessoal criado no cadastro; criar organizações (limite configurável, padrão 3); trocar pelo seletor no menu
- Convites por e-mail com papel, validade de 7 dias, cancelamento; aceite com a conta do e-mail convidado
- Papéis Proprietário, Administrador, Editor e Leitor, com permissões no banco
- Alterar papel, remover membro, sair da organização (com as regras de nível)
- Isolamento: nenhum cliente vê ou altera dados de outro, nem trocando IDs na URL

**Auditoria e notificações**
- Registro de auditoria da organização, com filtros, e auditoria global para o master
- Notificações no sino (boas-vindas, convite, papel alterado, removido, convite aceito, conta reativada) e página de notificações

**Administração master**
- Indicadores reais: usuários, novos, ativos, suspensos, organizações, e-mails não confirmados, logins e tentativas recusadas do dia
- Gráfico de cadastros dos últimos 14 dias
- Usuários: busca, filtro, **suspender e reativar com justificativa obrigatória** (vai para a auditoria)
- Comando `php artisan lnkify:criar-admin`

**Identidade visual e design system**
- Marca LNKIFY: monograma "LF" em itálico (L azul → ciano, F violeta), slogan "Sua identidade digital em um só lugar." e "Conecte. Apresente. Cresça.", tipografia Inter (arquivo local, sem depender do Google)
- Tema **claro e escuro** (com "seguir o sistema"), sem piscar na abertura
- Componentes: cartões de indicador, estados vazios, cabeçalho de página, paginação, avisos de sucesso/erro em todas as ações,
  seletor de organização, sino de notificações, menu lateral recolhível, breadcrumbs, janelas modais
- Mobile-first; páginas de erro (403, 404, 419, 429, 500) no visual do sistema
- Tudo em português do Brasil, inclusive e-mails e mensagens de validação

## Arquivos criados ou alterados
- **Back-end:** `app/Models/*` (7 modelos + trait de isolamento), `app/Support/{Tenancy,Audit}.php`, `app/Http/Middleware/*` (5 novos),
  `app/Http/Controllers/{Dashboard,Notification}Controller.php`, `Organizacao/*` (4), `Admin/AdminController.php`, `Settings/SessionController.php`,
  `app/Listeners/AuthAuditSubscriber.php`, `app/Notifications/*` (2), `app/Console/Commands/CriarAdmin.php`, `bootstrap/app.php`, `routes/*.php`, `lang/pt_BR/*`
- **Banco:** `database/migrations/2026_12_15_000100_fase1_fundacao.php` e tabela de notificações
- **Front-end:** 14 telas novas em `resources/js/pages`, 12 componentes novos, todas as telas do kit traduzidas e redesenhadas, `resources/css/app.css`
- **Produção:** `docker/*`, `docker-compose.yml`, `.env.producao.exemplo`
- **Documentação:** `README.md`, `docs/ARQUITETURA.md`, `docs/INSTALACAO-XAMPP.md`, `docs/INSTALACAO-VPS.md`

## Banco de dados
Novas tabelas: `organizations`, `organization_user`, `roles`, `permissions`, `permission_role`, `invitations`, `audit_logs`,
`system_settings`, `notifications`. Novas colunas em `users`: `is_super_admin`, `suspended_at`, `suspended_reason`,
`current_organization_id`, `timezone`, `last_login_at`, `last_login_ip`. A migração desfaz tudo com `migrate:rollback` (testado).

## Testes executados
- **58 testes automatizados, 323 verificações — todos passando, em SQLite e em MySQL/MariaDB.**
  Cobrem: cadastro, login, senha, e-mail, perfil, exclusão de conta, organizações, troca, limite, convites (hash do token,
  e-mail errado, expirado, cancelado, reutilização), **isolamento entre organizações**, papéis e permissões, suspensão,
  bloqueio por tentativas, auditoria, notificações, sessões, cabeçalhos de segurança e dados sensíveis fora do navegador.
- **Teste no navegador (Chrome), de ponta a ponta:** cadastro no celular em tema escuro → link de confirmação do e-mail →
  painel; login no computador em tema claro → criar organização → convidar → seletor de organizações; segunda pessoa abre o
  convite, cria a conta e entra na equipe como Editor; painel master, usuários, auditoria, sessões e página 404. **Nenhum erro de JavaScript.**
- **Modo de produção:** CSP com nonce ativa e todas as telas funcionando sem bloqueio.
- Verificação de tipos (TypeScript), ESLint e padrão de código PHP (Pint) sem pendências.
- Envio sem token CSRF recusado (419).

## Problemas identificados e corrigidos durante a fase
1. **Falha de isolamento (grave, corrigida):** o escopo de organização era aplicado depois de buscar o registro pela URL;
   dava para cancelar o convite de outra organização trocando o número. Corrigido na ordem dos middlewares, com checagem extra
   no controlador e teste automatizado.
2. Excluir a conta falhava por uma restrição do banco (o registro de "saiu" apontava para a organização recém-apagada). Corrigido.
3. A caixa "manter conectado" do kit não funcionava. Corrigida.
4. O passo "revisar perfil" aparecia como feito só por entrar no sistema. Agora conta apenas quando o perfil é salvo.

## Limitações conhecidas (honestas)
- **Docker/VPS não foi executado** no ambiente de desenvolvimento (sem Docker em funcionamento). Os arquivos estão prontos e revisados.
- Login com Google ficou para a fase de **Integrações** (exige credenciais do Google Cloud).
- E-mails são enviados na hora (não em fila), para funcionarem também no XAMPP sem um processo de fila rodando.
- Transferência de propriedade da organização ainda não existe (o dono não pode sair nem ser removido).
- O site institucional é uma página provisória; o completo é a Fase 2.

## Próxima fase
**Fase 2 — Site institucional, dashboard e estrutura de páginas:** landing page comercial completa (hero, demonstração,
recursos, planos, perguntas frequentes), páginas públicas de cada cliente com URL própria e a base de dados de páginas,
versões e blocos que o editor visual (Fase 3) vai usar.
