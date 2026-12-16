<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Fase 6 — identidade da marca e personalização completa (página e cartão). */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', function (Blueprint $t) {
            $t->json('brand')->nullable()->after('plan_reminded_at');
            $t->string('brand_logo_path')->nullable()->after('brand');
        });
        Schema::table('pages', function (Blueprint $t) {
            $t->json('custom')->nullable()->after('accent');
            $t->string('background_path')->nullable()->after('cover_path');
        });
        Schema::table('business_cards', function (Blueprint $t) {
            $t->json('custom')->nullable()->after('mode');
        });
    }

    public function down(): void
    {
        Schema::table('business_cards', fn (Blueprint $t) => $t->dropColumn('custom'));
        Schema::table('pages', fn (Blueprint $t) => $t->dropColumn(['custom', 'background_path']));
        Schema::table('organizations', fn (Blueprint $t) => $t->dropColumn(['brand', 'brand_logo_path']));
    }
};
