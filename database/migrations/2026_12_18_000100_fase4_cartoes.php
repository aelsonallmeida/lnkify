<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Fase 4 — Cartão de visitas virtual (instalável na tela do celular) e contatos recebidos. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('business_cards', function (Blueprint $t) {
            $t->id();
            $t->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $t->string('slug', 40)->unique();
            $t->string('name', 80);
            $t->string('role', 80)->nullable();      // cargo
            $t->string('company', 80)->nullable();
            $t->string('about', 300)->nullable();
            $t->string('photo_path')->nullable();
            $t->string('logo_path')->nullable();
            $t->string('phone', 30)->nullable();
            $t->string('whatsapp', 30)->nullable();
            $t->string('email', 150)->nullable();
            $t->string('website', 300)->nullable();
            $t->string('address', 200)->nullable();
            $t->string('pix', 150)->nullable();
            $t->json('socials')->nullable();
            $t->string('template', 30)->default('executivo');
            $t->string('mode', 10)->default('auto');
            $t->boolean('lead_form')->default(true);
            $t->boolean('show_on_page')->default(true);
            $t->boolean('published')->default(true);
            $t->unsignedBigInteger('views')->default(0);
            $t->unsignedInteger('installs')->default(0);
            $t->unsignedInteger('saves')->default(0);
            $t->unsignedInteger('shares')->default(0);
            $t->timestamps();
        });

        Schema::create('card_leads', function (Blueprint $t) {
            $t->id();
            $t->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $t->foreignId('business_card_id')->constrained()->cascadeOnDelete();
            $t->string('name', 100);
            $t->string('phone', 30)->nullable();
            $t->string('email', 150)->nullable();
            $t->string('message', 500)->nullable();
            $t->boolean('read')->default(false);
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('card_leads');
        Schema::dropIfExists('business_cards');
    }
};
