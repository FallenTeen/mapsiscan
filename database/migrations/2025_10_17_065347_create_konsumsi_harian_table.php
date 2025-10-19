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
        Schema::create('konsumsi_harian', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('cabang_lomba_id');
            $table->date('tanggal');
            $table->integer('hari_ke')->default(1)->nullable();

            // Konsumsi makanan berat
            $table->boolean('makanan_pagi')->default(false);
            $table->boolean('makanan_siang')->default(false);
            $table->boolean('makanan_sore')->default(false);
            $table->boolean('makanan_malam')->default(false);

            // Konsumsi snack
            $table->boolean('snack_pagi')->default(false);
            $table->boolean('snack_siang')->default(false);
            $table->boolean('snack_sore')->default(false);
            $table->boolean('snack_malam')->default(false);

            // Jumlah makanan berat
            $table->integer('jml_makanan_pagi')->default(0);
            $table->integer('jml_makanan_siang')->default(0);
            $table->integer('jml_makanan_sore')->default(0);
            $table->integer('jml_makanan_malam')->default(0);

            // Jumlah snack
            $table->integer('jml_snack_pagi')->default(0);
            $table->integer('jml_snack_siang')->default(0);
            $table->integer('jml_snack_sore')->default(0);
            $table->integer('jml_snack_malam')->default(0);

            // Waktu pengambilan makanan berat
            $table->timestamp('makanan_pagi_diambil_pada')->nullable();
            $table->timestamp('makanan_siang_diambil_pada')->nullable();
            $table->timestamp('makanan_sore_diambil_pada')->nullable();
            $table->timestamp('makanan_malam_diambil_pada')->nullable();

            // Waktu pengambilan snack
            $table->timestamp('snack_pagi_diambil_pada')->nullable();
            $table->timestamp('snack_siang_diambil_pada')->nullable();
            $table->timestamp('snack_sore_diambil_pada')->nullable();
            $table->timestamp('snack_malam_diambil_pada')->nullable();

            // Status pengambilan
            $table->boolean('sudah_diambil')->default(false);
            $table->timestamp('diambil_pada')->nullable();
            $table->string('diambil_oleh')->nullable();
            $table->text('catatan')->nullable();

            $table->timestamps();

            $table->foreign('cabang_lomba_id')
                  ->references('id')
                  ->on('cabang_lomba')
                  ->onDelete('cascade');

            $table->unique(['cabang_lomba_id', 'tanggal']);
            $table->index(['cabang_lomba_id', 'hari_ke']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('konsumsi_harian');
    }
};
