<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\QRCode;
use App\Models\Institusi;
use Inertia\Inertia;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Log;

class QRCodeController extends Controller
{
    public function index()
    {
        $qrCodes = QRCode::with(['institusi'])
            ->latest()
            ->paginate(10);

        return Inertia::render('qr-code/index', [
            'qr_codes' => $qrCodes
        ]);
    }
    public function create()
    {
        return Inertia::render('qr-code/create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'institusi_id' => 'required|exists:institusi,id',
        ]);
        $token = Str::random(32);
        while (QRCode::where('token', $token)->exists()) {
            $token = Str::random(32);
        }

        $qr = QRCode::create([
            'institusi_id' => $validated['institusi_id'],
            'token' => $token,
            'url_qr' => route('konsumsi.verify', ['token' => $token]),
        ]);

        return redirect()->route('qr_code.index')
            ->with('success', 'QR Code berhasil dibuat.');
    }
    public function show(QRCode $qrCode)
    {
        return Inertia::render('qr-code/show', [
            'qr_code' => $qrCode->load(['institusi'])
        ]);
    }

    public function edit(QRCode $qrCode)
    {
        return Inertia::render('qr-code/edit', [
            'qr_code' => $qrCode->load(['institusi'])
        ]);
    }
    public function update(Request $request, QRCode $qrCode)
    {
        $validated = $request->validate([
            'institusi_id' => 'required|exists:institusi,id',
        ]);

        $qrCode->update([
            'institusi_id' => $validated['institusi_id'],
            'url_qr' => route('konsumsi.verify', ['token' => $qrCode->token]),
        ]);

        return redirect()->route('qr_code.index')
            ->with('success', 'QR Code berhasil diperbarui.');
    }
    public function destroy(QRCode $qrCode)
    {
        $qrCode->delete();

        return redirect()->route('qr_code.index')
            ->with('success', 'QR Code berhasil dihapus.');
    }
    public function massDownload(Request $request)
    {
        try {
            $validated = $request->validate([
                'qr_code_ids' => 'required|array|min:1',
                'qr_code_ids.*' => 'exists:qr_codes,id',
                'template' => 'required|in:single_large,double,four,six,nine',
                'format' => 'required|in:png,pdf',
            ]);

            $qrCodes = QRCode::with('institusi')
                ->whereIn('id', $validated['qr_code_ids'])
                ->get();

            if ($qrCodes->isEmpty()) {
                return response()->json([
                    'success' => false,
                    'message' => 'QR Code tidak ditemukan'
                ], 404);
            }
            $qrDataList = [];
            foreach ($qrCodes as $qrCode) {
                $institusi = $qrCode->institusi;
                $verifyUrl = route('konsumsi.verify', ['token' => $qrCode->token]);
                $qrImageSrc = $this->buildQRCodeImage($verifyUrl, 600);

                $qrDataList[] = [
                    'qrImageSrc' => $qrImageSrc,
                    'institusi' => [
                        'nama_institusi' => $institusi->nama_institusi,
                        'nama_pendamping' => $institusi->nama_pendamping,
                        'kota' => $institusi->kota,
                        'provinsi' => $institusi->provinsi,
                    ],
                    'token' => $qrCode->token,
                    'verifyUrl' => $verifyUrl,
                ];
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'qr_codes' => $qrDataList,
                    'template' => $validated['template'],
                    'format' => $validated['format'],
                    'filename' => 'QR_Codes_' . date('Y-m-d_His'),
                ]
            ]);

        } catch (\Throwable $e) {
            Log::error('Mass download QR codes failed: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal mengunduh QR Code: ' . $e->getMessage()
            ], 500);
        }
    }
    protected function buildQRCodeImage(string $data, int $size = 600): string
    {
        $oldMemoryLimit = ini_get('memory_limit');
        ini_set('memory_limit', '256M');

        $resources = ['qr' => null, 'logo' => null, 'final' => null];

        try {
            if (!extension_loaded('gd')) {
                Log::warning('GD extension not available');
                return $this->buildQRCodeWithoutLogo($data, $size);
            }

            $qrImageData = $this->generateQRCodeData($data);
            $resources['qr'] = @imagecreatefromstring($qrImageData);

            if ($resources['qr'] === false || $resources['qr'] === null) {
                throw new \Exception('Failed to create QR image from string');
            }

            $this->enableTransparency($resources['qr']);

            if (!is_resource($resources['qr']) && !($resources['qr'] instanceof \GdImage)) {
                throw new \Exception('QR image resource is not a valid GD resource');
            }

            if (is_resource($resources['qr']) || ($resources['qr'] instanceof \GdImage)) {
                $qrWidth = imagesx($resources['qr']);
                $qrHeight = imagesy($resources['qr']);
            } else {
                throw new \Exception('QR resource is not valid for imagesx/imagesy');
            }

            $logoPath = $this->findLogoPath();
            if ($logoPath && file_exists($logoPath)) {
                $this->addLogoToQR($resources['qr'], $logoPath, $qrWidth, $qrHeight);
            }

            if ($qrWidth !== $size) {
                $resources['final'] = $this->resizeImage($resources['qr'], $qrWidth, $qrHeight, $size);
                if (is_resource($resources['qr']) || ($resources['qr'] instanceof \GdImage)) {
                    imagedestroy($resources['qr']);
                }
                $resources['qr'] = $resources['final'];
                $resources['final'] = null;
            }

            $base64 = $this->imageToBase64($resources['qr']);

            return 'data:image/png;base64,' . $base64;

        } catch (\Throwable $e) {
            Log::error('QR generation failed: ' . $e->getMessage());
            return $this->buildQRCodeWithoutLogo($data, $size);
        } finally {
            foreach ($resources as $resource) {
                if ($resource !== null && is_resource($resource)) {
                    imagedestroy($resource);
                }
            }
            ini_set('memory_limit', $oldMemoryLimit);
            if (function_exists('gc_collect_cycles')) {
                gc_collect_cycles();
            }
        }
    }

    protected function generateQRCodeData(string $data): string
    {
        $options = new \chillerlan\QRCode\QROptions([
            'version' => -1,
            'outputType' => 'png',
            'eccLevel' => 2,
            'scale' => 8,
            'imageBase64' => false,
            'imageTransparent' => true,
        ]);

        $qrcode = new \chillerlan\QRCode\QRCode($options);
        return $qrcode->render($data);
    }

    protected function enableTransparency($image): void
    {
        imagealphablending($image, true);
        imagesavealpha($image, true);
    }

    protected function addLogoToQR($qrImage, string $logoPath, int $qrWidth, int $qrHeight): void
    {
        $logoImage = null;
        $maxLogoSizePercent = 0.12;
        $maxLogoFileSize = 5 * 1024 * 1024;

        try {
            if (filesize($logoPath) > $maxLogoFileSize) {
                Log::warning('Logo file too large: ' . $logoPath);
                return;
            }

            $logoImage = $this->loadImageFromFile($logoPath);
            if ($logoImage === false) {
                return;
            }

            $logoSize = (int) ($qrWidth * $maxLogoSizePercent);
            $bgPadding = (int) ($logoSize * 0.1);
            $bgSize = $logoSize + ($bgPadding * 2);

            $bgX = (int) (($qrWidth - $bgSize) / 2);
            $bgY = (int) (($qrHeight - $bgSize) / 2);
            $logoX = (int) (($qrWidth - $logoSize) / 2);
            $logoY = (int) (($qrHeight - $logoSize) / 2);

            $white = imagecolorallocate($qrImage, 255, 255, 255);
            imagefilledrectangle($qrImage, $bgX, $bgY, $bgX + $bgSize, $bgY + $bgSize, $white);

            imagecopyresampled(
                $qrImage,
                $logoImage,
                $logoX,
                $logoY,
                0,
                0,
                $logoSize,
                $logoSize,
                imagesx($logoImage),
                imagesy($logoImage)
            );

        } catch (\Throwable $e) {
            Log::warning('Failed to add logo: ' . $e->getMessage());
        } finally {
            if ($logoImage !== null && is_resource($logoImage)) {
                imagedestroy($logoImage);
            }
        }
    }

    protected function resizeImage($sourceImage, int $sourceWidth, int $sourceHeight, int $targetSize)
    {
        $resized = imagecreatetruecolor($targetSize, $targetSize);

        $transparent = imagecolorallocatealpha($resized, 0, 0, 0, 127);
        imagefill($resized, 0, 0, $transparent);
        $this->enableTransparency($resized);

        imagecopyresampled(
            $resized,
            $sourceImage,
            0,
            0,
            0,
            0,
            $targetSize,
            $targetSize,
            $sourceWidth,
            $sourceHeight
        );

        return $resized;
    }

    protected function imageToBase64($image): string
    {
        ob_start();
        imagepng($image, null, 6);
        $imageData = ob_get_clean();
        return base64_encode($imageData);
    }

    protected function buildQRCodeWithoutLogo(string $data, int $size = 600): string
    {
        try {
            $options = new \chillerlan\QRCode\QROptions([
                'version' => -1,
                'outputType' => 'png',
                'eccLevel' => 1,
                'scale' => 6,
                'imageBase64' => false,
                'imageTransparent' => true,
            ]);

            $qrcode = new \chillerlan\QRCode\QRCode($options);
            $qrImageData = $qrcode->render($data);

            return 'data:image/png;base64,' . base64_encode($qrImageData);

        } catch (\Throwable $e) {
            Log::error('Fallback QR generation failed: ' . $e->getMessage());
            $transparentPng = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
            return 'data:image/png;base64,' . $transparentPng;
        }
    }

    protected function loadImageFromFile(string $path)
    {
        $extension = strtolower(pathinfo($path, PATHINFO_EXTENSION));
        $image = false;

        try {
            switch ($extension) {
                case 'png':
                    $image = @imagecreatefrompng($path);
                    break;
                case 'jpg':
                case 'jpeg':
                    $image = @imagecreatefromjpeg($path);
                    break;
                case 'gif':
                    $image = @imagecreatefromgif($path);
                    break;
                case 'webp':
                    if (function_exists('imagecreatefromwebp')) {
                        $image = @imagecreatefromwebp($path);
                    }
                    break;
            }

            if ($image !== false) {
                $this->enableTransparency($image);
            }

            return $image;

        } catch (\Throwable $e) {
            Log::error('Failed to load image: ' . $e->getMessage());
            return false;
        }
    }

    protected function findLogoPath(): ?string
    {
        $logoPaths = [
            public_path('logo-rahantara.png'),
            public_path('logo.png'),
            public_path('logo-rahantara.jpg'),
            public_path('logo.jpg'),
        ];

        foreach ($logoPaths as $path) {
            if (file_exists($path) && is_readable($path)) {
                return $path;
            }
        }

        return null;
    }
}
