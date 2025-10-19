<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class KonsumsiHarian extends Model
{
    protected $table = 'konsumsi_harian';

    protected $fillable = [
        'cabang_lomba_id',
        'tanggal',
        'hari_ke',

        'makanan_pagi',
        'makanan_siang',
        'makanan_sore',
        'makanan_malam',
        'snack_pagi',
        'snack_siang',
        'snack_sore',
        'snack_malam',

        'jml_makanan_pagi',
        'jml_makanan_siang',
        'jml_makanan_sore',
        'jml_makanan_malam',
        'jml_snack_pagi',
        'jml_snack_siang',
        'jml_snack_sore',
        'jml_snack_malam',

        'makanan_pagi_diambil_pada',
        'makanan_siang_diambil_pada',
        'makanan_sore_diambil_pada',
        'makanan_malam_diambil_pada',
        'snack_pagi_diambil_pada',
        'snack_siang_diambil_pada',
        'snack_sore_diambil_pada',
        'snack_malam_diambil_pada',

        'sudah_diambil',
        'diambil_pada',
        'diambil_oleh',
        'catatan'
    ];

    protected $casts = [
        'tanggal' => 'date',
        'hari_ke' => 'integer',
        'makanan_pagi' => 'boolean',
        'makanan_siang' => 'boolean',
        'makanan_sore' => 'boolean',
        'makanan_malam' => 'boolean',
        'snack_pagi' => 'boolean',
        'snack_siang' => 'boolean',
        'snack_sore' => 'boolean',
        'snack_malam' => 'boolean',
        'jml_makanan_pagi' => 'integer',
        'jml_makanan_siang' => 'integer',
        'jml_makanan_sore' => 'integer',
        'jml_makanan_malam' => 'integer',
        'jml_snack_pagi' => 'integer',
        'jml_snack_siang' => 'integer',
        'jml_snack_sore' => 'integer',
        'jml_snack_malam' => 'integer',
        'makanan_pagi_diambil_pada' => 'datetime',
        'makanan_siang_diambil_pada' => 'datetime',
        'makanan_sore_diambil_pada' => 'datetime',
        'makanan_malam_diambil_pada' => 'datetime',
        'snack_pagi_diambil_pada' => 'datetime',
        'snack_siang_diambil_pada' => 'datetime',
        'snack_sore_diambil_pada' => 'datetime',
        'snack_malam_diambil_pada' => 'datetime',
        'sudah_diambil' => 'boolean',
        'diambil_pada' => 'datetime'
    ];

    protected $appends = ['total_makanan', 'total_snack', 'overall_status', 'institusi'];

    public function cabangLomba(): BelongsTo
    {
        return $this->belongsTo(CabangLomba::class, 'cabang_lomba_id');
    }
    public function getInstitusiAttribute()
    {
        return $this->cabangLomba?->institusi;
    }
    public function getTotalMakananAttribute(): int
    {
        return $this->jml_makanan_pagi + $this->jml_makanan_siang +
               $this->jml_makanan_sore + $this->jml_makanan_malam;
    }
    public function getTotalSnackAttribute(): int
    {
        return $this->jml_snack_pagi + $this->jml_snack_siang +
               $this->jml_snack_sore + $this->jml_snack_malam;
    }
    public function getOverallStatusAttribute(): string
    {
        $sessions = [
            'makanan_pagi' => $this->jml_makanan_pagi,
            'snack_pagi' => $this->jml_snack_pagi,
            'makanan_siang' => $this->jml_makanan_siang,
            'snack_siang' => $this->jml_snack_siang,
            'makanan_sore' => $this->jml_makanan_sore,
            'snack_sore' => $this->jml_snack_sore,
            'makanan_malam' => $this->jml_makanan_malam,
            'snack_malam' => $this->jml_snack_malam,
        ];

        $activeSessions = array_filter($sessions, fn($qty) => $qty > 0);
        $totalActiveSessions = count($activeSessions);

        if ($totalActiveSessions === 0) {
            return 'pending';
        }

        $takenSessions = 0;
        foreach ($activeSessions as $session => $qty) {
            if ($this->$session) {
                $takenSessions++;
            }
        }

        if ($takenSessions === 0) return 'pending';
        if ($takenSessions === $totalActiveSessions) return 'completed';
        return 'partial';
    }
}
