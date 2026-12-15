# Arquitetura

## Visão geral
Monólito modular em **Laravel 12** com front-end **React + TypeScript** renderizado via **Inertia.js**
(sem API pública separada nesta fase: o servidor entrega os dados de cada tela; a API versionada entra com as integrações).

```
Navegador (React/Inertia) ──► Caddy (HTTPS) ──► PHP-FPM (Laravel) ──► MySQL
                                                     │                 Redis (cache/fila)
                                                     └──► Fila (queue) · Agendador (scheduler)
```

## Multi-tenant (isolamento entre clientes)
- **Organização** = cliente (tenant). Todo usuário tem um **espaço pessoal** criado no cadastro e pode criar outras organizações ou ser convidado.
- A organização atual fica em `users.current_organization_id` e é validada **a cada requisição** (`SetCurrentOrganization`):
  se o usuário não pertence mais a ela, o sistema volta para uma organização válida.
- Dados de cliente usam o trait **`BelongsToOrganization`**: escopo global que filtra pela organização atual e preenche
  `organization_id` ao criar. Esse escopo é aplicado **antes** de o registro ser buscado pela URL (prioridade de middleware),
  e os controladores ainda conferem o `organization_id` (defesa em profundidade). Testado em `IsolamentoEPermissoesTest`.
- Banco único com coluna `organization_id` + índices: escala para milhares de clientes sem operações por cliente.

## Papéis e permissões
Tabelas `roles`, `permissions`, `permission_role`; o vínculo usuário↔organização (`organization_user`) guarda o papel.

| Papel | Nível | Pode |
|---|---|---|
| Proprietário | 100 | Tudo, inclusive financeiro e excluir a organização |
| Administrador | 80 | Equipe, configurações, auditoria e conteúdo |
| Editor | 50 | Criar, editar e publicar conteúdo |
| Leitor | 10 | Ver conteúdo e equipe |

Regra: ninguém gerencia, convida ou promove alguém para um nível **igual ou acima** do próprio. Rotas usam `->middleware('permissao:members.invite')`.

## Segurança
- Senhas com bcrypt (`password_hash`), mínimo 8 caracteres com letras e números; em produção também recusa senhas de vazamentos conhecidos.
- Consultas sempre com Prepared Statements (Eloquent/PDO); saída escapada pelo React (proteção contra XSS).
- CSRF em todos os formulários; cookies `HttpOnly`, `SameSite=Lax`, `Secure` em HTTPS.
- Limites: login 5 tentativas por e-mail+IP e 20 por IP em 15 min; cadastro 10/h por IP; recuperação de senha 5/min; convites 50/h.
- Tokens de convite guardados só como **hash** (HMAC-SHA256); o link do e-mail leva o token, o banco não.
- Cabeçalhos: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`; em produção,
  **CSP com nonce** (só scripts do próprio site) e HSTS.
- Suspensão de conta: desconecta em todos os aparelhos na hora; exige justificativa; tudo vai para a auditoria.
- Auditoria (`audit_logs`): logins, falhas (e-mail mascarado), bloqueios, alterações de conta, equipe, organização e ações do admin.

## Estrutura de pastas
```
app/
  Console/Commands/      lnkify:criar-admin
  Http/Controllers/      Auth, Settings (conta), Organizacao (equipe, convites, auditoria), Admin (painel master)
  Http/Middleware/       SecurityHeaders, EnsureAccountActive, SetCurrentOrganization, RequirePermission, EnsureSuperAdmin
  Listeners/             AuthAuditSubscriber (eventos de login → auditoria)
  Models/ (+Concerns/)   User, Organization, Membership, Role, Permission, Invitation, AuditLog, SystemSetting
  Notifications/         ConviteOrganizacao (e-mail), AvisoSistema (sino do painel)
  Support/               Tenancy (organização atual), Audit (registro)
database/migrations/     esquema completo, com papéis e permissões semeados
lang/pt_BR/              mensagens em português
resources/js/
  components/            design system (StatCard, EmptyState, PageHeader, OrgSwitcher, NotificationBell, FlashToaster…)
  pages/                 telas (painel, organizacao/*, admin/*, settings/*, auth/*)
  css/app.css            tokens de cor (claro/escuro), tipografia Inter, gradiente da marca
docker/ + docker-compose.yml   produção no VPS
tests/Feature/Fase1/     testes de isolamento, permissões, convites, segurança e admin
```

## Banco de dados (Fase 1)
`users` (+ super admin, suspensão, organização atual, último login) · `organizations` (slug único, dono, plano, suspensão, exclusão lógica)
· `organization_user` · `roles` · `permissions` · `permission_role` · `invitations` · `audit_logs` · `system_settings`
· `notifications` · `sessions` · `password_reset_tokens` · `jobs` · `cache`.
As tabelas das próximas fases (páginas, blocos, temas, domínios, produtos, CRM, planos, pagamentos…) entram com suas fases, sempre com `organization_id`.
