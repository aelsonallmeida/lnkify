<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/*
 * Fase 1 — fundação multi-tenant.
 * Organizações, membros com papéis, permissões, convites, auditoria e configurações do sistema.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $t) {
            $t->boolean('is_super_admin')->default(false)->after('password');
            $t->timestamp('suspended_at')->nullable()->after('is_super_admin');
            $t->string('suspended_reason', 500)->nullable()->after('suspended_at');
            $t->unsignedBigInteger('current_organization_id')->nullable()->after('suspended_reason');
            $t->string('timezone', 64)->default('America/Sao_Paulo')->after('current_organization_id');
            $t->timestamp('last_login_at')->nullable();
            $t->string('last_login_ip', 45)->nullable();
            $t->index('suspended_at');
        });

        Schema::create('organizations', function (Blueprint $t) {
            $t->id();
            $t->string('name', 120);
            $t->string('slug', 80)->unique();
            $t->foreignId('owner_id')->constrained('users')->restrictOnDelete();
            $t->boolean('personal')->default(false);
            $t->string('plan', 30)->default('free');
            $t->timestamp('suspended_at')->nullable();
            $t->string('suspended_reason', 500)->nullable();
            $t->timestamps();
            $t->softDeletes();
        });

        Schema::table('users', function (Blueprint $t) {
            $t->foreign('current_organization_id')->references('id')->on('organizations')->nullOnDelete();
        });

        Schema::create('roles', function (Blueprint $t) {
            $t->id();
            $t->string('slug', 30)->unique();
            $t->string('name', 60);
            $t->string('description', 255);
            $t->unsignedSmallInteger('level');           // maior = mais poder (owner 100)
        });

        Schema::create('permissions', function (Blueprint $t) {
            $t->id();
            $t->string('slug', 60)->unique();
            $t->string('name', 120);
            $t->string('group', 40);
        });

        Schema::create('permission_role', function (Blueprint $t) {
            $t->foreignId('role_id')->constrained()->cascadeOnDelete();
            $t->foreignId('permission_id')->constrained()->cascadeOnDelete();
            $t->primary(['role_id', 'permission_id']);
        });

        Schema::create('organization_user', function (Blueprint $t) {
            $t->id();
            $t->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->foreignId('role_id')->constrained()->restrictOnDelete();
            $t->timestamps();
            $t->unique(['organization_id', 'user_id']);
        });

        Schema::create('invitations', function (Blueprint $t) {
            $t->id();
            $t->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $t->string('email');
            $t->foreignId('role_id')->constrained()->restrictOnDelete();
            $t->string('token_hash', 64)->unique();
            $t->foreignId('invited_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamp('expires_at');
            $t->timestamp('accepted_at')->nullable();
            $t->timestamps();
            $t->index(['organization_id', 'email']);
        });

        Schema::create('audit_logs', function (Blueprint $t) {
            $t->id();
            $t->foreignId('organization_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $t->string('action', 80);
            $t->string('subject_type', 80)->nullable();
            $t->unsignedBigInteger('subject_id')->nullable();
            $t->json('meta')->nullable();
            $t->string('ip', 45)->nullable();
            $t->string('user_agent', 255)->nullable();
            $t->timestamp('created_at')->useCurrent();
            $t->index(['organization_id', 'created_at']);
            $t->index(['user_id', 'created_at']);
            $t->index('action');
        });

        Schema::create('system_settings', function (Blueprint $t) {
            $t->string('key', 80)->primary();
            $t->json('value')->nullable();
            $t->timestamps();
        });

        $this->semearPapeis();
    }

    /** Papéis e permissões padrão (dados estruturais, não fictícios). */
    private function semearPapeis(): void
    {
        $perms = [
            ['organization.update', 'Editar dados da organização', 'Organização'],
            ['organization.delete', 'Excluir a organização', 'Organização'],
            ['members.view', 'Ver membros', 'Equipe'],
            ['members.invite', 'Convidar membros', 'Equipe'],
            ['members.update', 'Alterar papel de membros', 'Equipe'],
            ['members.remove', 'Remover membros', 'Equipe'],
            ['audit.view', 'Ver registro de auditoria', 'Segurança'],
            ['content.view', 'Ver páginas e conteúdos', 'Conteúdo'],
            ['content.edit', 'Criar e editar conteúdos', 'Conteúdo'],
            ['content.publish', 'Publicar conteúdos', 'Conteúdo'],
            ['billing.manage', 'Gerenciar assinatura e pagamentos', 'Financeiro'],
        ];
        foreach ($perms as [$slug, $name, $group]) {
            DB::table('permissions')->insert(compact('slug', 'name', 'group'));
        }

        $roles = [
            ['owner', 'Proprietário', 'Controle total, inclusive financeiro e exclusão da organização.', 100, '*'],
            ['admin', 'Administrador', 'Gerencia equipe, conteúdos e configurações. Não exclui a organização.', 80,
                ['organization.update', 'members.view', 'members.invite', 'members.update', 'members.remove', 'audit.view', 'content.view', 'content.edit', 'content.publish']],
            ['editor', 'Editor', 'Cria, edita e publica conteúdos.', 50, ['members.view', 'content.view', 'content.edit', 'content.publish']],
            ['viewer', 'Leitor', 'Apenas visualiza conteúdos e estatísticas.', 10, ['members.view', 'content.view']],
        ];
        $todas = DB::table('permissions')->pluck('id', 'slug');
        foreach ($roles as [$slug, $name, $description, $level, $lista]) {
            $rid = DB::table('roles')->insertGetId(compact('slug', 'name', 'description', 'level'));
            $ids = $lista === '*' ? $todas->values() : collect($lista)->map(fn ($s) => $todas[$s]);
            foreach ($ids as $pid) {
                DB::table('permission_role')->insert(['role_id' => $rid, 'permission_id' => $pid]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('users', fn (Blueprint $t) => $t->dropForeign(['current_organization_id']));
        Schema::dropIfExists('system_settings');
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('invitations');
        Schema::dropIfExists('organization_user');
        Schema::dropIfExists('permission_role');
        Schema::dropIfExists('permissions');
        Schema::dropIfExists('roles');
        Schema::dropIfExists('organizations');
        Schema::table('users', fn (Blueprint $t) => $t->dropColumn(['is_super_admin', 'suspended_at', 'suspended_reason', 'current_organization_id', 'timezone', 'last_login_at', 'last_login_ip']));
    }
};
