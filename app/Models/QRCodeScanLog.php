<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QRCodeScanLog extends Model
{
    protected $table = 'qr_code_scan_logs';

    protected $fillable = [
        'qr_code_id',
        'institusi_id',
        'scanned_by',
        'ip_address',
        'user_agent',
        'notes',
    ];
    public function qrCode(): BelongsTo
    {
        return $this->belongsTo(QRCode::class, 'qr_code_id');
    }
    public function institusi(): BelongsTo
    {
        return $this->belongsTo(Institusi::class, 'institusi_id');
    }
}
