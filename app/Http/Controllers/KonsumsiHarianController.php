<?php

namespace App\Http\Controllers;

use App\Models\KonsumsiHarian;
use App\Models\CabangLomba;
use App\Models\Institusi;
use App\Models\QRCode;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Carbon\Carbon;

class KonsumsiHarianController extends Controller
{
    /**
     * Hitung hari_ke berdasarkan tanggal tetap: 21 Okt = Hari 1, 22 Okt = Hari 2, 23 Okt = Hari 3
     * Tanggal lain = null
     */
    private function calculateHariKe($cabangLombaId, $tanggal): ?int
    {
        $tanggalMulai = Carbon::parse('2025-10-21')->startOfDay();
        $targetDate = Carbon::parse($tanggal)->startOfDay();
        $diffDays = $tanggalMulai->diffInDays($targetDate, false);
        if ($diffDays === 0) {
            return 1;
        } elseif ($diffDays === 1) {
            return 2;
        } elseif ($diffDays === 2) {
            return 3;
        }
        return null;
    }

    public function index(Request $request)
    {
        $search = $request->input('search');
        $tanggal = $request->input('tanggal');
        $hariKe = $request->input('hari_ke');

        $konsumsiHarian = KonsumsiHarian::with(['cabangLomba.institusi'])
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->whereHas('cabangLomba.institusi', function ($q) use ($search) {
                        $q->where('nama_institusi', 'like', "%{$search}%")
                            ->orWhere('nama_pendamping', 'like', "%{$search}%");
                    })
                        ->orWhereHas('cabangLomba', function ($q) use ($search) {
                            $q->where('nama_cabang', 'like', "%{$search}%");
                        });
                });
            })
            ->when($tanggal, function ($query, $tanggal) {
                $query->whereDate('tanggal', $tanggal);
            })
            ->when($hariKe, function ($query, $hariKe) {
                $query->where('hari_ke', $hariKe);
            })
            ->orderBy('tanggal', 'desc')
            ->orderBy('hari_ke', 'desc')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('konsumsi/index', [
            'konsumsi_harian' => $konsumsiHarian,
            'filters' => [
                'search' => $search,
                'tanggal' => $tanggal,
                'hari_ke' => $hariKe,
            ]
        ]);
    }

    public function edit(KonsumsiHarian $konsumsiHarian)
    {
        $konsumsiHarian = KonsumsiHarian::with([
            'cabangLomba' => function ($query) {
                $query->withDefault();
            },
            'cabangLomba.institusi' => function ($query) {
                $query->withDefault();
            },
            'cabangLomba.institusi.qrCodes'
        ])->findOrFail($konsumsiHarian->id);

        $cabangLomba = CabangLomba::with(['institusi', 'institusi.qrCodes'])->get();

        if (!$konsumsiHarian->cabangLomba?->id || !$konsumsiHarian->cabangLomba->institusi?->id) {
            return Inertia::render('konsumsi/edit', [
                'konsumsi_harian' => null,
                'error' => 'Data konsumsi tidak tersedia karena tidak terkait dengan institusi.',
                'cabang_lomba' => []
            ]);
        }

        $transformedData = [
            'id' => $konsumsiHarian->id,
            'institusi' => [
                'id' => $konsumsiHarian->cabangLomba->institusi->id,
                'nama_institusi' => $konsumsiHarian->cabangLomba->institusi->nama_institusi,
                'nama_pendamping' => $konsumsiHarian->cabangLomba->institusi->nama_pendamping,
                'nama_lomba' => $konsumsiHarian->cabangLomba->nama_lomba ?? $konsumsiHarian->cabangLomba->institusi->nama_lomba ?? 'Tidak diketahui',
                'lokasi_lomba' => $konsumsiHarian->cabangLomba->lokasi_lomba ?? $konsumsiHarian->cabangLomba->institusi->lokasi_lomba ?? 'Tidak diketahui',
                'qrcode' => $konsumsiHarian->cabangLomba->institusi->qrCodes->first() ? [
                    'token' => $konsumsiHarian->cabangLomba->institusi->qrCodes->first()->token
                ] : null
            ],
            'cabang_lomba_id' => $konsumsiHarian->cabang_lomba_id,
            'tanggal' => $konsumsiHarian->tanggal,
            'hari_ke' => $konsumsiHarian->hari_ke,
            'makanan_pagi' => (bool) $konsumsiHarian->makanan_pagi,
            'makanan_siang' => (bool) $konsumsiHarian->makanan_siang,
            'makanan_sore' => (bool) $konsumsiHarian->makanan_sore,
            'makanan_malam' => (bool) $konsumsiHarian->makanan_malam,
            'snack_pagi' => (bool) $konsumsiHarian->snack_pagi,
            'snack_siang' => (bool) $konsumsiHarian->snack_siang,
            'snack_sore' => (bool) $konsumsiHarian->snack_sore,
            'snack_malam' => (bool) $konsumsiHarian->snack_malam,
            'jml_makanan_pagi' => (int) $konsumsiHarian->jml_makanan_pagi,
            'jml_makanan_siang' => (int) $konsumsiHarian->jml_makanan_siang,
            'jml_makanan_sore' => (int) $konsumsiHarian->jml_makanan_sore,
            'jml_makanan_malam' => (int) $konsumsiHarian->jml_makanan_malam,
            'jml_snack_pagi' => (int) $konsumsiHarian->jml_snack_pagi,
            'jml_snack_siang' => (int) $konsumsiHarian->jml_snack_siang,
            'jml_snack_sore' => (int) $konsumsiHarian->jml_snack_sore,
            'jml_snack_malam' => (int) $konsumsiHarian->jml_snack_malam,
            'sudah_diambil' => (bool) $konsumsiHarian->sudah_diambil,
            'diambil_pada' => $konsumsiHarian->diambil_pada,
            'status' => $konsumsiHarian->overall_status,
            'catatan' => $konsumsiHarian->catatan
        ];

        return Inertia::render('konsumsi/edit', [
            'konsumsi_harian' => $transformedData,
            'cabang_lomba' => $cabangLomba->map(function ($cl) {
                return [
                    'id' => $cl->id,
                    'nama_cabang' => $cl->nama_cabang,
                    'kategori_lomba' => $cl->kategori_lomba,
                    'institusi' => $cl->institusi ? [
                        'id' => $cl->institusi->id,
                        'nama_institusi' => $cl->institusi->nama_institusi,
                        'nama_pendamping' => $cl->institusi->nama_pendamping,
                    ] : null
                ];
            })
        ]);
    }

    public function show(KonsumsiHarian $konsumsiHarian)
    {
        $konsumsiHarian->load(['cabangLomba.institusi', 'cabangLomba.institusi.qrCodes']);

        return Inertia::render('konsumsi/show', [
            'konsumsi_harian' => [
                'id' => $konsumsiHarian->id,
                'institusi' => [
                    'id' => $konsumsiHarian->cabangLomba->institusi->id,
                    'nama_institusi' => $konsumsiHarian->cabangLomba->institusi->nama_institusi,
                    'nama_pendamping' => $konsumsiHarian->cabangLomba->institusi->nama_pendamping,
                    'nama_lomba' => $konsumsiHarian->cabangLomba->nama_lomba ?? $konsumsiHarian->cabangLomba->institusi->nama_lomba ?? 'Tidak diketahui',
                    'lokasi_lomba' => $konsumsiHarian->cabangLomba->lokasi_lomba ?? $konsumsiHarian->cabangLomba->institusi->lokasi_lomba ?? 'Tidak diketahui',
                    'qrcode' => $konsumsiHarian->cabangLomba->institusi->qrCodes->first() ? [
                        'token' => $konsumsiHarian->cabangLomba->institusi->qrCodes->first()->token
                    ] : null
                ],
                'cabang_lomba_id' => $konsumsiHarian->cabang_lomba_id,
                'tanggal' => $konsumsiHarian->tanggal,
                'hari_ke' => $konsumsiHarian->hari_ke,
                'makanan_pagi' => (bool) $konsumsiHarian->makanan_pagi,
                'makanan_siang' => (bool) $konsumsiHarian->makanan_siang,
                'makanan_sore' => (bool) $konsumsiHarian->makanan_sore,
                'makanan_malam' => (bool) $konsumsiHarian->makanan_malam,
                'snack_pagi' => (bool) $konsumsiHarian->snack_pagi,
                'snack_siang' => (bool) $konsumsiHarian->snack_siang,
                'snack_sore' => (bool) $konsumsiHarian->snack_sore,
                'snack_malam' => (bool) $konsumsiHarian->snack_malam,
                'jml_makanan_pagi' => (int) $konsumsiHarian->jml_makanan_pagi,
                'jml_makanan_siang' => (int) $konsumsiHarian->jml_makanan_siang,
                'jml_makanan_sore' => (int) $konsumsiHarian->jml_makanan_sore,
                'jml_makanan_malam' => (int) $konsumsiHarian->jml_makanan_malam,
                'jml_snack_pagi' => (int) $konsumsiHarian->jml_snack_pagi,
                'jml_snack_siang' => (int) $konsumsiHarian->jml_snack_siang,
                'jml_snack_sore' => (int) $konsumsiHarian->jml_snack_sore,
                'jml_snack_malam' => (int) $konsumsiHarian->jml_snack_malam,
                'sudah_diambil' => (bool) $konsumsiHarian->sudah_diambil,
                'diambil_pada' => $konsumsiHarian->diambil_pada,
                'status' => $konsumsiHarian->overall_status,
                'catatan' => $konsumsiHarian->catatan
            ]
        ]);
    }

    public function create()
    {
        $cabangLomba = CabangLomba::with(['institusi'])->get();
        $institusi = Institusi::select(['id', 'nama_institusi', 'nama_pendamping'])->get();

        return Inertia::render('konsumsi/create', [
            'cabang_lomba' => $cabangLomba->map(function ($cl) {
                return [
                    'id' => $cl->id,
                    'nama_cabang' => $cl->nama_cabang,
                    'kategori_lomba' => $cl->kategori_lomba,
                    'institusi' => $cl->institusi ? [
                        'id' => $cl->institusi->id,
                        'nama_institusi' => $cl->institusi->nama_institusi,
                        'nama_pendamping' => $cl->institusi->nama_pendamping,
                    ] : null
                ];
            }),
            'institusi_all' => $institusi
        ]);
    }

    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'cabang_lomba_id' => 'required|exists:cabang_lomba,id',
                'tanggal' => 'required|date',
                'jml_makanan_pagi' => 'required|integer|min:0',
                'jml_makanan_siang' => 'required|integer|min:0',
                'jml_makanan_sore' => 'required|integer|min:0',
                'jml_makanan_malam' => 'required|integer|min:0',
                'jml_snack_pagi' => 'required|integer|min:0',
                'jml_snack_siang' => 'required|integer|min:0',
                'jml_snack_sore' => 'required|integer|min:0',
                'jml_snack_malam' => 'required|integer|min:0',
            ]);

            $hari_ke = $this->calculateHariKe($validated['cabang_lomba_id'], $validated['tanggal']);

            $existing = KonsumsiHarian::where('cabang_lomba_id', $validated['cabang_lomba_id'])
                ->whereDate('tanggal', $validated['tanggal'])
                ->first();

            if ($existing) {
                return back()
                    ->withErrors(['tanggal' => 'Data konsumsi untuk cabang lomba ini pada tanggal tersebut sudah ada.'])
                    ->withInput();
            }

            $konsumsiHarian = KonsumsiHarian::create([
                'cabang_lomba_id' => $validated['cabang_lomba_id'],
                'tanggal' => $validated['tanggal'],
                'hari_ke' => $hari_ke,
                'jml_makanan_pagi' => $validated['jml_makanan_pagi'],
                'jml_makanan_siang' => $validated['jml_makanan_siang'],
                'jml_makanan_sore' => $validated['jml_makanan_sore'],
                'jml_makanan_malam' => $validated['jml_makanan_malam'],
                'jml_snack_pagi' => $validated['jml_snack_pagi'],
                'jml_snack_siang' => $validated['jml_snack_siang'],
                'jml_snack_sore' => $validated['jml_snack_sore'],
                'jml_snack_malam' => $validated['jml_snack_malam'],
                'makanan_pagi' => false,
                'makanan_siang' => false,
                'makanan_sore' => false,
                'makanan_malam' => false,
                'snack_pagi' => false,
                'snack_siang' => false,
                'snack_sore' => false,
                'snack_malam' => false,
                'sudah_diambil' => false
            ]);

            return redirect()->route('konsumsi-harian.index')
                ->with('message', 'Data konsumsi berhasil ditambahkan.');

        } catch (\Illuminate\Database\UniqueConstraintViolationException $e) {
            return back()
                ->withErrors(['tanggal' => 'Data konsumsi untuk cabang lomba ini pada tanggal tersebut sudah ada.'])
                ->withInput();
        } catch (\Exception $e) {
            return back()
                ->withErrors(['error' => 'Terjadi kesalahan saat menyimpan data konsumsi: ' . $e->getMessage()])
                ->withInput();
        }
    }

    public function update(Request $request, KonsumsiHarian $konsumsiHarian)
    {
        $request->validate([
            'cabang_lomba_id' => 'required|exists:cabang_lomba,id',
            'tanggal' => 'required|date',
            'jml_makanan_pagi' => 'required|integer|min:0',
            'jml_makanan_siang' => 'required|integer|min:0',
            'jml_makanan_sore' => 'required|integer|min:0',
            'jml_makanan_malam' => 'required|integer|min:0',
            'jml_snack_pagi' => 'required|integer|min:0',
            'jml_snack_siang' => 'required|integer|min:0',
            'jml_snack_sore' => 'required|integer|min:0',
            'jml_snack_malam' => 'required|integer|min:0',
            'catatan' => 'nullable|string'
        ]);

        // Recalculate hari_ke when tanggal changes
        $hari_ke = $this->calculateHariKe($request->cabang_lomba_id, $request->tanggal);

        $konsumsiHarian->update([
            'cabang_lomba_id' => $request->cabang_lomba_id,
            'tanggal' => $request->tanggal,
            'hari_ke' => $hari_ke,
            'jml_makanan_pagi' => $request->jml_makanan_pagi,
            'jml_makanan_siang' => $request->jml_makanan_siang,
            'jml_makanan_sore' => $request->jml_makanan_sore,
            'jml_makanan_malam' => $request->jml_makanan_malam,
            'jml_snack_pagi' => $request->jml_snack_pagi,
            'jml_snack_siang' => $request->jml_snack_siang,
            'jml_snack_sore' => $request->jml_snack_sore,
            'jml_snack_malam' => $request->jml_snack_malam,
            'catatan' => $request->catatan
        ]);

        return redirect()->route('konsumsi-harian.index')
            ->with('message', 'Data konsumsi berhasil diperbarui.');
    }

    public function destroy(KonsumsiHarian $konsumsiHarian)
    {
        $konsumsiHarian->delete();

        return redirect()->route('konsumsi-harian.index')
            ->with('message', 'Data konsumsi berhasil dihapus.');
    }

    public function updateStatus(Request $request, KonsumsiHarian $konsumsiHarian)
    {
        $request->validate([
            'status' => 'required|in:pending,partial,completed'
        ]);

        $konsumsiHarian->update([
            'makanan_pagi' => $request->input('makanan_pagi', false),
            'makanan_siang' => $request->input('makanan_siang', false),
            'makanan_sore' => $request->input('makanan_sore', false),
            'makanan_malam' => $request->input('makanan_malam', false),
            'snack_pagi' => $request->input('snack_pagi', false),
            'snack_siang' => $request->input('snack_siang', false),
            'snack_sore' => $request->input('snack_sore', false),
            'snack_malam' => $request->input('snack_malam', false),
            'jml_makanan_pagi' => $request->input('jml_makanan_pagi', 0),
            'jml_makanan_siang' => $request->input('jml_makanan_siang', 0),
            'jml_makanan_sore' => $request->input('jml_makanan_sore', 0),
            'jml_makanan_malam' => $request->input('jml_makanan_malam', 0),
            'jml_snack_pagi' => $request->input('jml_snack_pagi', 0),
            'jml_snack_siang' => $request->input('jml_snack_siang', 0),
            'jml_snack_sore' => $request->input('jml_snack_sore', 0),
            'jml_snack_malam' => $request->input('jml_snack_malam', 0),
            'sudah_diambil' => true,
            'diambil_pada' => now(),
            'catatan' => $request->input('catatan')
        ]);

        return redirect()->back()
            ->with('message', 'Status konsumsi berhasil diperbarui.');
    }

    public function verify(string $token)
    {
        try {
            $institusi = Institusi::whereHas('qrcode', function ($q) use ($token) {
                $q->where('token', $token);
            })
                ->with([
                    'cabangLomba.konsumsiHarian' => function ($query) {
                        $query->orderBy('tanggal', 'asc');
                    }
                ])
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
                return [
                    'id' => $cabang->id,
                    'nama_cabang' => $cabang->nama_cabang,
                    'kategori_lomba' => $cabang->kategori_lomba,
                    'nama_lomba' => $cabang->nama_lomba,
                    'lokasi_lomba' => $cabang->lokasi_lomba,
                    'tanggal_mulai' => $cabang->tanggal_mulai ? $cabang->tanggal_mulai->format('Y-m-d') : null,
                    'tanggal_selesai' => $cabang->tanggal_selesai ? $cabang->tanggal_selesai->format('Y-m-d') : null,
                    'tanggal_pelaksanaan' => $cabang->tanggal_pelaksanaan ? $cabang->tanggal_pelaksanaan->format('Y-m-d') : null,
                    'hari_ke' => $cabang->hari_ke,
                    'total_hari' => $cabang->total_hari,
                    'jumlah_peserta' => $cabang->jumlah_peserta,
                    'konsumsi_harian' => $cabang->konsumsiHarian->map(function ($konsumsi) {
                        return [
                            'id' => $konsumsi->id,
                            'tanggal' => $konsumsi->tanggal ? $konsumsi->tanggal->format('Y-m-d') : null,
                            'hari_ke' => $konsumsi->hari_ke,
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
                    })->values(),
                ];
            })->values();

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
            \Log::error('Error in verify method: ' . $e->getMessage(), [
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

            $updateData = [
                $session => $status,
            ];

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

            $konsumsi->refresh();

            return response()->json([
                'success' => true,
                'message' => 'Status konsumsi berhasil diperbarui',
                'data' => [
                    'id' => $konsumsi->id,
                    $session => $konsumsi->$session,
                    'jml_' . $session => $konsumsi->{'jml_' . $session},
                    $session . '_diambil_pada' => $konsumsi->{$session . '_diambil_pada'},
                    'sudah_diambil' => (bool) $konsumsi->sudah_diambil,
                    'overall_status' => $konsumsi->overall_status,
                ]
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Data tidak valid',
                'errors' => $e->errors()
            ], 422);
        } catch (\Throwable $e) {
            \Log::error('Error updating consumption status: ' . $e->getMessage(), [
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

    public function getFilteredConsumption(Request $request, string $token)
    {
        try {
            $request->validate([
                'cabang_lomba_id' => 'nullable|exists:cabang_lomba,id',
                'hari_ke' => 'nullable|integer|min:1',
            ]);

            $institusi = Institusi::whereHas('qrcode', function ($q) use ($token) {
                $q->where('token', $token);
            })->first();

            if (!$institusi) {
                return response()->json([
                    'success' => false,
                    'message' => 'Token tidak valid'
                ], 404);
            }

            $query = KonsumsiHarian::whereHas('cabangLomba', function ($q) use ($institusi) {
                $q->where('institusi_id', $institusi->id);
            })->with('cabangLomba');

            if ($request->has('cabang_lomba_id')) {
                $query->where('cabang_lomba_id', $request->cabang_lomba_id);
            }

            if ($request->has('hari_ke')) {
                $query->where('hari_ke', $request->hari_ke);
            }

            $konsumsiList = $query->get()->map(function ($konsumsi) {
                return [
                    'id' => $konsumsi->id,
                    'cabang_lomba' => [
                        'id' => $konsumsi->cabangLomba->id,
                        'nama_cabang' => $konsumsi->cabangLomba->nama_cabang,
                    ],
                    'tanggal' => $konsumsi->tanggal ? (string) $konsumsi->tanggal : null,
                    'hari_ke' => $konsumsi->hari_ke,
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
            });

            return response()->json([
                'success' => true,
                'data' => $konsumsiList
            ]);

        } catch (\Throwable $e) {
            \Log::error('Error getting filtered consumption: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan saat mengambil data'
            ], 500);
        }
    }

    public function verifyDetail(string $token, Request $request)
    {
        $institusi = Institusi::whereHas('qrCodes', function ($q) use ($token) {
            $q->where('token', $token);
        })->with(['cabangLomba.konsumsiHarian'])->first();

        if (!$institusi) {
            return Inertia::render('konsumsi/verify-detail', [
                'error' => 'QR Code tidak valid atau institusi tidak ditemukan.'
            ]);
        }

        $request->validate([
            'cabang_lomba_id' => 'required|exists:cabang_lomba,id',
            'hari_ke' => 'required|integer|min:1',
        ]);

        $cabangLomba = $institusi->cabangLomba->find($request->cabang_lomba_id);
        if (!$cabangLomba) {
            return Inertia::render('konsumsi/verify-detail', [
                'error' => 'Data cabang lomba tidak ditemukan.'
            ]);
        }

        $konsumsiHarian = KonsumsiHarian::where('cabang_lomba_id', $cabangLomba->id)
            ->where('hari_ke', $request->hari_ke)
            ->first();

        if (!$konsumsiHarian) {
            return Inertia::render('konsumsi/verify-detail', [
                'error' => 'Data konsumsi tidak ditemukan.'
            ]);
        }

        return Inertia::render('konsumsi/verify-detail', [
            'institusi' => [
                'id' => $institusi->id,
                'nama_institusi' => $institusi->nama_institusi,
                'nama_pendamping' => $institusi->nama_pendamping,
            ],
            'konsumsi_harian' => [
                'id' => $konsumsiHarian->id,
                'tanggal' => $konsumsiHarian->tanggal,
                'hari_ke' => $konsumsiHarian->hari_ke,
                'status' => $konsumsiHarian->overall_status,
                'makanan_pagi' => (bool) $konsumsiHarian->makanan_pagi,
                'makanan_siang' => (bool) $konsumsiHarian->makanan_siang,
                'makanan_sore' => (bool) $konsumsiHarian->makanan_sore,
                'makanan_malam' => (bool) $konsumsiHarian->makanan_malam,
                'snack_pagi' => (bool) $konsumsiHarian->snack_pagi,
                'snack_siang' => (bool) $konsumsiHarian->snack_siang,
                'snack_sore' => (bool) $konsumsiHarian->snack_sore,
                'snack_malam' => (bool) $konsumsiHarian->snack_malam,
                'jml_makanan_pagi' => (int) $konsumsiHarian->jml_makanan_pagi,
                'jml_makanan_siang' => (int) $konsumsiHarian->jml_makanan_siang,
                'jml_makanan_sore' => (int) $konsumsiHarian->jml_makanan_sore,
                'jml_makanan_malam' => (int) $konsumsiHarian->jml_makanan_malam,
                'jml_snack_pagi' => (int) $konsumsiHarian->jml_snack_pagi,
                'jml_snack_siang' => (int) $konsumsiHarian->jml_snack_siang,
                'jml_snack_sore' => (int) $konsumsiHarian->jml_snack_sore,
                'jml_snack_malam' => (int) $konsumsiHarian->jml_snack_malam,
            ],
            'token' => $token,
        ]);
    }
}
