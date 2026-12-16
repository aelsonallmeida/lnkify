<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Fase 5 — visual premium da Lnkify Page: foto de capa, cor própria e imagem nos botões. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pages', function (Blueprint $t) {
            $t->string('cover_path')->nullable()->after('avatar_path');
            $t->string('accent', 7)->nullable()->after('mode');
        });
        Schema::table('page_links', function (Blueprint $t) {
            $t->string('image_path')->nullable()->after('icon');
        });
    }

    public function down(): void
    {
        Schema::table('page_links', fn (Blueprint $t) => $t->dropColumn('image_path'));
        Schema::table('pages', fn (Blueprint $t) => $t->dropColumn(['cover_path', 'accent']));
    }
};
