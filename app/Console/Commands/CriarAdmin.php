<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Support\Tenancy;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

/** Cria (ou promove) o administrador master da plataforma. */
class CriarAdmin extends Command
{
    protected $signature = 'lnkify:criar-admin {--nome=} {--email=} {--senha=}';

    protected $description = 'Cria o administrador master (super admin) da plataforma';

    public function handle(Tenancy $tenancy): int
    {
        $nome = $this->option('nome') ?: $this->ask('Nome completo');
        $email = strtolower((string) ($this->option('email') ?: $this->ask('E-mail')));

        if ($existente = User::where('email', $email)->first()) {
            $existente->forceFill(['is_super_admin' => true, 'email_verified_at' => $existente->email_verified_at ?? now()])->save();
            $this->info("Usuário {$email} promovido a administrador master.");

            return self::SUCCESS;
        }

        $senha = $this->option('senha') ?: $this->secret('Senha (mínimo 8 caracteres, com letras e números)');
        $v = Validator::make(compact('nome', 'email', 'senha'), [
            'nome' => ['required', 'max:255'], 'email' => ['required', 'email'], 'senha' => ['required', Password::min(8)->letters()->numbers()],
        ]);
        if ($v->fails()) {
            foreach ($v->errors()->all() as $e) {
                $this->error($e);
            }

            return self::FAILURE;
        }

        DB::transaction(function () use ($nome, $email, $senha, $tenancy) {
            $u = new User(['name' => $nome, 'email' => $email, 'password' => Hash::make($senha)]);
            $u->forceFill(['is_super_admin' => true, 'email_verified_at' => now()])->save();
            $org = $tenancy->createPersonal($u);
            $u->forceFill(['current_organization_id' => $org->id])->save();
        });
        $this->info("Administrador master {$email} criado.");

        return self::SUCCESS;
    }
}
