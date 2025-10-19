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
        Schema::create('cabang_lomba', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('institusi_id');
            $table->string('nama_cabang');
            $table->date('tanggal_pelaksanaan');
            $table->string('kategori_lomba')->nullable();
            $table->string('nama_lomba')->nullable();
            $table->string('lokasi_lomba')->nullable();
            $table->integer('jumlah_peserta')->nullable();
            $table->text('detail_peserta')->nullable();
            $table->text('keterangan')->nullable();
            $table->timestamps();

            $table->foreign('institusi_id')
                  ->references('id')
                  ->on('institusis')
                  ->onDelete('cascade');

            $table->index(['institusi_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cabang_lomba');
    }
};
