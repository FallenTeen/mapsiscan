import React, { useState, useMemo } from 'react';
import { Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Calendar, Users, MapPin, CheckCircle, XCircle, Clock,
  Utensils, Coffee, AlertCircle, Trophy, Building2, LogIn
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Institusi {
  id: number;
  nama_institusi: string;
  nama_pendamping: string;
  kota: string;
  provinsi: string;
}

interface Session {
  status: boolean;
  jumlah: number;
  diambil_pada: string | null;
}

interface Konsumsi {
  id: number;
  tanggal: string;
  hari_ke: number | null;
  overall_status: string;
  total_makanan: number;
  total_snack: number;
  sessions: {
    makanan_pagi: Session;
    snack_pagi: Session;
    makanan_siang: Session;
    snack_siang: Session;
    makanan_sore: Session;
    snack_sore: Session;
    makanan_malam: Session;
    snack_malam: Session;
  };
}

interface CabangLomba {
  id: number;
  nama_cabang: string;
  kategori_lomba: string;
  nama_lomba: string;
  lokasi_lomba: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  tanggal_pelaksanaan: string;
  hari_ke: number;
  total_hari: number;
  jumlah_peserta: number;
  konsumsi_harian: Konsumsi[];
}

interface Props {
  institusi: Institusi;
  cabang_lomba: CabangLomba[];
  token: string;
  isAuthenticated: boolean;
  currentDate: string;
  currentTime: string;
  error?: string;
}

export default function Verify({ institusi, cabang_lomba: initialCabangLomba, token, isAuthenticated, currentDate, currentTime, error }: Props) {

  const [cabangLomba, setCabangLomba] = useState<CabangLomba[]>(initialCabangLomba);
  const [selectedCabang, setSelectedCabang] = useState<string>('');
  const [selectedKonsumsi, setSelectedKonsumsi] = useState<string>('');
  const [loading, setLoading] = useState<{ [key: string]: boolean }>({});
  const [konsumsiData, setKonsumsiData] = useState<Konsumsi | null>(null);

  const selectedCabangData = useMemo(() => {
    if (!selectedCabang) return null;
    return cabangLomba.find(c => c.id.toString() === selectedCabang);
  }, [selectedCabang, cabangLomba]);

  const formatDateShort = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatTime = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleCabangChange = (value: string) => {
    setSelectedCabang(value);
    setSelectedKonsumsi('');
    setKonsumsiData(null);

    const cabang = cabangLomba.find(c => c.id.toString() === value);
    if (cabang?.konsumsi_harian && cabang.konsumsi_harian.length > 0) {
      const firstKonsumsi = cabang.konsumsi_harian[0];
      setSelectedKonsumsi(firstKonsumsi.id.toString());
      setKonsumsiData(firstKonsumsi);
    }
  };

  const handleKonsumsiChange = (value: string) => {
    setSelectedKonsumsi(value);
    const cabang = cabangLomba.find(c => c.id.toString() === selectedCabang);
    if (cabang) {
      const konsumsi = cabang.konsumsi_harian.find(k => k.id.toString() === value);
      setKonsumsiData(konsumsi || null);
    }
  };

  const handleToggleSession = async (sessionKey: string, currentStatus: boolean) => {
    if (!isAuthenticated) {
      alert('Anda harus login untuk mengubah status konsumsi');
      return;
    }

    if (!konsumsiData) return;

    setLoading(prev => ({ ...prev, [sessionKey]: true }));

    try {
      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

      const response = await fetch(`/konsumsi/verify/${token}/update-status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken,
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          konsumsi_harian_id: konsumsiData.id,
          session: sessionKey,
          status: !currentStatus,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        const newStatus = data.data[sessionKey];
        const newDiambildPada = data.data[sessionKey + '_diambil_pada'];
        const newOverallStatus = data.data.overall_status;

        setKonsumsiData(prev => {
          if (!prev) return null;

          return {
            ...prev,
            overall_status: newOverallStatus || prev.overall_status,
            sessions: {
              ...prev.sessions,
              [sessionKey]: {
                ...prev.sessions[sessionKey as keyof typeof prev.sessions],
                status: newStatus !== undefined ? newStatus : !currentStatus,
                diambil_pada: newDiambildPada || (newStatus ? new Date().toISOString() : null),
              }
            }
          };
        });

        setCabangLomba(prevCabangLomba => {
          return prevCabangLomba.map(cabang => {
            if (cabang.id.toString() === selectedCabang) {
              return {
                ...cabang,
                konsumsi_harian: cabang.konsumsi_harian.map(konsumsi => {
                  if (konsumsi.id === konsumsiData.id) {
                    return {
                      ...konsumsi,
                      overall_status: newOverallStatus || konsumsi.overall_status,
                      sessions: {
                        ...konsumsi.sessions,
                        [sessionKey]: {
                          ...konsumsi.sessions[sessionKey as keyof typeof konsumsi.sessions],
                          status: newStatus !== undefined ? newStatus : !currentStatus,
                          diambil_pada: newDiambildPada || (newStatus ? new Date().toISOString() : null),
                        }
                      }
                    };
                  }
                  return konsumsi;
                })
              };
            }
            return cabang;
          });
        });

      } else {
        throw new Error(data.message || 'Gagal mengubah status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      if (error instanceof Error) {
        alert(`Gagal mengubah status: ${error.message}`);
      } else {
        alert('Gagal mengubah status konsumsi. Silakan coba lagi.');
      }
    } finally {
      setLoading(prev => ({ ...prev, [sessionKey]: false }));
    }
  };

  const getStatusColor = (status: string) => {
    const statusMap = {
      completed: 'bg-green-100 text-green-800',
      partial: 'bg-yellow-100 text-yellow-800',
      pending: 'bg-gray-100 text-gray-800'
    };
    return statusMap[status as keyof typeof statusMap] || statusMap.pending;
  };

  const getStatusText = (status: string) => {
    const statusMap = {
      completed: 'Selesai',
      partial: 'Sebagian',
      pending: 'Belum Diambil'
    };
    return statusMap[status as keyof typeof statusMap] || 'Belum Diambil';
  };

  const getSessionsTaken = () => {
    if (!konsumsiData) return 0;
    const sessions = [
      konsumsiData.sessions.makanan_pagi.status,
      konsumsiData.sessions.snack_pagi.status,
      konsumsiData.sessions.makanan_siang.status,
      konsumsiData.sessions.snack_siang.status,
      konsumsiData.sessions.makanan_sore.status,
      konsumsiData.sessions.snack_sore.status,
      konsumsiData.sessions.makanan_malam.status,
      konsumsiData.sessions.snack_malam.status,
    ];
    return sessions.filter(Boolean).length;
  };

  const getTotalActiveSessions = () => {
    if (!konsumsiData) return 0;
    let count = 0;
    Object.entries(konsumsiData.sessions).forEach(([_, session]) => {
      if (session.jumlah > 0) count++;
    });
    return count;
  };

  const sessions = [
    { key: 'makanan_pagi', label: 'Makan Pagi', icon: Utensils, color: 'orange' },
    { key: 'snack_pagi', label: 'Snack Pagi', icon: Coffee, color: 'blue' },
    { key: 'makanan_siang', label: 'Makan Siang', icon: Utensils, color: 'orange' },
    { key: 'snack_siang', label: 'Snack Siang', icon: Coffee, color: 'blue' },
    { key: 'makanan_sore', label: 'Makan Sore', icon: Utensils, color: 'orange' },
    { key: 'snack_sore', label: 'Snack Sore', icon: Coffee, color: 'blue' },
    { key: 'makanan_malam', label: 'Makan Malam', icon: Utensils, color: 'orange' },
    { key: 'snack_malam', label: 'Snack Malam', icon: Coffee, color: 'blue' },
  ];

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Head title="Error - QR Code" />
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4 mx-auto">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
            <CardTitle className="text-red-600">QR Code Tidak Valid</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-gray-600 mb-4">{error}</p>
            <Button
              onClick={() => window.history.back()}
              className="w-full"
              variant="outline"
            >
              Kembali
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head title="Verifikasi Konsumsi" />

      <div className="container mx-auto py-6 px-4 max-w-7xl space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
            <CheckCircle className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Verifikasi Konsumsi
          </h1>
          <p className="text-gray-600 mt-1">
            Pilih cabang lomba dan tanggal untuk melihat dan kelola konsumsi harian
          </p>
        </div>

        {/* Auth Status Alert */}
        {!isAuthenticated && (
          <Alert className="bg-yellow-50 border-yellow-200">
            <AlertCircle className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800">
              <div className="flex items-center justify-between">
                <div>
                  <strong>Info:</strong> Anda dapat melihat data konsumsi, tetapi harus login untuk mengubah status pengambilan.
                </div>
                <Button size="sm" variant="outline" className="ml-4" onClick={() => window.location.href = '/login'}>
                  <LogIn className="h-4 w-4 mr-2" />
                  Login
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Institution Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              Informasi Institusi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-600">Nama Institusi</p>
                <p className="font-semibold text-lg">{institusi.nama_institusi}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Nama Pendamping</p>
                <p className="font-semibold">{institusi.nama_pendamping}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Lokasi</p>
                <p className="font-semibold flex items-center">
                  <MapPin className="h-4 w-4 mr-1" />
                  {institusi.kota}, {institusi.provinsi}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Cabang Lomba</p>
                <p className="font-semibold">{cabangLomba.length} cabang</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cabang Lomba Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              Pilih Cabang Lomba
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select value={selectedCabang} onValueChange={handleCabangChange}>
              <SelectTrigger className="w-full h-auto min-h-[60px]">
                <SelectValue placeholder="Pilih cabang lomba untuk melihat konsumsi..." />
              </SelectTrigger>
              <SelectContent>
                {cabangLomba.map((cabang) => {
                  const totalKonsumsi = cabang.konsumsi_harian?.length || 0;
                  const completedKonsumsi = cabang.konsumsi_harian?.filter(k => k.overall_status === 'completed').length || 0;

                  return (
                    <SelectItem
                      key={cabang.id}
                      value={cabang.id.toString()}
                      className="h-auto py-3"
                    >
                      <div className="flex flex-col gap-2 w-full">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-base">{cabang.nama_cabang}</span>
                          <Badge variant="outline" className="ml-2">
                            {completedKonsumsi}/{totalKonsumsi} selesai
                          </Badge>
                        </div>

                        <div className="flex flex-wrap gap-3 text-xs text-gray-600">
                          <span className="flex items-center">
                            <Trophy className="h-3 w-3 mr-1" />
                            {cabang.kategori_lomba}
                          </span>
                          <span className="flex items-center">
                            <MapPin className="h-3 w-3 mr-1" />
                            {cabang.lokasi_lomba}
                          </span>
                          <span className="flex items-center">
                            <Users className="h-3 w-3 mr-1" />
                            {cabang.jumlah_peserta} peserta
                          </span>
                          <span className="flex items-center">
                            <Calendar className="h-3 w-3 mr-1" />
                            {totalKonsumsi} hari
                          </span>
                        </div>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>

            {selectedCabangData && (
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-blue-900 mb-3 flex items-center">
                  <Trophy className="h-4 w-4 mr-2" />
                  Detail Lomba
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Kategori</span>
                    <p className="font-medium">{selectedCabangData.kategori_lomba}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Nama Lomba</span>
                    <p className="font-medium">{selectedCabangData.nama_lomba}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Lokasi</span>
                    <p className="font-medium flex items-center">
                      <MapPin className="h-3 w-3 mr-1" />
                      {selectedCabangData.lokasi_lomba}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-600">Jumlah Peserta</span>
                    <p className="font-medium flex items-center">
                      <Users className="h-3 w-3 mr-1" />
                      {selectedCabangData.jumlah_peserta} orang
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Date/Konsumsi Selection */}
        {selectedCabangData && selectedCabangData.konsumsi_harian && selectedCabangData.konsumsi_harian.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Pilih Tanggal Konsumsi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedKonsumsi} onValueChange={handleKonsumsiChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pilih tanggal konsumsi..." />
                </SelectTrigger>
                <SelectContent>
                  {selectedCabangData.konsumsi_harian.map((konsumsi) => (
                    <SelectItem
                      key={konsumsi.id}
                      value={konsumsi.id.toString()}
                      className="h-auto py-3"
                    >
                      <div className="flex items-center justify-between w-full gap-4">
                        <div className="flex items-center gap-3">
                          <span className="font-bold">{formatDateShort(konsumsi.tanggal)}</span>
                        </div>
                        <Badge className={getStatusColor(konsumsi.overall_status)}>
                          {getStatusText(konsumsi.overall_status)}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        )}

        {konsumsiData && (
          <>
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Status Konsumsi Harian
                  </CardTitle>
                  <Badge className={getStatusColor(konsumsiData.overall_status)}>
                    {getStatusText(konsumsiData.overall_status)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className={`grid gap-4 mb-6 grid-cols-2 md:grid-cols-3`}>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Calendar className="h-6 w-6 text-gray-600 mx-auto mb-2" />
                    <p className="text-xs text-gray-600 mb-1">Tanggal</p>
                    <p className="font-bold text-sm">{formatDateShort(konsumsiData.tanggal)}</p>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <Utensils className="h-6 w-6 text-orange-600 mx-auto mb-2" />
                    <p className="text-xs text-orange-600 mb-1">Total Makanan</p>
                    <p className="font-bold text-2xl text-orange-800">{konsumsiData.total_makanan}</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <Coffee className="h-6 w-6 text-green-600 mx-auto mb-2" />
                    <p className="text-xs text-green-600 mb-1">Total Snack</p>
                    <p className="font-bold text-2xl text-green-800">{konsumsiData.total_snack}</p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-600">Progress Pengambilan</span>
                    <span className="font-bold">{getSessionsTaken()} / {getTotalActiveSessions()} sesi aktif</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-blue-600 h-3 rounded-full transition-all"
                      style={{ width: `${getTotalActiveSessions() > 0 ? (getSessionsTaken() / getTotalActiveSessions()) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Detail Sesi Konsumsi</CardTitle>
                {!isAuthenticated && (
                  <p className="text-sm text-gray-600 mt-2">
                    Login untuk mengubah status pengambilan
                  </p>
                )}
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sessions.map((session) => {
                    const sessionData = konsumsiData.sessions[session.key as keyof typeof konsumsiData.sessions];
                    const IconComponent = session.icon;
                    const isDisabled = !isAuthenticated || sessionData.jumlah === 0;

                    if (sessionData.jumlah === 0) {
                      return null;
                    }

                    return (
                      <div
                        key={session.key}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          sessionData.status
                            ? 'bg-green-50 border-green-300'
                            : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <IconComponent className={`w-5 h-5 ${
                              sessionData.status ? 'text-green-600' : 'text-gray-400'
                            }`} />
                            <span className="font-medium">{session.label}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="font-bold">
                              {sessionData.jumlah} porsi
                            </Badge>
                            {sessionData.status ? (
                              <CheckCircle className="w-5 h-5 text-green-600" />
                            ) : (
                              <XCircle className="w-5 h-5 text-red-600" />
                            )}
                          </div>
                        </div>

                        {sessionData.diambil_pada && (
                          <div className="text-xs text-gray-600 mb-3 flex items-center gap-1 bg-white/50 p-2 rounded">
                            <Clock className="w-3 h-3" />
                            Diambil: {formatTime(sessionData.diambil_pada)}
                          </div>
                        )}

                        {isAuthenticated && (
                          <Button
                            size="sm"
                            className="w-full"
                            variant={sessionData.status ? "outline" : "default"}
                            disabled={isDisabled || loading[session.key]}
                            onClick={() => handleToggleSession(session.key, sessionData.status)}
                          >
                            {loading[session.key] ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                                Memproses...
                              </>
                            ) : sessionData.status ? (
                              <>
                                <XCircle className="w-4 h-4 mr-2" />
                                Batalkan Pengambilan
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Tandai Sudah Diambil
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {selectedCabangData && (!selectedCabangData.konsumsi_harian || selectedCabangData.konsumsi_harian.length === 0) && (
          <Card>
            <CardContent className="text-center py-12">
              <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Belum Ada Data Konsumsi
              </h3>
              <p className="text-gray-500">
                Data konsumsi untuk cabang lomba ini belum tersedia. Silakan hubungi admin untuk menambahkan data konsumsi.
              </p>
            </CardContent>
          </Card>
        )}

        {!selectedCabang && (
          <Card>
            <CardContent className="text-center py-12">
              <Trophy className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Pilih Cabang Lomba
              </h3>
              <p className="text-gray-500">
                Silakan pilih cabang lomba dari dropdown di atas untuk melihat data konsumsi.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
