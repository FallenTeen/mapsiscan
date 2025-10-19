<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('institusis', function (Blueprint $table) {
            $table->dropColumn([
                'kategori_lomba',
                'nama_lomba',
                'lokasi_lomba'
            ]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('institusis', function (Blueprint $table) {
            $table->string('kategori_lomba')->nullable();
            $table->string('nama_lomba')->nullable();
            $table->string('lokasi_lomba')->nullable();
        });
    }
};
