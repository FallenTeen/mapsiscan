<?php

namespace Tests\Feature;

use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;
use App\Models\User;
use App\Models\Institusi;
use App\Models\QRCode;

class QRCodeGenerationTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_regenerate_qr_for_institusi(): void
    {
        $this->withoutExceptionHandling();

        // Autentikasi user yang terverifikasi
        $user = User::factory()->create([
            'email_verified_at' => now(),
        ]);
        $this->actingAs($user);

        // Nonaktifkan mass assignment guard untuk kemudahan setup data
        \Illuminate\Database\Eloquent\Model::unguard();

        // Buat data institusi minimal sesuai migrasi
        $institusi = Institusi::create([
            'nama_institusi' => 'Institusi Test',
            'alamat' => 'Jl. Contoh No. 1',
            'kota' => 'Bandung',
            'provinsi' => 'Jawa Barat',
            'kode_pos' => '40123',
            'no_telp_institusi' => '0812000000',
            'email_institusi' => 'institusi@test.com',
            'no_telp_pendamping' => '0812999999',
            'nama_pendamping' => 'Pendamping Test',
            'kategori_lomba' => 'Kategori A',
            'nama_lomba' => 'Lomba Test',
            'lokasi_lomba' => 'Gedung Test',
        ]);

        // Panggil endpoint regenerasi QR
        $response = $this->post(route('institusi.regenerate-qr', ['institusi' => $institusi->id]));
        $response->assertStatus(200);

        // Pastikan entri QRCode dibuat
        $this->assertDatabaseHas('qr_codes', [
            'institusi_id' => $institusi->id,
        ]);

        $qr = QRCode::where('institusi_id', $institusi->id)->first();
        $this->assertNotNull($qr);
        $this->assertNotEmpty($qr->token);
        $this->assertEquals(route('konsumsi.verify', ['token' => $qr->token]), $qr->url_qr);
    }
}