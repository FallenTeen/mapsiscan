<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class CekQRCode extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'qr:cek {token}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Cek QR code berdasarkan token';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $token = $this->argument('token');
        
        $qr = \App\Models\QRCode::where('token', $token)->first();
        
        if ($qr) {
            $this->info('QR Code ditemukan!');
            $this->line('ID: ' . $qr->id);
            $this->line('Institusi ID: ' . $qr->institusi_id);
            $this->line('URL QR: ' . $qr->url_qr);
            $this->line('Token: ' . $qr->token);
            
            // Cek institusi
            if ($qr->institusi) {
                $this->line('Nama Institusi: ' . $qr->institusi->nama_institusi);
                
                // Cek konsumsi harian untuk institusi ini
                $this->line('');
                $this->info('Cek Konsumsi Harian untuk Institusi ini:');
                
                $konsumsiList = \App\Models\KonsumsiHarian::with(['cabangLomba.institusi'])
                    ->whereHas('cabangLomba.institusi', function ($query) use ($qr) {
                        $query->where('id', $qr->institusi_id);
                    })
                    ->get();
                
                if ($konsumsiList->count() > 0) {
                    foreach ($konsumsiList as $konsumsi) {
                        $this->line('ID: ' . $konsumsi->id . ' - Tanggal: ' . $konsumsi->tanggal . ' - Hari ke: ' . $konsumsi->hari_ke);
                    }
                } else {
                    $this->warn('Tidak ada data konsumsi harian untuk institusi ini!');
                }
            }
        } else {
            $this->error('QR Code dengan token \'' . $token . '\' tidak ditemukan!');
        }
        
        $this->line('Total QR Codes: ' . \App\Models\QRCode::count());
    }
}
