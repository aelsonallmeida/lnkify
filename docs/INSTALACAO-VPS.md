# Instalação no VPS (produção)

> ⚠️ Os arquivos Docker deste pacote foram escritos e revisados, mas **não foram executados** no ambiente de desenvolvimento
> (lá não havia Docker em funcionamento). Faça a primeira subida num VPS de teste antes de colocar clientes.

## Requisitos
- VPS Linux (Ubuntu 22.04/24.04), 2 GB de RAM ou mais
- Domínio apontando para o IP do VPS (registro **A** de `lnkify.app` e `www`)
- Docker e Docker Compose: `curl -fsSL https://get.docker.com | sh`

## Subir
```bash
git clone <seu-repositorio> lnkify && cd lnkify        # ou envie o zip e extraia
cp .env.producao.exemplo .env
nano .env                                               # domínio, senhas do banco, SMTP
docker compose run --rm app php artisan key:generate --show   # copie o valor para APP_KEY no .env
docker compose up -d --build
docker compose exec app php artisan migrate --force
docker compose exec app php artisan lnkify:criar-admin
docker compose exec app php artisan optimize
```
O Caddy emite o certificado HTTPS sozinho no primeiro acesso.

## Atualizar para uma nova versão
```bash
docker compose exec db sh -c 'mysqldump -u root -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' > backup-$(date +%F).sql   # sempre antes
git pull                                               # ou substitua os arquivos
docker compose up -d --build
docker compose exec app php artisan migrate --force
docker compose exec app php artisan optimize
```

## O que roda
| Serviço | Função |
|---|---|
| `web` | Caddy: HTTPS automático, arquivos estáticos, compressão |
| `app` | PHP-FPM 8.3 com OPcache |
| `queue` | Fila (e-mails e tarefas em segundo plano) |
| `scheduler` | Tarefas agendadas |
| `db` | MySQL 8.4 (dados no volume `mysql`) |
| `redis` | Cache e fila |

## Subdomínios automáticos (Fase 4)
Exigem DNS coringa (`*.lnkify.app`) e certificado coringa por desafio DNS no Caddy. Será configurado na Fase 4.
