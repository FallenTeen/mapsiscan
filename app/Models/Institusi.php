<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Institusi extends Model
{
    use HasFactory;
    protected $table = 'institusis';

    protected $fillable = [
        'nama_institusi',
        'alamat',
        'kota',
        'provinsi',
        'kode_pos',
        'no_telp_institusi',
        'email_institusi',
        'no_telp_pendamping',
        'nama_pendamping',
    ];
    public function qrcode(): HasOne
    {
        return $this->hasOne(QRCode::class, 'institusi_id');
    }
    public function qrCodes(): HasMany
    {
        return $this->hasMany(QRCode::class, 'institusi_id');
    }
    public function cabangLomba(): HasMany
    {
        return $this->hasMany(CabangLomba::class, 'institusi_id');
    }
    public function konsumsiHarian()
    {
        return $this->hasManyThrough(
            KonsumsiHarian::class,
            CabangLomba::class,
            'institusi_id',
            'cabang_lomba_id',
            'id',
            'id'
        );
    }
    public function scanLogs(): HasMany
    {
        return $this->hasMany(QRCodeScanLog::class, 'institusi_id');
    }
}
