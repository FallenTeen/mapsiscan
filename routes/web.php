<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\InstitusiController;
use App\Http\Controllers\KonsumsiHarianController;
use App\Http\Controllers\QRCodeController;
use App\Http\Controllers\DashboardController;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::prefix('konsumsi')->group(function () {
    Route::get('/verify/{token}', [KonsumsiHarianController::class, 'verify'])->name('konsumsi.verify');
    Route::get('/verify/{token}/data', [KonsumsiHarianController::class, 'getFilteredConsumption'])->name('konsumsi.verify.data');
    Route::post('/verify/{token}/update-status', [KonsumsiHarianController::class, 'updateConsumptionStatus'])
        ->middleware('auth')
        ->name('konsumsi.verify.update-status');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // INSTITUSI CRUD
    Route::get('institusi-index', [InstitusiController::class, 'index'])->name('institusi.index');
    Route::get('institusi-create', [InstitusiController::class, 'create'])->name('institusi.create');
    Route::post('institusi', [InstitusiController::class, 'store'])->name('institusi.store');
    Route::get('institusi-edit/{institusi}', [InstitusiController::class, 'edit'])->name('institusi.edit');
    Route::put('institusi/{institusi}', [InstitusiController::class, 'update'])->name('institusi.update');
    Route::get('institusi-show/{institusi}', [InstitusiController::class, 'show'])->name('institusi.show');
    Route::delete('institusi/{institusi}', [InstitusiController::class, 'destroy'])->name('institusi.destroy');
    Route::post('institusi/{institusi}/regenerate-qr', [InstitusiController::class, 'regenerateQRCode'])->name('institusi.regenerate-qr');
    Route::get('institusi/{institusi}/qrcode', [InstitusiController::class, 'showQRCode'])->name('institusi.qrcode');
    Route::get('institusi/{institusi}/qrcode/download', [InstitusiController::class, 'downloadQRCode'])->name('institusi.qrcode.download');
    Route::get('institusi/{institusi}/qrcode/data', [InstitusiController::class, 'getQRCodeData'])->name('institusi.qrcode.data');

    // CABANG LOMBA ROUTES
    Route::get('institusi/{institusi}/cabang-lomba', [InstitusiController::class, 'showCabangLomba'])->name('institusi.cabang-lomba.index');
    Route::get('institusi/{institusi}/cabang-lomba/create', [InstitusiController::class, 'createCabangLomba'])->name('institusi.cabang-lomba.create');
    Route::post('institusi/{institusi}/cabang-lomba', [InstitusiController::class, 'storeCabangLomba'])->name('institusi.cabang-lomba.store');
    Route::get('institusi/{institusi}/cabang-lomba/{cabangLomba}', [InstitusiController::class, 'showCabangLombaDetail'])->name('institusi.cabang-lomba.show');
    Route::get('institusi/{institusi}/cabang-lomba/{cabangLomba}/edit', [InstitusiController::class, 'editCabangLomba'])->name('institusi.cabang-lomba.edit');
    Route::put('institusi/{institusi}/cabang-lomba/{cabangLomba}', [InstitusiController::class, 'updateCabangLomba'])->name('institusi.cabang-lomba.update');
    Route::delete('institusi/{institusi}/cabang-lomba/{cabangLomba}', [InstitusiController::class, 'destroyCabangLomba'])->name('institusi.cabang-lomba.destroy');

    Route::prefix('konsumsi-harian')->group(function () {
        Route::get('/', [KonsumsiHarianController::class, 'index'])->name('konsumsi-harian.index');
        Route::get('/create', [KonsumsiHarianController::class, 'create'])->name('konsumsi-harian.create');
        Route::get('/create-multiple', [KonsumsiHarianController::class, 'createMultiple'])->name('konsumsi-harian.create-multiple');
        Route::post('/', [KonsumsiHarianController::class, 'store'])->name('konsumsi-harian.store');
        Route::post('/store-multiple', [KonsumsiHarianController::class, 'storeMultiple'])->name('konsumsi-harian.store-multiple');
        Route::get('/{konsumsiHarian}', [KonsumsiHarianController::class, 'show'])->name('konsumsi-harian.show');
        Route::get('/{konsumsiHarian}/edit', [KonsumsiHarianController::class, 'edit'])->name('konsumsi-harian.edit');
        Route::put('/{konsumsiHarian}', [KonsumsiHarianController::class, 'update'])->name('konsumsi-harian.update');
        Route::delete('/{konsumsiHarian}', [KonsumsiHarianController::class, 'destroy'])->name('konsumsi-harian.destroy');
    });

    // QR CODE CRUD
    Route::get('qr-code-index', [QRCodeController::class, 'index'])->name('qr_code.index');
    Route::post('qr-code', [QRCodeController::class, 'store'])->name('qr_code.store');
    Route::get('qr-code-show/{qr_code}', [QRCodeController::class, 'show'])->name('qr_code.show');
    Route::put('qr-code/{qr_code}', [QRCodeController::class, 'update'])->name('qr_code.update');
    Route::delete('qr-code/{qr_code}', [QRCodeController::class, 'destroy'])->name('qr_code.destroy');

    // QR CODE MASS DOWNLOAD
    Route::post('api/qr-code/mass-download', [QRCodeController::class, 'massDownload'])->name('qr_code.mass_download');
});

Route::get('konsumsi-verify/{token}', function ($token) {
    return redirect()->route('konsumsi.verify', ['token' => $token]);
});

Route::get('konsumsi-harian/verify/{token}', function ($token) {
    return redirect()->route('konsumsi.verify', ['token' => $token]);
});

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
