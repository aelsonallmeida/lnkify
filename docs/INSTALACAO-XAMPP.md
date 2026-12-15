# Instalação no XAMPP (Windows) — para testar

O visual já vem compilado (`public/build`), então você **não** precisa do Node.
Se baixou pelo **GitHub** (Código → Baixar ZIP), as bibliotecas PHP (`vendor`) não vêm junto: instale o **Composer**
uma vez (https://getcomposer.org/Composer-Setup.exe — aponte para `C:\xampp\php\php.exe`) e rode `composer install`
no passo 5. Se usou o zip completo enviado na conversa, o `vendor` já está dentro e esse comando é dispensável.

## 1. Requisitos
- XAMPP com **PHP 8.2 ou mais novo** (o XAMPP atual já vem assim). Confira no painel do XAMPP → botão **Shell** → `php -v`.
- No arquivo `C:\xampp\php\php.ini`, confirme que estas linhas **não** começam com `;` (se começarem, apague o `;` e reinicie o Apache):
  `extension=pdo_mysql` · `extension=mbstring` · `extension=fileinfo` · `extension=intl` · `extension=zip` · `extension=openssl`

## 2. Copiar o projeto
Extraia o zip em `C:\xampp\htdocs\lnkify` (dentro dela deve haver `artisan`, `app`, `public`…).
O zip do GitHub cria uma pasta `lnkify-main`: renomeie para `lnkify`.

## 3. Criar o banco
No **phpMyAdmin** (http://localhost/phpmyadmin): **Novo** → nome `lnkify` → agrupamento `utf8mb4_unicode_ci` → **Criar**.

## 4. Configurar
Na pasta do projeto, copie `.env.example` para `.env` e abra o `.env` no Bloco de Notas. Confira:
```
DB_HOST=127.0.0.1
DB_DATABASE=lnkify
DB_USERNAME=root
DB_PASSWORD=
```
(No XAMPP o usuário padrão é `root`, sem senha.)

## 5. Instalar (uma vez)
Painel do XAMPP → **Shell**, e digite:
```
cd C:\xampp\htdocs\lnkify
composer install --no-dev
php artisan key:generate
php artisan migrate
php artisan lnkify:criar-admin
```
O último comando pede nome, e-mail e senha do **administrador master**.

## 6. Abrir
No mesmo Shell:
```
php artisan serve
```
Acesse **http://127.0.0.1:8000**. Para parar, `Ctrl + C`. (Deixe o MySQL do XAMPP ligado.)

## E-mails no XAMPP
Por padrão, os e-mails (confirmação, recuperação de senha, convites) **não são enviados de verdade**: ficam gravados em
`storage\logs\laravel.log`. Abra esse arquivo e copie o link do e-mail para o navegador.
Para enviar de verdade, preencha `MAIL_MAILER=smtp` e os dados do seu provedor no `.env`.

## Problemas comuns
- **"could not find driver"** → falta `extension=pdo_mysql` no `php.ini`.
- **Tela branca ou erro 500** → veja `storage\logs\laravel.log`.
- **"Vite manifest not found"** → a pasta `public\build` não foi copiada; extraia o zip de novo.
