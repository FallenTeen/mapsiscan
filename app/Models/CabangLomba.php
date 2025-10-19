<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Carbon\Carbon;

class CabangLomba extends Model
{
    use HasFactory;
    protected $table = 'cabang_lomba';

    protected $fillable = [
        'institusi_id',
        'nama_cabang',
        'kategori_lomba',
        'nama_lomba',
        'lokasi_lomba',
        'tanggal_pelaksanaan',
        'tanggal_mulai',
        'tanggal_selesai',
        'jumlah_peserta',
        'detail_peserta',
        'keterangan',
    ];

    protected $casts = [
        'tanggal_pelaksanaan' => 'date',
        'tanggal_mulai' => 'date',
        'tanggal_selesai' => 'date',
        'jumlah_peserta' => 'integer'
    ];

    protected $appends = ['total_hari', 'hari_ke'];

    public function institusi(): BelongsTo
    {
        return $this->belongsTo(Institusi::class);
    }
    public function konsumsiHarian(): HasMany
    {
        return $this->hasMany(KonsumsiHarian::class, 'cabang_lomba_id');
    }
    public function getTotalHariAttribute(): int
    {
        if ($this->tanggal_mulai && $this->tanggal_selesai) {
            $start = Carbon::parse($this->tanggal_mulai)->startOfDay();
            $end = Carbon::parse($this->tanggal_selesai)->startOfDay();
            return $start->diffInDays($end) + 1;
        }
        return 1;
    }

    public function getHariKeAttribute(): ?int
    {
        $today = Carbon::now()->startOfDay();
        $startDate = $this->tanggal_mulai
            ? Carbon::parse($this->tanggal_mulai)->startOfDay()
            : ($this->tanggal_pelaksanaan
                ? Carbon::parse($this->tanggal_pelaksanaan)->startOfDay()
                : null);

        if (!$startDate) {
            return null;
        }
        if ($today->lt($startDate)) {
            return null;
        }
        $hariKe = $today->diffInDays($startDate) + 1;
        if ($this->tanggal_selesai) {
            $endDate = Carbon::parse($this->tanggal_selesai)->startOfDay();
            if ($today->gt($endDate)) {
                return null;
            }
        } elseif ($this->tanggal_pelaksanaan) {
            if (!$today->eq($startDate)) {
                return null;
            }
        }

        return $hariKe;
    }
    public function calculateHariKe(string $tanggal): ?int
    {
        $targetDate = Carbon::parse($tanggal)->startOfDay();

        $startDate = $this->tanggal_mulai
            ? Carbon::parse($this->tanggal_mulai)->startOfDay()
            : ($this->tanggal_pelaksanaan
                ? Carbon::parse($this->tanggal_pelaksanaan)->startOfDay()
                : null);

        if (!$startDate) {
            return null;
        }
        if ($targetDate->lt($startDate)) {
            return null;
        }

        $hariKe = $targetDate->diffInDays($startDate) + 1;
        if ($this->tanggal_selesai) {
            $endDate = Carbon::parse($this->tanggal_selesai)->startOfDay();
            if ($targetDate->gt($endDate)) {
                return null;
            }
        } elseif ($this->tanggal_pelaksanaan) {
            if (!$targetDate->eq($startDate)) {
                return null;
            }
        }

        return $hariKe;
    }
}
