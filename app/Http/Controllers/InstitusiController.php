<?php

namespace App\Http\Controllers;

use App\Models\Institusi;
use App\Models\QRCode;
use App\Models\CabangLomba;
use App\Models\KonsumsiHarian;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use chillerlan\QRCode\QRCode as ChillerlanQRCode;
use chillerlan\QRCode\QROptions;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class InstitusiController extends Controller
{
    // Memory optimization constants
    private const MAX_QR_SIZE = 600;
    private const MAX_LOGO_SIZE_PERCENT = 0.12;
    private const MAX_LOGO_FILE_SIZE = 5 * 1024 * 1024;
    private const MEMORY_LIMIT = '256M';
    private const COMPRESSION_LEVEL = 6;

    /**
     * Display a listing of institutions with their branches
     */
    public function index()
    {
        $institusi = Institusi::select([
            'id',
            'nama_institusi',
            'kota',
            'provinsi',
            'nama_pendamping',
        ])
            ->withCount('cabangLomba')
            ->with([
                'qrCodes:id,institusi_id,token,url_qr',
                'cabangLomba' => function ($query) {
                    $query->select('id', 'institusi_id', 'nama_cabang', 'kategori_lomba')
                        ->withCount('konsumsiHarian');
                }
            ])
            ->get()
            ->map(function ($item) {
                $qrCode = $item->qrCodes->first();

                return [
                    'id' => $item->id,
                    'nama_institusi' => $item->nama_institusi,
                    'kota' => $item->kota,
                    'provinsi' => $item->provinsi,
                    'nama_pendamping' => $item->nama_pendamping,
                    'jumlah_cabang' => $item->cabang_lomba_count,
                    'cabang_lomba' => $item->cabangLomba->map(function ($cabang) {
                        return [
                            'id' => $cabang->id,
                            'nama_cabang' => $cabang->nama_cabang,
                            'kategori_lomba' => $cabang->kategori_lomba,
                            'konsumsi_count' => $cabang->konsumsi_harian_count,
                        ];
                    }),
                    'qrcode' => $qrCode ? [
                        'id' => $qrCode->id,
                        'token' => $qrCode->token,
                        'url' => $qrCode->url_qr,
                        'download_png_url' => route('institusi.qrcode.download', ['institusi' => $item->id, 'format' => 'png']),
                        'download_pdf_url' => route('institusi.qrcode.download', ['institusi' => $item->id, 'format' => 'pdf']),
                    ] : null,
                ];
            });

        return Inertia::render('institusi/index', [
            'institusi' => $institusi
        ]);
    }

    /**
     * Show the form for creating a new institution
     */
    public function create()
    {
        return Inertia::render('institusi/create');
    }

    /**
     * Store a newly created institution
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_institusi' => 'required|string|max:255',
            'alamat' => 'required|string',
            'kota' => 'required|string|max:100',
            'provinsi' => 'required|string|max:100',
            'kode_pos' => 'nullable|string|max:10',
            'no_telp_institusi' => 'required|string|max:20',
            'email_institusi' => 'nullable|email|max:255',
            'no_telp_pendamping' => 'nullable|string|max:20',
            'nama_pendamping' => 'nullable|string|max:255',
        ]);

        DB::beginTransaction();
        try {
            $institusi = Institusi::create($validated);

            // Generate QR Code immediately
            $this->generateQRCode($institusi);

            DB::commit();

            return redirect()
                ->route('institusi.cabang-lomba.index', $institusi)
                ->with('message', 'Institusi berhasil ditambahkan. Silakan tambahkan cabang lomba.');
        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Error creating institusi: ' . $e->getMessage());

            return back()
                ->withErrors(['error' => 'Gagal membuat institusi: ' . $e->getMessage()])
                ->withInput();
        }
    }
    public function show(Institusi $institusi)
    {
        $institusi->load([
            'qrCodes',
            'cabangLomba' => function ($query) {
                $query->orderBy('tanggal_pelaksanaan', 'desc')
                    ->with([
                        'konsumsiHarian' => function ($q) {
                            $q->orderBy('tanggal', 'asc');
                        }
                    ]);
            }
        ]);
        $qrCode = $institusi->qrCodes->first();
        if (!$qrCode) {
            $qrCode = $this->generateQRCode($institusi);
            $institusi->refresh();
            $qrCode = $institusi->qrCodes->first();
        }
        $qrImageSrc = null;
        if ($qrCode) {
            $verifyUrl = route('konsumsi.verify', ['token' => $qrCode->token]);
            $qrImageSrc = $this->buildQRCodeImage($verifyUrl, self::MAX_QR_SIZE);
        }
        $institusiData = [
            'id' => $institusi->id,
            'nama_institusi' => $institusi->nama_institusi,
            'alamat' => $institusi->alamat,
            'kota' => $institusi->kota,
            'provinsi' => $institusi->provinsi,
            'kode_pos' => $institusi->kode_pos,
            'no_telp_institusi' => $institusi->no_telp_institusi,
            'email_institusi' => $institusi->email_institusi,
            'nama_pendamping' => $institusi->nama_pendamping,
            'no_telp_pendamping' => $institusi->no_telp_pendamping,
            'qrcode' => $qrCode ? [
                'id' => $qrCode->id,
                'token' => $qrCode->token,
                'url' => $qrImageSrc,
            ] : null,
            'cabangLomba' => $institusi->cabangLomba->map(function ($cabang) {
                return [
                    'id' => $cabang->id,
                    'nama_cabang' => $cabang->nama_cabang,
                    'kategori_lomba' => $cabang->kategori_lomba,
                    'nama_lomba' => $cabang->nama_lomba,
                    'lokasi_lomba' => $cabang->lokasi_lomba,
                    'tanggal_pelaksanaan' => $cabang->tanggal_pelaksanaan,
                    'tanggal_mulai' => $cabang->tanggal_pelaksanaan,
                    'tanggal_selesai' => null,
                    'jumlah_peserta' => $cabang->jumlah_peserta,
                    'konsumsi_harian_count' => $cabang->konsumsiHarian->count(),
                    'konsumsi_summary' => [
                        'total' => $cabang->konsumsiHarian->count(),
                        'completed' => $cabang->konsumsiHarian->where('sudah_diambil', true)->count(),
                        'pending' => $cabang->konsumsiHarian->where('sudah_diambil', false)->count(),
                    ],
                ];
            }),
        ];

        return Inertia::render('institusi/show', [
            'institusi' => $institusiData
        ]);
    }
    public function edit(Institusi $institusi)
    {
        return Inertia::render('institusi/edit', ['institusi' => $institusi]);
    }
    public function update(Request $request, Institusi $institusi)
    {
        $validated = $request->validate([
            'nama_institusi' => 'required|string|max:255',
            'alamat' => 'required|string',
            'kota' => 'required|string|max:100',
            'provinsi' => 'required|string|max:100',
            'kode_pos' => 'nullable|string|max:10',
            'no_telp_institusi' => 'required|string|max:20',
            'email_institusi' => 'nullable|email|max:255',
            'no_telp_pendamping' => 'nullable|string|max:20',
            'nama_pendamping' => 'nullable|string|max:255',
        ]);

        $institusi->update($validated);

        return redirect()->route('institusi.index')
            ->with('message', 'Institusi berhasil diperbarui');
    }
    public function destroy(Institusi $institusi)
    {
        DB::beginTransaction();
        try {
            $institusi->qrCodes()->delete();
            foreach ($institusi->cabangLomba as $cabang) {
                $cabang->konsumsiHarian()->delete();
                $cabang->delete();
            }
            $institusi->delete();

            DB::commit();

            return redirect()->route('institusi.index')
                ->with('message', 'Institusi berhasil dihapus');
        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Error deleting institusi: ' . $e->getMessage());

            return back()
                ->withErrors(['error' => 'Gagal menghapus institusi: ' . $e->getMessage()]);
        }
    }
    public function showCabangLomba(Institusi $institusi)
    {
        $institusi->load([
            'cabangLomba' => function ($query) {
                $query->orderBy('created_at', 'desc')
                    ->withCount('konsumsiHarian')
                    ->with(['konsumsiHarian' => function ($q) {
                        $q->orderBy('tanggal', 'asc')
                            ->select('id', 'cabang_lomba_id', 'tanggal', 'hari_ke');
                    }]);
            }
        ]);

        return Inertia::render('institusi/cabang-lomba', [
            'institusi' => [
                'id' => $institusi->id,
                'nama_institusi' => $institusi->nama_institusi,
                'kota' => $institusi->kota,
                'provinsi' => $institusi->provinsi,
                'nama_pendamping' => $institusi->nama_pendamping,
            ],
            'cabang_lomba' => $institusi->cabangLomba->map(function ($cabang) {
                // Ambil tanggal dari konsumsi_harian pertama jika ada
                $firstKonsumsi = $cabang->konsumsiHarian->first();
                $tanggalPelaksanaan = null;

                if ($firstKonsumsi && $firstKonsumsi->tanggal) {
                    $tanggalPelaksanaan = $firstKonsumsi->tanggal->format('Y-m-d');
                } elseif ($cabang->tanggal_pelaksanaan) {
                    $tanggalPelaksanaan = $cabang->tanggal_pelaksanaan->format('Y-m-d');
                }

                return [
                    'id' => $cabang->id,
                    'nama_cabang' => $cabang->nama_cabang,
                    'kategori_lomba' => $cabang->kategori_lomba,
                    'nama_lomba' => $cabang->nama_lomba,
                    'lokasi_lomba' => $cabang->lokasi_lomba,
                    'tanggal_pelaksanaan' => $tanggalPelaksanaan,
                    'jumlah_peserta' => $cabang->jumlah_peserta,
                    'detail_peserta' => $cabang->detail_peserta,
                    'keterangan' => $cabang->keterangan,
                    'konsumsi_harian_count' => $cabang->konsumsi_harian_count,
                    'created_at' => $cabang->created_at->format('Y-m-d H:i:s'),
                ];
            })
        ]);
    }

    public function createCabangLomba(Institusi $institusi)
    {
        $existingLomba = CabangLomba::select('nama_lomba', 'kategori_lomba', 'lokasi_lomba')
            ->whereNotNull('nama_lomba')
            ->distinct()
            ->get()
            ->groupBy('kategori_lomba');

        return Inertia::render('institusi/cabang-lomba-create', [
            'institusi' => [
                'id' => $institusi->id,
                'nama_institusi' => $institusi->nama_institusi,
                'kota' => $institusi->kota,
                'provinsi' => $institusi->provinsi,
            ],
            'existing_lomba' => $existingLomba
        ]);
    }
    public function storeCabangLomba(Request $request, Institusi $institusi)
    {
        $validated = $request->validate([
            'nama_cabang' => 'required|string|max:255',
            'kategori_lomba' => 'required|string|max:100',
            'nama_lomba' => 'required|string|max:255',
            'lokasi_lomba' => 'required|string|max:255',
            'tanggal_pelaksanaan' => 'required|date',
            'jumlah_peserta' => 'nullable|integer|min:1',
            'detail_peserta' => 'nullable|string|max:1000',
            'keterangan' => 'nullable|string|max:1000',
        ]);

        DB::beginTransaction();
        try {
            $cabangLomba = $institusi->cabangLomba()->create($validated);
            $tanggal = Carbon::parse($validated['tanggal_pelaksanaan'])->toDateString();

            KonsumsiHarian::create([
                'cabang_lomba_id' => $cabangLomba->id,
                'tanggal' => $tanggal,
                'hari_ke' => 1,
                'makanan_pagi' => false,
                'makanan_siang' => false,
                'makanan_sore' => false,
                'makanan_malam' => false,
                'snack_pagi' => false,
                'snack_siang' => false,
                'snack_sore' => false,
                'snack_malam' => false,
                'jml_makanan_pagi' => 0,
                'jml_makanan_siang' => 0,
                'jml_makanan_sore' => 0,
                'jml_makanan_malam' => 0,
                'jml_snack_pagi' => 0,
                'jml_snack_siang' => 0,
                'jml_snack_sore' => 0,
                'jml_snack_malam' => 0,
                'sudah_diambil' => false,
            ]);

            DB::commit();

            return redirect()
                ->route('institusi.cabang-lomba.show', [$institusi, $cabangLomba])
                ->with('message', 'Cabang lomba berhasil ditambahkan. Silakan atur jumlah konsumsi per hari.');
        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Error creating cabang lomba: ' . $e->getMessage());

            return back()
                ->withErrors(['error' => 'Gagal membuat cabang lomba: ' . $e->getMessage()])
                ->withInput();
        }
    }
    public function showCabangLombaDetail(Institusi $institusi, CabangLomba $cabangLomba)
    {
        if ($cabangLomba->institusi_id !== $institusi->id) {
            abort(404);
        }
        $cabangLomba->load([
            'konsumsiHarian' => function ($query) {
                $query->orderBy('tanggal', 'asc');
            }
        ]);

        return Inertia::render('institusi/cabang-lomba-show', [
            'institusi' => [
                'id' => $institusi->id,
                'nama_institusi' => $institusi->nama_institusi,
            ],
            'cabang_lomba' => [
                'id' => $cabangLomba->id,
                'nama_cabang' => $cabangLomba->nama_cabang,
                'kategori_lomba' => $cabangLomba->kategori_lomba,
                'nama_lomba' => $cabangLomba->nama_lomba,
                'lokasi_lomba' => $cabangLomba->lokasi_lomba,
                'tanggal_pelaksanaan' => $cabangLomba->tanggal_pelaksanaan,
                'jumlah_peserta' => $cabangLomba->jumlah_peserta,
                'detail_peserta' => $cabangLomba->detail_peserta,
                'keterangan' => $cabangLomba->keterangan,
                'konsumsi_harian' => $cabangLomba->konsumsiHarian->map(function ($kh) {
                    $tanggalVal = $kh->tanggal;
                    if ($tanggalVal instanceof \DateTime || (is_object($tanggalVal) && method_exists($tanggalVal, 'format'))) {
                        $tanggalStr = $tanggalVal->format('Y-m-d');
                    } elseif (is_string($tanggalVal) && $tanggalVal !== '') {
                        $tanggalStr = $tanggalVal;
                    } else {
                        $tanggalStr = null;
                    }

                    return [
                        'id' => $kh->id,
                        'tanggal' => $tanggalStr,
                        'hari_ke' => $kh->hari_ke,
                        'jml_makanan_pagi' => $kh->jml_makanan_pagi ?? 0,
                        'jml_makanan_siang' => $kh->jml_makanan_siang ?? 0,
                        'jml_makanan_sore' => $kh->jml_makanan_sore ?? 0,
                        'jml_makanan_malam' => $kh->jml_makanan_malam ?? 0,
                        'jml_snack_pagi' => $kh->jml_snack_pagi ?? 0,
                        'jml_snack_siang' => $kh->jml_snack_siang ?? 0,
                        'jml_snack_sore' => $kh->jml_snack_sore ?? 0,
                        'jml_snack_malam' => $kh->jml_snack_malam ?? 0,
                        'sudah_diambil' => (bool) ($kh->sudah_diambil ?? false),
                        'overall_status' => $kh->overall_status,
                    ];
                })->values()->toArray(),
            ],
        ]);
    }
    public function editCabangLomba(Institusi $institusi, CabangLomba $cabangLomba)
    {
        if ($cabangLomba->institusi_id !== $institusi->id) {
            abort(404);
        }

        return Inertia::render('inst6itusi/cabang-lomba-edit', [
            'institusi' => [
                'id' => $institusi->id,
                'nama_institusi' => $institusi->nama_institusi,
            ],
            'cabang_lomba' => [
                'id' => $cabangLomba->id,
                'nama_cabang' => $cabangLomba->nama_cabang,
                'kategori_lomba' => $cabangLomba->kategori_lomba,
                'nama_lomba' => $cabangLomba->nama_lomba,
                'lokasi_lomba' => $cabangLomba->lokasi_lomba,
                'tanggal_mulai' => $cabangLomba->tanggal_mulai,
                'tanggal_selesai' => $cabangLomba->tanggal_selesai,
                'jumlah_peserta' => $cabangLomba->jumlah_peserta,
                'detail_peserta' => $cabangLomba->detail_peserta,
                'keterangan' => $cabangLomba->keterangan,
            ]
        ]);
    }
    public function updateCabangLomba(Request $request, Institusi $institusi, CabangLomba $cabangLomba)
    {
        if ($cabangLomba->institusi_id !== $institusi->id) {
            abort(404);
        }

        $validated = $request->validate([
            'nama_cabang' => 'required|string|max:255',
            'kategori_lomba' => 'required|string|max:100',
            'nama_lomba' => 'required|string|max:255',
            'lokasi_lomba' => 'required|string|max:255',
            'tanggal_pelaksanaan' => 'required|date',
            'jumlah_peserta' => 'nullable|integer|min:1',
            'detail_peserta' => 'nullable|string|max:1000',
            'keterangan' => 'nullable|string|max:1000',
        ]);

        DB::beginTransaction();
        try {
            $oldTanggal = $cabangLomba->tanggal_pelaksanaan;
            $newTanggal = $validated['tanggal_pelaksanaan'];
            $jumlahPeserta = $validated['jumlah_peserta'] ?? 0;
            $cabangLomba->update($validated);
            $konsumsi = $cabangLomba->konsumsiHarian()->first();

            if (!$konsumsi) {
                KonsumsiHarian::create([
                    'cabang_lomba_id' => $cabangLomba->id,
                    'tanggal' => $newTanggal,
                    'hari_ke' => 1,
                    'makanan_pagi' => false,
                    'makanan_siang' => false,
                    'makanan_sore' => false,
                    'makanan_malam' => false,
                    'snack_pagi' => false,
                    'snack_siang' => false,
                    'snack_sore' => false,
                    'snack_malam' => false,
                    'jml_makanan_pagi' => $jumlahPeserta,
                    'jml_makanan_siang' => $jumlahPeserta,
                    'jml_makanan_sore' => $jumlahPeserta,
                    'jml_makanan_malam' => $jumlahPeserta,
                    'jml_snack_pagi' => $jumlahPeserta,
                    'jml_snack_siang' => $jumlahPeserta,
                    'jml_snack_sore' => $jumlahPeserta,
                    'jml_snack_malam' => $jumlahPeserta,
                    'sudah_diambil' => false,
                    'catatan' => null
                ]);
            } elseif ($oldTanggal != $newTanggal) {
                $konsumsi->update([
                    'tanggal' => $newTanggal,
                    'hari_ke' => 1,
                    'makanan_pagi' => false,
                    'makanan_siang' => false,
                    'makanan_sore' => false,
                    'makanan_malam' => false,
                    'snack_pagi' => false,
                    'snack_siang' => false,
                    'snack_sore' => false,
                    'snack_malam' => false,
                    'jml_makanan_pagi' => $jumlahPeserta,
                    'jml_makanan_siang' => $jumlahPeserta,
                    'jml_makanan_sore' => $jumlahPeserta,
                    'jml_makanan_malam' => $jumlahPeserta,
                    'jml_snack_pagi' => $jumlahPeserta,
                    'jml_snack_siang' => $jumlahPeserta,
                    'jml_snack_sore' => $jumlahPeserta,
                    'jml_snack_malam' => $jumlahPeserta,
                    'sudah_diambil' => false,
                    'catatan' => null,
                    'makanan_pagi_diambil_pada' => null,
                    'makanan_siang_diambil_pada' => null,
                    'makanan_sore_diambil_pada' => null,
                    'makanan_malam_diambil_pada' => null,
                    'snack_pagi_diambil_pada' => null,
                    'snack_siang_diambil_pada' => null,
                    'snack_sore_diambil_pada' => null,
                    'snack_malam_diambil_pada' => null,
                    'diambil_pada' => null,
                ]);
            } else {
                $konsumsi->update([
                    'jml_makanan_pagi' => $jumlahPeserta,
                    'jml_makanan_siang' => $jumlahPeserta,
                    'jml_makanan_sore' => $jumlahPeserta,
                    'jml_makanan_malam' => $jumlahPeserta,
                    'jml_snack_pagi' => $jumlahPeserta,
                    'jml_snack_siang' => $jumlahPeserta,
                    'jml_snack_sore' => $jumlahPeserta,
                    'jml_snack_malam' => $jumlahPeserta,
                ]);
            }

            DB::commit();
            return redirect()
                ->route('institusi.cabang-lomba.show', [$institusi, $cabangLomba])
                ->with('message', 'Cabang lomba berhasil diperbarui');
        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Error updating cabang lomba: ' . $e->getMessage());
            return back()
                ->withErrors(['error' => 'Gagal memperbarui cabang lomba: ' . $e->getMessage()])
                ->withInput();
        }
    }
    public function destroyCabangLomba(Institusi $institusi, CabangLomba $cabangLomba)
    {
        if ($cabangLomba->institusi_id !== $institusi->id) {
            abort(404);
        }

        DB::beginTransaction();
        try {
            $cabangLomba->konsumsiHarian()->delete();
            $cabangLomba->delete();

            DB::commit();

            return redirect()
                ->route('institusi.cabang-lomba.index', $institusi)
                ->with('message', 'Cabang lomba berhasil dihapus');
        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Error deleting cabang lomba: ' . $e->getMessage());

            return back()
                ->withErrors(['error' => 'Gagal menghapus cabang lomba: ' . $e->getMessage()]);
        }
    }
    public function editKonsumsiCabang(Institusi $institusi, CabangLomba $cabangLomba, KonsumsiHarian $konsumsiHarian)
    {
        if ($cabangLomba->institusi_id !== $institusi->id) {
            abort(404);
        }

        if ($konsumsiHarian->cabang_lomba_id !== $cabangLomba->id) {
            abort(404);
        }

        return Inertia::render('institusi/cabang-lomba-konsumsi-edit', [
            'cabang_lomba' => [
                'id' => $cabangLomba->id,
                'nama_cabang' => $cabangLomba->nama_cabang,
                'kategori_lomba' => $cabangLomba->kategori_lomba,
                'nama_lomba' => $cabangLomba->nama_lomba,
                'institusi' => [
                    'id' => $institusi->id,
                    'nama_institusi' => $institusi->nama_institusi,
                    'nama_pendamping' => $institusi->nama_pendamping,
                ]
            ],
            'konsumsi' => [
                'id' => $konsumsiHarian->id,
                'tanggal' => (is_object($konsumsiHarian->tanggal) && method_exists($konsumsiHarian->tanggal, 'format'))
                    ? $konsumsiHarian->tanggal->format('Y-m-d')
                    : (string) $konsumsiHarian->tanggal,
                'hari_ke' => $konsumsiHarian->hari_ke,
                'jml_makanan_pagi' => $konsumsiHarian->jml_makanan_pagi,
                'jml_makanan_siang' => $konsumsiHarian->jml_makanan_siang,
                'jml_makanan_sore' => $konsumsiHarian->jml_makanan_sore,
                'jml_makanan_malam' => $konsumsiHarian->jml_makanan_malam,
                'jml_snack_pagi' => $konsumsiHarian->jml_snack_pagi,
                'jml_snack_siang' => $konsumsiHarian->jml_snack_siang,
                'jml_snack_sore' => $konsumsiHarian->jml_snack_sore,
                'jml_snack_malam' => $konsumsiHarian->jml_snack_malam,
                'catatan' => $konsumsiHarian->catatan,
            ]
        ]);
    }
    public function updateKonsumsiCabang(Request $request, Institusi $institusi, CabangLomba $cabangLomba, KonsumsiHarian $konsumsiHarian)
    {
        if ($cabangLomba->institusi_id !== $institusi->id) {
            abort(404);
        }

        if ($konsumsiHarian->cabang_lomba_id !== $cabangLomba->id) {
            abort(404);
        }

        $validated = $request->validate([
            'jml_makanan_pagi' => 'required|integer|min:0',
            'jml_makanan_siang' => 'required|integer|min:0',
            'jml_makanan_sore' => 'required|integer|min:0',
            'jml_makanan_malam' => 'required|integer|min:0',
            'jml_snack_pagi' => 'required|integer|min:0',
            'jml_snack_siang' => 'required|integer|min:0',
            'jml_snack_sore' => 'required|integer|min:0',
            'jml_snack_malam' => 'required|integer|min:0',
            'catatan' => 'nullable|string',
        ]);

        $konsumsiHarian->update($validated);

        return redirect()
            ->route('institusi.cabang-lomba.show', [$institusi, $cabangLomba])
            ->with('message', 'Data konsumsi berhasil diperbarui');
    }
    public function showQRCode(Institusi $institusi)
    {
        try {
            $institusi->load('qrCodes');
            $qrCode = $institusi->qrCodes->first();

            if (!$qrCode) {
                $qrCode = $this->generateQRCode($institusi);
                $institusi->refresh();
                $qrCode = $institusi->qrCodes->first();
            }

            $verifyUrl = route('konsumsi.verify', ['token' => $qrCode->token]);
            $qrImageSrc = $this->buildQRCodeImage($verifyUrl, self::MAX_QR_SIZE);

            return Inertia::render('institusi/qrcode', [
                'institusi' => [
                    'id' => $institusi->id,
                    'nama_institusi' => $institusi->nama_institusi,
                    'nama_pendamping' => $institusi->nama_pendamping,
                    'qrcode' => [
                        'id' => $qrCode->id,
                        'token' => $qrCode->token,
                        'url' => $qrImageSrc,
                        'download_png_url' => route('institusi.qrcode.download', ['institusi' => $institusi->id, 'format' => 'png']),
                        'download_pdf_url' => route('institusi.qrcode.download', ['institusi' => $institusi->id, 'format' => 'pdf']),
                    ]
                ],
                'verifyUrl' => $verifyUrl
            ]);
        } catch (\Throwable $e) {
            Log::error('Error showing QR Code: ' . $e->getMessage(), [
                'institusi_id' => $institusi->id,
                'trace' => $e->getTraceAsString()
            ]);

            return back()->with('error', 'Gagal menampilkan QR Code: ' . $e->getMessage());
        }
    }
    public function downloadQRCode(Request $request, Institusi $institusi)
    {
        try {
            $institusi->load('qrCodes:id,institusi_id,token,url_qr');
            $qrCode = $institusi->qrCodes->first();

            if (!$qrCode) {
                $qrCode = $this->generateQRCode($institusi);
                $institusi->refresh();
                $qrCode = $institusi->qrCodes->first();
            }

            if (!$qrCode) {
                throw new \Exception('Gagal membuat QR Code');
            }

            $format = strtolower($request->query('format', 'png'));
            if (!in_array($format, ['png', 'jpg', 'jpeg', 'pdf'])) {
                $format = 'png';
            }

            $dataUrl = route('konsumsi.verify', ['token' => $qrCode->token]);
            $filenameBase = 'QR_' . str_replace(' ', '_', $institusi->nama_institusi);
            if ($format === 'pdf') {
                $qrImageSrc = $this->buildQRCodeImage($dataUrl, self::MAX_QR_SIZE);

                return response()->json([
                    'success' => true,
                    'data' => [
                        'qrImageSrc' => $qrImageSrc,
                        'institusi' => [
                            'nama_institusi' => $institusi->nama_institusi,
                            'nama_pendamping' => $institusi->nama_pendamping,
                        ],
                        'qrcode' => [
                            'token' => $qrCode->token,
                        ],
                        'verifyUrl' => $dataUrl,
                        'filename' => $filenameBase . '.pdf'
                    ]
                ], 200, [
                    'Content-Type' => 'application/json',
                ]);
            }
            $qrBase64 = $this->buildQRCodeImage($dataUrl, self::MAX_QR_SIZE);

            if (strpos($qrBase64, ',') !== false) {
                $imageData = explode(',', $qrBase64)[1];
            } else {
                $imageData = $qrBase64;
            }

            if (empty($imageData)) {
                throw new \Exception('Failed to extract QR code data');
            }

            $imageData = base64_decode($imageData);

            if ($imageData === false) {
                throw new \Exception('Failed to decode base64 image data');
            }

            if (in_array($format, ['jpg', 'jpeg'])) {
                $imageData = $this->convertPngToJpg($imageData);
                $mimeType = 'image/jpeg';
                $extension = 'jpg';
            } else {
                $mimeType = 'image/png';
                $extension = 'png';
            }

            $filename = $filenameBase . '.' . $extension;

            return response($imageData, 200)
                ->header('Content-Type', $mimeType)
                ->header('Content-Disposition', 'attachment; filename="' . $filename . '"')
                ->header('Content-Length', strlen($imageData))
                ->header('Cache-Control', 'no-cache, no-store, must-revalidate')
                ->header('Pragma', 'no-cache')
                ->header('Expires', '0');
        } catch (\Throwable $e) {
            Log::error('Failed to download QR code: ' . $e->getMessage(), [
                'institusi_id' => $institusi->id,
                'format' => $format ?? 'unknown',
                'trace' => $e->getTraceAsString()
            ]);

            if ($request->expectsJson() || ($format ?? '') === 'pdf') {
                return response()->json([
                    'success' => false,
                    'message' => 'Gagal mengunduh QR Code: ' . $e->getMessage()
                ], 500);
            }

            return response('Gagal mengunduh QR Code: ' . $e->getMessage(), 500)
                ->header('Content-Type', 'text/plain');
        }
    }
    public function regenerateQRCode(Institusi $institusi)
    {
        try {
            $institusi->qrCodes()->delete();
            $this->generateQRCode($institusi);

            return response()->json([
                'success' => true,
                'message' => 'QR Code berhasil diperbarui'
            ]);
        } catch (\Throwable $e) {
            Log::error('Error regenerating QR code: ' . $e->getMessage(), [
                'institusi_id' => $institusi->id,
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal generate QR Code: ' . $e->getMessage()
            ], 500);
        }
    }
    public function getQRCodeData(Institusi $institusi)
    {
        try {
            $institusi->load('qrCodes:id,institusi_id,token,url_qr');
            $qrCode = $institusi->qrCodes->first();

            if (!$qrCode) {
                $qrCode = $this->generateQRCode($institusi);
                $institusi->refresh();
                $qrCode = $institusi->qrCodes->first();
            }

            $verifyUrl = route('konsumsi.verify', ['token' => $qrCode->token]);
            $qrBase64 = $this->buildQRCodeImage($verifyUrl, self::MAX_QR_SIZE);

            return response()->json([
                'success' => true,
                'data' => [
                    'institusi' => [
                        'nama_institusi' => $institusi->nama_institusi,
                        'kota' => $institusi->kota,
                        'provinsi' => $institusi->provinsi,
                        'nama_pendamping' => $institusi->nama_pendamping,
                    ],
                    'qrCode' => [
                        'token' => $qrCode->token,
                        'url' => $verifyUrl,
                    ],
                    'qrImageSrc' => $qrBase64,
                    'verifyUrl' => $verifyUrl,
                    'generatedAt' => now()->format('d/m/Y H:i'),
                    'filename' => 'QR_' . str_replace(' ', '_', $institusi->nama_institusi) . '.pdf'
                ]
            ]);
        } catch (\Throwable $e) {
            Log::error('Failed to get QR code data: ' . $e->getMessage(), [
                'institusi_id' => $institusi->id,
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal mendapatkan data QR Code: ' . $e->getMessage()
            ], 500);
        }
    }
    public function verify(string $token)
    {
        try {
            $institusi = Institusi::whereHas('qrCodes', function ($q) use ($token) {
                $q->where('token', $token);
            })
                ->with(['cabangLomba.konsumsiHarian'])
                ->first();

            if (!$institusi) {
                return Inertia::render('konsumsi/verify', [
                    'error' => 'QR Code tidak valid atau institusi tidak ditemukan.',
                    'token' => $token,
                    'institusi' => null,
                    'cabang_lomba' => [],
                    'isAuthenticated' => Auth::check(),
                ]);
            }

            $cabangData = $institusi->cabangLomba->map(function ($cabang) {
                $tanggalMulai = $cabang->tanggal_mulai
                    ? Carbon::parse($cabang->tanggal_mulai)->startOfDay()
                    : ($cabang->tanggal_pelaksanaan
                        ? Carbon::parse($cabang->tanggal_pelaksanaan)->startOfDay()
                        : null);

                $tanggalSelesai = $cabang->tanggal_selesai
                    ? Carbon::parse($cabang->tanggal_selesai)->startOfDay()
                    : $tanggalMulai;

                if (!$tanggalMulai) {
                    return null;
                }
                $konsumsiFiltered = $cabang->konsumsiHarian
                    ->map(function ($konsumsi) use ($tanggalMulai, $tanggalSelesai) {
                        $konsumsiDate = Carbon::parse($konsumsi->tanggal)->startOfDay();
                        $hariKe = null;

                        if (
                            $konsumsiDate->greaterThanOrEqualTo($tanggalMulai) &&
                            $konsumsiDate->lessThanOrEqualTo($tanggalSelesai)
                        ) {
                            $hariKe = $konsumsiDate->diffInDays($tanggalMulai) + 1;
                        }

                        return [
                            'id' => $konsumsi->id,
                            'tanggal' => $konsumsi->tanggal,
                            'hari_ke' => $hariKe,
                            'overall_status' => $konsumsi->overall_status,
                            'total_makanan' => $konsumsi->total_makanan,
                            'total_snack' => $konsumsi->total_snack,
                            'sessions' => [
                                'makanan_pagi' => [
                                    'status' => (bool) $konsumsi->makanan_pagi,
                                    'jumlah' => (int) $konsumsi->jml_makanan_pagi,
                                    'diambil_pada' => $konsumsi->makanan_pagi_diambil_pada,
                                ],
                                'snack_pagi' => [
                                    'status' => (bool) $konsumsi->snack_pagi,
                                    'jumlah' => (int) $konsumsi->jml_snack_pagi,
                                    'diambil_pada' => $konsumsi->snack_pagi_diambil_pada,
                                ],
                                'makanan_siang' => [
                                    'status' => (bool) $konsumsi->makanan_siang,
                                    'jumlah' => (int) $konsumsi->jml_makanan_siang,
                                    'diambil_pada' => $konsumsi->makanan_siang_diambil_pada,
                                ],
                                'snack_siang' => [
                                    'status' => (bool) $konsumsi->snack_siang,
                                    'jumlah' => (int) $konsumsi->jml_snack_siang,
                                    'diambil_pada' => $konsumsi->snack_siang_diambil_pada,
                                ],
                                'makanan_sore' => [
                                    'status' => (bool) $konsumsi->makanan_sore,
                                    'jumlah' => (int) $konsumsi->jml_makanan_sore,
                                    'diambil_pada' => $konsumsi->makanan_sore_diambil_pada,
                                ],
                                'snack_sore' => [
                                    'status' => (bool) $konsumsi->snack_sore,
                                    'jumlah' => (int) $konsumsi->jml_snack_sore,
                                    'diambil_pada' => $konsumsi->snack_sore_diambil_pada,
                                ],
                                'makanan_malam' => [
                                    'status' => (bool) $konsumsi->makanan_malam,
                                    'jumlah' => (int) $konsumsi->jml_makanan_malam,
                                    'diambil_pada' => $konsumsi->makanan_malam_diambil_pada,
                                ],
                                'snack_malam' => [
                                    'status' => (bool) $konsumsi->snack_malam,
                                    'jumlah' => (int) $konsumsi->jml_snack_malam,
                                    'diambil_pada' => $konsumsi->snack_malam_diambil_pada,
                                ],
                            ],
                        ];
                    })
                    ->sortBy('tanggal')
                    ->values();

                return [
                    'id' => $cabang->id,
                    'nama_cabang' => $cabang->nama_cabang,
                    'kategori_lomba' => $cabang->kategori_lomba,
                    'nama_lomba' => $cabang->nama_lomba,
                    'lokasi_lomba' => $cabang->lokasi_lomba,
                    'tanggal_mulai' => $tanggalMulai->format('Y-m-d'),
                    'tanggal_selesai' => $tanggalSelesai->format('Y-m-d'),
                    'tanggal_pelaksanaan' => $cabang->tanggal_pelaksanaan ? $cabang->tanggal_pelaksanaan->format('Y-m-d') : null,
                    'jumlah_peserta' => $cabang->jumlah_peserta,
                    'konsumsi_harian' => $konsumsiFiltered,
                ];
            })->filter()->values();

            return Inertia::render('konsumsi/verify', [
                'institusi' => [
                    'id' => $institusi->id,
                    'nama_institusi' => $institusi->nama_institusi,
                    'nama_pendamping' => $institusi->nama_pendamping,
                    'kota' => $institusi->kota,
                    'provinsi' => $institusi->provinsi,
                ],
                'cabang_lomba' => $cabangData,
                'token' => $token,
                'isAuthenticated' => Auth::check(),
                'currentDate' => now()->format('Y-m-d'),
                'currentTime' => now()->format('H:i'),
            ]);
        } catch (\Throwable $e) {
            Log::error('Error in verify method: ' . $e->getMessage(), [
                'token' => $token,
                'trace' => $e->getTraceAsString()
            ]);

            return Inertia::render('konsumsi/verify', [
                'error' => 'Terjadi kesalahan saat memuat data. Silakan coba lagi.',
                'token' => $token,
                'institusi' => null,
                'cabang_lomba' => [],
                'isAuthenticated' => Auth::check(),
            ]);
        }
    }
    public function updateConsumptionStatus(Request $request, string $token)
    {
        if (!Auth::check()) {
            return response()->json([
                'success' => false,
                'message' => 'Anda harus login untuk mengupdate status konsumsi'
            ], 401);
        }

        try {
            $request->validate([
                'konsumsi_harian_id' => 'required|exists:konsumsi_harian,id',
                'session' => 'required|string|in:makanan_pagi,makanan_siang,makanan_sore,makanan_malam,snack_pagi,snack_siang,snack_sore,snack_malam',
                'status' => 'required|boolean',
                'jumlah' => 'nullable|integer|min:0',
            ]);

            $konsumsi = KonsumsiHarian::with('cabangLomba.institusi.qrCodes')
                ->findOrFail($request->konsumsi_harian_id);

            $validToken = $konsumsi->cabangLomba->institusi->qrCodes
                ->where('token', $token)
                ->first();

            if (!$validToken) {
                return response()->json([
                    'success' => false,
                    'message' => 'Token tidak valid untuk konsumsi ini'
                ], 403);
            }

            $session = $request->input('session');
            $status = $request->input('status');
            $jumlah = $request->input('jumlah', 0);

            $updateData = [
                $session => $status,
            ];

            if ($request->has('jumlah')) {
                $jumlahField = 'jml_' . $session;
                $updateData[$jumlahField] = $jumlah;
            }

            if ($status) {
                $timestampField = $session . '_diambil_pada';
                $updateData[$timestampField] = now();
            } else {
                $timestampField = $session . '_diambil_pada';
                $updateData[$timestampField] = null;
            }

            $konsumsi->update($updateData);
            $allCompleted = true;
            $sessions = [
                'makanan_pagi',
                'makanan_siang',
                'makanan_sore',
                'makanan_malam',
                'snack_pagi',
                'snack_siang',
                'snack_sore',
                'snack_malam'
            ];

            foreach ($sessions as $sess) {
                $jumlahField = 'jml_' . $sess;
                if ($konsumsi->$jumlahField > 0 && !$konsumsi->$sess) {
                    $allCompleted = false;
                    break;
                }
            }

            if ($allCompleted && !$konsumsi->sudah_diambil) {
                $konsumsi->update([
                    'sudah_diambil' => true,
                    'diambil_pada' => now(),
                ]);
            } elseif (!$allCompleted && $konsumsi->sudah_diambil) {
                $konsumsi->update([
                    'sudah_diambil' => false,
                    'diambil_pada' => null,
                ]);
            }

            return response()->json([
                'success' => true,
                'message' => 'Status konsumsi berhasil diperbarui',
                'data' => [
                    'id' => $konsumsi->id,
                    $session => $konsumsi->$session,
                    'jml_' . $session => $konsumsi->{'jml_' . $session},
                    $session . '_diambil_pada' => $konsumsi->{$session . '_diambil_pada'},
                    'sudah_diambil' => (bool) $konsumsi->sudah_diambil,
                ]
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Data tidak valid',
                'errors' => $e->errors()
            ], 422);
        } catch (\Throwable $e) {
            Log::error('Error updating consumption status: ' . $e->getMessage(), [
                'token' => $token,
                'request' => $request->all(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan saat mengupdate status: ' . $e->getMessage()
            ], 500);
        }
    }
    public function getConsumptionDetail(Request $request, string $token)
    {
        try {
            $request->validate([
                'cabang_lomba_id' => 'required|exists:cabang_lomba,id',
                'tanggal' => 'required|date',
            ]);

            $institusi = Institusi::whereHas('qrCodes', function ($q) use ($token) {
                $q->where('token', $token);
            })->first();

            if (!$institusi) {
                return response()->json([
                    'success' => false,
                    'message' => 'Token tidak valid'
                ], 404);
            }

            $konsumsi = KonsumsiHarian::where('cabang_lomba_id', $request->cabang_lomba_id)
                ->whereDate('tanggal', $request->tanggal)
                ->with('cabangLomba')
                ->first();

            if (!$konsumsi) {
                return response()->json([
                    'success' => false,
                    'message' => 'Data konsumsi tidak ditemukan untuk tanggal ini'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $konsumsi->id,
                    'tanggal' => $konsumsi->tanggal,
                    'hari_ke' => $konsumsi->hari_ke,
                    'cabang_lomba' => [
                        'id' => $konsumsi->cabangLomba->id,
                        'nama_cabang' => $konsumsi->cabangLomba->nama_cabang,
                    ],
                    'sessions' => [
                        'makanan_pagi' => [
                            'status' => (bool) $konsumsi->makanan_pagi,
                            'jumlah' => (int) $konsumsi->jml_makanan_pagi,
                            'diambil_pada' => $konsumsi->makanan_pagi_diambil_pada,
                        ],
                        'makanan_siang' => [
                            'status' => (bool) $konsumsi->makanan_siang,
                            'jumlah' => (int) $konsumsi->jml_makanan_siang,
                            'diambil_pada' => $konsumsi->makanan_siang_diambil_pada,
                        ],
                        'makanan_sore' => [
                            'status' => (bool) $konsumsi->makanan_sore,
                            'jumlah' => (int) $konsumsi->jml_makanan_sore,
                            'diambil_pada' => $konsumsi->makanan_sore_diambil_pada,
                        ],
                        'makanan_malam' => [
                            'status' => (bool) $konsumsi->makanan_malam,
                            'jumlah' => (int) $konsumsi->jml_makanan_malam,
                            'diambil_pada' => $konsumsi->makanan_malam_diambil_pada,
                        ],
                        'snack_pagi' => [
                            'status' => (bool) $konsumsi->snack_pagi,
                            'jumlah' => (int) $konsumsi->jml_snack_pagi,
                            'diambil_pada' => $konsumsi->snack_pagi_diambil_pada,
                        ],
                        'snack_siang' => [
                            'status' => (bool) $konsumsi->snack_siang,
                            'jumlah' => (int) $konsumsi->jml_snack_siang,
                            'diambil_pada' => $konsumsi->snack_siang_diambil_pada,
                        ],
                        'snack_sore' => [
                            'status' => (bool) $konsumsi->snack_sore,
                            'jumlah' => (int) $konsumsi->jml_snack_sore,
                            'diambil_pada' => $konsumsi->snack_sore_diambil_pada,
                        ],
                        'snack_malam' => [
                            'status' => (bool) $konsumsi->snack_malam,
                            'jumlah' => (int) $konsumsi->jml_snack_malam,
                            'diambil_pada' => $konsumsi->snack_malam_diambil_pada,
                        ],
                    ],
                    'sudah_diambil' => (bool) $konsumsi->sudah_diambil,
                    'diambil_pada' => $konsumsi->diambil_pada,
                ]
            ]);
        } catch (\Throwable $e) {
            Log::error('Error getting consumption detail: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan saat mengambil data'
            ], 500);
        }
    }
    protected function generateQRCode(Institusi $institusi)
    {
        try {
            $institusi->qrCodes()->delete();

            $token = Str::random(32);
            $url = route('konsumsi.verify', ['token' => $token]);

            $qrCode = QRCode::create([
                'institusi_id' => $institusi->id,
                'url_qr' => $url,
                'token' => $token,
            ]);

            $this->buildQRCodeImage($url);

            Log::info('QR Code generated successfully', [
                'institusi_id' => $institusi->id,
                'token' => substr($token, 0, 8) . '...'
            ]);

            return $qrCode;
        } catch (\Throwable $e) {
            Log::error('Failed to generate QR code:', [
                'institusi_id' => $institusi->id,
                'error' => $e->getMessage(),
            ]);
            throw $e;
        }
    }
    protected function buildQRCodeImage(string $data, int $size = 600): string
    {
        $oldMemoryLimit = ini_get('memory_limit');
        ini_set('memory_limit', self::MEMORY_LIMIT);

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
        $options = new QROptions([
            'version' => -1,
            'outputType' => 'png',
            'eccLevel' => 2,
            'scale' => 8,
            'imageBase64' => false,
            'imageTransparent' => true,
        ]);

        $qrcode = new ChillerlanQRCode($options);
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

        try {
            if (filesize($logoPath) > self::MAX_LOGO_FILE_SIZE) {
                Log::warning('Logo file too large: ' . $logoPath);
                return;
            }

            $logoImage = $this->loadImageFromFile($logoPath);
            if ($logoImage === false) {
                return;
            }

            $logoSize = (int) ($qrWidth * self::MAX_LOGO_SIZE_PERCENT);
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
        imagepng($image, null, self::COMPRESSION_LEVEL);
        $imageData = ob_get_clean();
        return base64_encode($imageData);
    }

    protected function buildQRCodeWithoutLogo(string $data, int $size = 600): string
    {
        try {
            $options = new QROptions([
                'version' => -1,
                'outputType' => 'png',
                'eccLevel' => 1,
                'scale' => 6,
                'imageBase64' => false,
                'imageTransparent' => true,
            ]);

            $qrcode = new ChillerlanQRCode($options);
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

    protected function convertPngToJpg(string $pngData): string
    {
        $image = null;
        $jpgImage = null;

        try {
            $image = @imagecreatefromstring($pngData);
            if ($image === false) {
                return $pngData;
            }

            $width = imagesx($image);
            $height = imagesy($image);

            $jpgImage = imagecreatetruecolor($width, $height);
            $white = imagecolorallocate($jpgImage, 255, 255, 255);
            imagefill($jpgImage, 0, 0, $white);
            imagecopy($jpgImage, $image, 0, 0, 0, 0, $width, $height);

            ob_start();
            imagejpeg($jpgImage, null, 90);
            $jpgData = ob_get_clean();

            return $jpgData;
        } catch (\Throwable $e) {
            Log::error('PNG to JPG conversion failed: ' . $e->getMessage());
            return $pngData;
        } finally {
            if ($image !== null && is_resource($image)) {
                imagedestroy($image);
            }
            if ($jpgImage !== null && is_resource($jpgImage)) {
                imagedestroy($jpgImage);
            }
        }
    }
}
