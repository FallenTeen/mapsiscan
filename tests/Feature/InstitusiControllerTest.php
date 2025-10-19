<?php

namespace Tests\Feature;

use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;
use App\Models\User;
use App\Models\Institusi;
use App\Models\QRCode;

class InstitusiControllerTest extends TestCase
{
    use RefreshDatabase;

    protected function authenticateVerifiedUser(): User
    {
        $user = User::factory()->create([
            'email_verified_at' => now(),
        ]);
        $this->actingAs($user);
        return $user;
    }

    public function test_show_qrcode_generates_and_renders(): void
    {
        $this->withoutExceptionHandling();

        $this->authenticateVerifiedUser();

        \Illuminate\Database\Eloquent\Model::unguard();
        $institusi = Institusi::create([
            'nama_institusi' => 'Institusi Preview',
            'alamat' => 'Jl. Test 2',
            'kota' => 'Jakarta',
            'provinsi' => 'DKI Jakarta',
            'kode_pos' => '10000',
            'no_telp_institusi' => '0812000001',
            'email_institusi' => 'preview@test.com',
            'no_telp_pendamping' => '0812999991',
            'nama_pendamping' => 'Pendamping Preview',
            'kategori_lomba' => 'Kategori B',
            'nama_lomba' => 'Lomba Preview',
            'lokasi_lomba' => 'Hall A',
        ]);

        $response = $this->get(route('institusi.qrcode', ['institusi' => $institusi->id]));
        $response->assertStatus(200);

        // QR code should be created after viewing
        $this->assertDatabaseHas('qr_codes', [
            'institusi_id' => $institusi->id,
        ]);
    }

    public function test_download_qrcode_returns_success(): void
    {
        $this->authenticateVerifiedUser();

        \Illuminate\Database\Eloquent\Model::unguard();
        $institusi = Institusi::create([
            'nama_institusi' => 'Institusi Unduh',
            'alamat' => 'Jl. Test 3',
            'kota' => 'Surabaya',
            'provinsi' => 'Jawa Timur',
            'kode_pos' => '60000',
            'no_telp_institusi' => '0812000002',
            'email_institusi' => 'unduh@test.com',
            'no_telp_pendamping' => '0812999992',
            'nama_pendamping' => 'Pendamping Unduh',
            'kategori_lomba' => 'Kategori C',
            'nama_lomba' => 'Lomba Unduh',
            'lokasi_lomba' => 'Hall B',
        ]);

        // Pastikan QR ada sebelum unduh
        QRCode::create([
            'institusi_id' => $institusi->id,
            'token' => 'tokentestunduh1234567890123456',
            'url_qr' => route('konsumsi.verify', ['token' => 'tokentestunduh1234567890123456']),
        ]);

        // Uji beberapa format; fokus pada status sukses
        $this->get(route('institusi.qrcode.download', ['institusi' => $institusi->id, 'format' => 'png']))
            ->assertStatus(200);

        $this->get(route('institusi.qrcode.download', ['institusi' => $institusi->id, 'format' => 'jpg']))
            ->assertStatus(200);
    }
}