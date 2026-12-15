<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Fase 2 (parte 1) — Lnkify Page: a página pública de cada organização e os seus botões.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pages', function (Blueprint $t) {
            $t->id();
            $t->foreignId('organization_id')->unique()->constrained()->cascadeOnDelete();
            $t->string('slug', 40)->unique();
            $t->string('title', 80);
            $t->string('subtitle', 80)->nullable();
            $t->string('bio', 300)->nullable();
            $t->string('avatar_path')->nullable();
            $t->string('theme', 30)->default('lnkify');
            $t->string('mode', 10)->default('auto'); // auto | claro | escuro
            $t->json('socials')->nullable();
            $t->boolean('published')->default(true);
            $t->unsignedBigInteger('views')->default(0);
            $t->timestamps();
        });

        Schema::create('page_links', function (Blueprint $t) {
            $t->id();
            $t->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $t->foreignId('page_id')->constrained()->cascadeOnDelete();
            $t->string('type', 15)->default('link'); // link | whatsapp | email | telefone
            $t->string('label', 60);
            $t->string('value', 500); // o que o cliente digitou (URL, número, e-mail)
            $t->string('url', 600);   // destino final já montado e validado
            $t->string('icon', 20)->default('link');
            $t->boolean('highlight')->default(false);
            $t->boolean('active')->default(true);
            $t->unsignedInteger('position')->default(0);
            $t->unsignedBigInteger('clicks')->default(0);
            $t->timestamps();
            $t->index(['page_id', 'position']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('page_links');
        Schema::dropIfExists('pages');
    }
};
