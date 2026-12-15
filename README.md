# LNKIFY

Plataforma SaaS de presença digital: página de links, mini sites, formulários, CRM e vendas — multi-tenant, com painel master.
*Sua identidade digital em um só lugar.* — **lnkify.app**

**Fase atual: 1 — Fundação** (identidade visual, banco, autenticação, organizações e equipes, auditoria, painel master).
Relatório da fase: [`docs/FASE-1.md`](docs/FASE-1.md) · Arquitetura: [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md)

## Tecnologias
- **Back-end:** PHP 8.2+ · Laravel 12 · MySQL 8 / MariaDB 10.6+ · Redis (produção)
- **Front-end:** React 19 + TypeScript · Inertia.js · Tailwind CSS 4 · componentes Radix (padrão shadcn/ui)
- **Produção:** Docker Compose (PHP-FPM, Caddy com HTTPS automático, MySQL, Redis, fila e agendador)

## Como rodar
- **No seu computador (XAMPP, Windows):** [`docs/INSTALACAO-XAMPP.md`](docs/INSTALACAO-XAMPP.md)
- **No VPS (produção):** [`docs/INSTALACAO-VPS.md`](docs/INSTALACAO-VPS.md)

## Para desenvolvedores
```bash
composer install && npm install
cp .env.example .env && php artisan key:generate
php artisan migrate
php artisan lnkify:criar-admin
composer dev            # servidor + fila + Vite com recarga automática
php artisan test        # 58 testes (SQLite em memória)
./vendor/bin/pint       # padrão de código PHP
npx tsc --noEmit && npx eslint resources/js
```
