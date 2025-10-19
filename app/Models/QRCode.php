<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class QRCode extends Model
{
    protected $table = 'qr_codes';
    protected $fillable = [
        'url_qr',
        'institusi_id',
        'token',
    ];
    public function institusi(): BelongsTo
    {
        return $this->belongsTo(Institusi::class, 'institusi_id');
    }
    public function scanLogs(): HasMany
    {
        return $this->hasMany(QRCodeScanLog::class, 'qr_code_id');
    }
}
