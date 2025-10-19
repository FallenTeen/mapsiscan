<?php

namespace App\Http\Controllers;

use App\Models\Institusi;
use App\Models\KonsumsiHarian;
use App\Models\QRCode;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        // Statistik Institusi
        $totalInstitusi = Institusi::count();
        $institusiByKategori = DB::table('cabang_lomba')
            ->select('kategori_lomba', DB::raw('count(DISTINCT institusi_id) as total'))
            ->whereNotNull('kategori_lomba')
            ->groupBy('kategori_lomba')
            ->get();
        $institusiByProvinsi = Institusi::select('provinsi', DB::raw('count(*) as total'))
            ->groupBy('provinsi')
            ->orderBy('total', 'desc')
            ->limit(10)
            ->get();

        // Statistik Konsumsi
        $totalKonsumsi = KonsumsiHarian::count();
        $konsumsiSudahDiambil = KonsumsiHarian::where('sudah_diambil', true)->count();
        $konsumsiBelumDiambil = $totalKonsumsi - $konsumsiSudahDiambil;
        
        // Statistik per sesi
        $makananPagiDiambil = KonsumsiHarian::where('makanan_pagi', true)->count();
        $makananSiangDiambil = KonsumsiHarian::where('makanan_siang', true)->count();
        $makananSoreDiambil = KonsumsiHarian::where('makanan_sore', true)->count();
        $makananMalamDiambil = KonsumsiHarian::where('makanan_malam', true)->count();
        $snackPagiDiambil = KonsumsiHarian::where('snack_pagi', true)->count();
        $snackSiangDiambil = KonsumsiHarian::where('snack_siang', true)->count();
        $snackSoreDiambil = KonsumsiHarian::where('snack_sore', true)->count();
        $snackMalamDiambil = KonsumsiHarian::where('snack_malam', true)->count();

        // Total makanan dan snack
        $totalMakanan = KonsumsiHarian::sum(DB::raw('jml_makanan_pagi + jml_makanan_siang + jml_makanan_sore + jml_makanan_malam'));
        $totalSnack = KonsumsiHarian::sum(DB::raw('jml_snack_pagi + jml_snack_siang + jml_snack_sore + jml_snack_malam'));
        
        // Total per sesi
        $totalMakananPagi = KonsumsiHarian::sum('jml_makanan_pagi');
        $totalMakananSiang = KonsumsiHarian::sum('jml_makanan_siang');
        $totalMakananSore = KonsumsiHarian::sum('jml_makanan_sore');
        $totalMakananMalam = KonsumsiHarian::sum('jml_makanan_malam');
        $totalSnackPagi = KonsumsiHarian::sum('jml_snack_pagi');
        $totalSnackSiang = KonsumsiHarian::sum('jml_snack_siang');
        $totalSnackSore = KonsumsiHarian::sum('jml_snack_sore');
        $totalSnackMalam = KonsumsiHarian::sum('jml_snack_malam');

        // Statistik QR Code
        $totalQRCode = QRCode::count();
        $qrCodeAktif = QRCode::whereNotNull('token')->count();

        // Konsumsi harian (7 hari terakhir)
        $konsumsiHarian = KonsumsiHarian::select(
                DB::raw('DATE(diambil_pada) as tanggal'),
                DB::raw('COUNT(*) as total')
            )
            ->where('sudah_diambil', true)
            ->where('diambil_pada', '>=', now()->subDays(7))
            ->groupBy(DB::raw('DATE(diambil_pada)'))
            ->orderBy(DB::raw('DATE(diambil_pada)'))
            ->get();

        // Top 5 institusi dengan konsumsi terbanyak
        $topInstitusi = Institusi::select(
                'institusis.nama_institusi',
                DB::raw('SUM(konsumsi_harian.jml_makanan_pagi + konsumsi_harian.jml_makanan_siang + konsumsi_harian.jml_makanan_sore + konsumsi_harian.jml_makanan_malam) as jml_makanan_berat'),
                DB::raw('SUM(konsumsi_harian.jml_snack_pagi + konsumsi_harian.jml_snack_siang + konsumsi_harian.jml_snack_sore + konsumsi_harian.jml_snack_malam) as jml_makanan_ringan')
            )
            ->join('cabang_lomba', 'institusis.id', '=', 'cabang_lomba.institusi_id')
            ->join('konsumsi_harian', 'cabang_lomba.id', '=', 'konsumsi_harian.cabang_lomba_id')
            ->groupBy('institusis.id', 'institusis.nama_institusi')
            ->orderBy(DB::raw('SUM(konsumsi_harian.jml_makanan_pagi + konsumsi_harian.jml_makanan_siang + konsumsi_harian.jml_makanan_sore + konsumsi_harian.jml_makanan_malam + konsumsi_harian.jml_snack_pagi + konsumsi_harian.jml_snack_siang + konsumsi_harian.jml_snack_sore + konsumsi_harian.jml_snack_malam)'), 'desc')
            ->limit(5)
            ->get();

        // Persentase pengambilan per kategori lomba
        $pengambilanPerKategori = Institusi::select(
                'cabang_lomba.kategori_lomba',
                DB::raw('COUNT(DISTINCT institusis.id) as total_institusi'),
                DB::raw('SUM(CASE WHEN konsumsi_harian.sudah_diambil = 1 THEN 1 ELSE 0 END) as sudah_diambil')
            )
            ->leftJoin('cabang_lomba', 'institusis.id', '=', 'cabang_lomba.institusi_id')
            ->leftJoin('konsumsi_harian', 'cabang_lomba.id', '=', 'konsumsi_harian.cabang_lomba_id')
            ->whereNotNull('cabang_lomba.kategori_lomba')
            ->groupBy('cabang_lomba.kategori_lomba')
            ->get()
            ->map(function ($item) {
                $item->persentase = $item->total_institusi > 0 
                    ? round(($item->sudah_diambil / $item->total_institusi) * 100, 1)
                    : 0;
                return $item;
            });

        return Inertia::render('dashboard', [
            'stats' => [
                'institusi' => [
                    'total' => $totalInstitusi,
                    'byKategori' => $institusiByKategori,
                    'byProvinsi' => $institusiByProvinsi,
                ],
                'konsumsi' => [
                    'total' => $totalKonsumsi,
                    'sudahDiambil' => $konsumsiSudahDiambil,
                    'belumDiambil' => $konsumsiBelumDiambil,
                    'persentaseDiambil' => $totalKonsumsi > 0 ? round(($konsumsiSudahDiambil / $totalKonsumsi) * 100, 1) : 0,
                ],
                'sesi' => [
                    'makananPagi' => $makananPagiDiambil,
                    'makananSiang' => $makananSiangDiambil,
                    'makananSore' => $makananSoreDiambil,
                    'makananMalam' => $makananMalamDiambil,
                    'snackPagi' => $snackPagiDiambil,
                    'snackSiang' => $snackSiangDiambil,
                    'snackSore' => $snackSoreDiambil,
                    'snackMalam' => $snackMalamDiambil,
                ],
                'jumlah' => [
                    'totalMakanan' => $totalMakanan,
                    'totalSnack' => $totalSnack,
                    'totalMakananPagi' => $totalMakananPagi,
                    'totalMakananSiang' => $totalMakananSiang,
                    'totalMakananSore' => $totalMakananSore,
                    'totalMakananMalam' => $totalMakananMalam,
                    'totalSnackPagi' => $totalSnackPagi,
                    'totalSnackSiang' => $totalSnackSiang,
                    'totalSnackSore' => $totalSnackSore,
                    'totalSnackMalam' => $totalSnackMalam,
                ],
                'qrcode' => [
                    'total' => $totalQRCode,
                    'aktif' => $qrCodeAktif,
                ],
                'harian' => $konsumsiHarian,
                'topInstitusi' => $topInstitusi,
                'pengambilanPerKategori' => $pengambilanPerKategori,
            ]
        ]);
    }
}