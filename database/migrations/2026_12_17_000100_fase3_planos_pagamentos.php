<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Fase 3 — planos com vencimento, pagamentos (Mercado Pago), estatísticas por dia e campanhas de e-mail.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', function (Blueprint $t) {
            $t->timestamp('plan_expires_at')->nullable()->after('plan');   // null = sem vencimento (cortesia)
            $t->string('plan_period', 10)->nullable()->after('plan_expires_at'); // mensal | anual
            $t->timestamp('plan_reminded_at')->nullable()->after('plan_period');
        });
        DB::table('organizations')->where('plan', 'business')->update(['plan' => 'loja']);

        Schema::table('users', function (Blueprint $t) {
            $t->timestamp('marketing_opt_out_at')->nullable()->after('timezone');
        });

        Schema::create('payments', function (Blueprint $t) {
            $t->id();
            $t->uuid('uuid')->unique();
            $t->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $t->string('plan', 20);
            $t->string('period', 10);
            $t->decimal('amount', 10, 2);
            $t->string('status', 20)->default('pendente'); // pendente | aprovado | recusado | cancelado | estornado
            $t->string('provider', 20)->default('mercadopago');
            $t->string('mp_preference_id')->nullable();
            $t->string('mp_payment_id')->nullable()->index();
            $t->string('method', 30)->nullable();
            $t->timestamp('paid_at')->nullable();
            $t->timestamp('applied_at')->nullable(); // quando o plano foi liberado (evita liberar duas vezes)
            $t->json('details')->nullable();
            $t->timestamps();
        });

        Schema::create('page_daily_stats', function (Blueprint $t) {
            $t->id();
            $t->foreignId('page_id')->constrained()->cascadeOnDelete();
            $t->date('day');
            $t->unsignedInteger('views')->default(0);
            $t->unsignedInteger('clicks')->default(0);
            $t->unique(['page_id', 'day']);
        });

        Schema::create('campaigns', function (Blueprint $t) {
            $t->id();
            $t->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $t->string('subject', 150);
            $t->text('body');
            $t->string('audience', 20)->default('todos'); // todos | gratis | pagantes | start | pro | loja
            $t->string('status', 20)->default('rascunho'); // rascunho | enviando | enviada
            $t->unsignedInteger('recipients')->default(0);
            $t->unsignedInteger('sent')->default(0);
            $t->timestamp('sent_at')->nullable();
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('campaigns');
        Schema::dropIfExists('page_daily_stats');
        Schema::dropIfExists('payments');
        Schema::table('users', fn (Blueprint $t) => $t->dropColumn('marketing_opt_out_at'));
        Schema::table('organizations', fn (Blueprint $t) => $t->dropColumn(['plan_expires_at', 'plan_period', 'plan_reminded_at']));
    }
};
