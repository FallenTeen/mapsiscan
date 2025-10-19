import React, { useMemo } from 'react';
import AppLayout from '../../layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
    Building2,
    User,
    Phone,
    Mail,
    MapPin,
    Trophy,
    Calendar,
    Users,
    UtensilsCrossed,
    QrCode,
    Plus,
    ArrowRight,
    CheckCircle,
    Target,
    Workflow
} from 'lucide-react';
import { index as institusiIndex, qrcode as institusiQRCode, edit as institusiEdit } from '@/routes/institusi';
import { type BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';

type SessionStatus = 'belum' | 'sudah';

interface KonsumsiSession {
  status: SessionStatus;
  diambil_oleh?: string | null;
  catatan?: string | null;
}

interface KonsumsiData {
  id: number;
  institusi_id: number;
  jml_makanan_berat?: number | null;
  jml_makanan_ringan?: number | null;
  makanan_berat?: {
    pagi: KonsumsiSession;
    siang: KonsumsiSession;
    sore: KonsumsiSession;
    malam: KonsumsiSession;
  };
  makanan_ringan?: {
    pagi: KonsumsiSession;
    siang: KonsumsiSession;
    sore: KonsumsiSession;
    malam: KonsumsiSession;
  };
}

interface QRCodeRaw {
  id: number;
  token: string;
  url_qr?: string | null;
}

interface QRCodeNormalized {
  id: number;
  token: string;
  url?: string | null;
}

interface CabangLomba {
  id: number;
  nama_cabang: string;
  kategori_lomba?: string;
  nama_lomba?: string;
  lokasi_lomba?: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  jumlah_peserta?: number;
  konsumsi_harian_count: number;
}

interface InstitusiData {
  id: number;
  nama_institusi: string;
  alamat?: string | null;
  kota?: string | null;
  provinsi?: string | null;
  kode_pos?: string | null;
  no_telp_institusi?: string | null;
  email_institusi?: string | null;
  nama_pendamping?: string | null;
  no_telp_pendamping?: string | null;
  kategori_lomba?: string | null;
  nama_lomba?: string | null;
  lokasi_lomba?: string | null;
  konsumsi?: KonsumsiData | null;
  qrCodes?: QRCodeRaw[];
  qrcode?: QRCodeNormalized;
  cabangLomba?: CabangLomba[];
}

interface Props {
  institusi: InstitusiData;
}

function StatusBadge({ status }: { status?: SessionStatus }) {
  if (!status) return <Badge variant="secondary">Tidak ada</Badge>;
  return status === 'sudah' ? (
    <Badge className="bg-green-100 text-green-800">Sudah diambil</Badge>
  ) : (
    <Badge variant="outline">Belum diambil</Badge>
  );
}

export default function InstitusiShow({ institusi }: Props) {
  const qr: QRCodeNormalized | null = useMemo(() => {
    if (institusi?.qrcode) return institusi.qrcode;
    const first = institusi?.qrCodes?.[0];
    if (first) return { id: first.id, token: first.token, url: first.url_qr ?? null };
    return null;
  }, [institusi]);

  const verifyUrl = useMemo(() => {
    return qr?.token ? `/konsumsi-verify/${qr.token}` : null;
  }, [qr]);

  const konsumsi = institusi?.konsumsi ?? null;
  const cabangLomba = institusi?.cabangLomba ?? [];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard().url },
    { title: 'Institusi', href: institusiIndex().url },
    { title: institusi.nama_institusi, href: `/institusi/${institusi.id}` },
  ];

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Institusi: ${institusi.nama_institusi}`} />

      <div className="container mx-auto py-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{institusi.nama_institusi}</h1>
            <p className="text-gray-600 mt-1">Detail institusi dan manajemen lomba</p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" asChild>
              <Link href={institusiEdit(institusi.id).url}>
                Edit Institusi
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={institusiIndex().url}>
                Kembali ke Daftar
              </Link>
            </Button>
          </div>
        </div>

        <Alert className="mb-6">
          <Workflow className="h-4 w-4 text-blue-600" />
          <AlertDescription>
            <div className="flex items-center justify-between">
              <div>
                <strong className="text-blue-900">Status Workflow:</strong>
                <span className="text-blue-700 ml-2">
                  ✅ Institusi → {cabangLomba.length > 0 ? '✅' : '⏳'} Cabang Lomba →
                  {cabangLomba.some(c => c.konsumsi_harian_count > 0) ? '✅' : '⏳'} Data Konsumsi →
                  {qr ? '✅' : '⏳'} QR Code
                </span>
              </div>
            </div>
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <Trophy className="h-5 w-5 mr-2 text-green-600" />
                Cabang Lomba
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl font-bold text-green-600">{cabangLomba.length}</span>
                <Badge variant="secondary">Cabang</Badge>
              </div>
              <Button asChild className="w-full" size="sm">
                <Link href={`/institusi/${institusi.id}/cabang-lomba`}>
                  <Target className="w-4 h-4 mr-2" />
                  Kelola Cabang
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-orange-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <UtensilsCrossed className="h-5 w-5 mr-2 text-orange-600" />
                Data Konsumsi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl font-bold text-orange-600">
                  {cabangLomba.reduce((sum, c) => sum + c.konsumsi_harian_count, 0)}
                </span>
                <Badge variant="secondary">Hari</Badge>
              </div>
              <Button asChild className="w-full" variant="outline" size="sm">
                <Link href={`/konsumsi-harian?institusi_id=${institusi.id}`}>
                  <Plus className="w-4 h-4 mr-2" />
                  Input Konsumsi
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <QrCode className="h-5 w-5 mr-2 text-purple-600" />
                QR Code
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl font-bold text-purple-600">{qr ? '1' : '0'}</span>
                <Badge variant={qr ? "default" : "secondary"}>
                  {qr ? 'Aktif' : 'Belum Ada'}
                </Badge>
              </div>
              <Button asChild className="w-full" variant="outline" size="sm">
                <Link href={institusiQRCode(institusi.id).url}>
                  <QrCode className="w-4 h-4 mr-2" />
                  Lihat QR Code
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <Users className="h-5 w-5 mr-2 text-blue-600" />
                Total Peserta
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl font-bold text-blue-600">
                  {cabangLomba.reduce((sum, c) => sum + (c.jumlah_peserta || 0), 0)}
                </span>
                <Badge variant="secondary">Peserta</Badge>
              </div>
              <div className="text-xs text-gray-500">
                Dari {cabangLomba.length} cabang lomba
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Building2 className="h-5 w-5 mr-2" />
                Informasi Institusi
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3">
                <div className="flex items-start space-x-3">
                  <Building2 className="h-4 w-4 mt-1 text-gray-400" />
                  <div>
                    <p className="font-medium">{institusi.nama_institusi}</p>
                    <p className="text-sm text-gray-600">Nama Institusi</p>
                  </div>
                </div>

                {institusi.alamat && (
                  <div className="flex items-start space-x-3">
                    <MapPin className="h-4 w-4 mt-1 text-gray-400" />
                    <div>
                      <p className="font-medium">{institusi.alamat}</p>
                      <p className="text-sm text-gray-600">
                        {institusi.kota}, {institusi.provinsi} {institusi.kode_pos}
                      </p>
                    </div>
                  </div>
                )}

                {institusi.no_telp_institusi && (
                  <div className="flex items-start space-x-3">
                    <Phone className="h-4 w-4 mt-1 text-gray-400" />
                    <div>
                      <p className="font-medium">{institusi.no_telp_institusi}</p>
                      <p className="text-sm text-gray-600">Telepon Institusi</p>
                    </div>
                  </div>
                )}

                {institusi.email_institusi && (
                  <div className="flex items-start space-x-3">
                    <Mail className="h-4 w-4 mt-1 text-gray-400" />
                    <div>
                      <p className="font-medium">{institusi.email_institusi}</p>
                      <p className="text-sm text-gray-600">Email Institusi</p>
                    </div>
                  </div>
                )}

                {institusi.nama_pendamping && (
                  <div className="flex items-start space-x-3">
                    <User className="h-4 w-4 mt-1 text-gray-400" />
                    <div>
                      <p className="font-medium">{institusi.nama_pendamping}</p>
                      <p className="text-sm text-gray-600">
                        Pendamping {institusi.no_telp_pendamping ? `• ${institusi.no_telp_pendamping}` : ''}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <QrCode className="h-5 w-5 mr-2" />
                QR Code & Verifikasi
              </CardTitle>
            </CardHeader>
            <CardContent>
              {qr ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span className="font-medium text-green-900">QR Code Aktif</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Siap Digunakan</Badge>
                  </div>

                  {qr.url && (
                    <div className="flex justify-center bg-white p-4 rounded-lg border">
                      <img
                        src={qr.url}
                        alt="QR Code"
                        className="w-48 h-48 object-contain"
                      />
                    </div>
                  )}

                  <div className="text-sm text-gray-600">
                    <p><strong>Token:</strong> <code className="bg-gray-100 px-2 py-1 rounded">{qr.token.substring(0, 8)}...</code></p>
                  </div>

                  <div className="flex space-x-2">
                    <Button asChild className="flex-1" size="sm">
                      <Link href={institusiQRCode(institusi.id).url}>
                        <QrCode className="w-4 h-4 mr-2" />
                        Detail QR Code
                      </Link>
                    </Button>
                    {verifyUrl && (
                      <Button asChild variant="outline" size="sm">
                        <a href={verifyUrl} target="_blank" rel="noopener noreferrer">
                          Buka Verifikasi
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <QrCode className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-4">QR Code belum tersedia</p>
                  <Button asChild size="sm">
                    <Link href={institusiQRCode(institusi.id).url}>
                      Generate QR Code
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center">
                <Trophy className="h-5 w-5 mr-2" />
                Cabang Lomba ({cabangLomba.length})
              </CardTitle>
              <Button asChild size="sm">
                <Link href={`/institusi/${institusi.id}/cabang-lomba/create`}>
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Cabang
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {cabangLomba.length === 0 ? (
              <div className="text-center py-8">
                <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 mb-4">Belum ada cabang lomba</p>
                <Button asChild>
                  <Link href={`/institusi/${institusi.id}/cabang-lomba/create`}>
                    <Plus className="w-4 h-4 mr-2" />
                    Tambah Cabang Lomba Pertama
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cabangLomba.map((cabang) => (
                  <div key={cabang.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-medium">{cabang.nama_cabang}</h4>
                        {cabang.kategori_lomba && (
                          <Badge variant="secondary" className="mt-1">
                            {cabang.kategori_lomba}
                          </Badge>
                        )}
                      </div>
                      <Badge variant={cabang.konsumsi_harian_count > 0 ? "default" : "outline"}>
                        {cabang.konsumsi_harian_count} hari
                      </Badge>
                    </div>

                    {cabang.nama_lomba && (
                      <p className="text-sm text-gray-600 mb-2">{cabang.nama_lomba}</p>
                    )}

                    <div className="flex items-center text-sm text-gray-500 mb-2">
                      <Calendar className="h-4 w-4 mr-1" />
                      {formatDate(cabang.tanggal_mulai)} - {formatDate(cabang.tanggal_selesai)}
                    </div>

                    {cabang.jumlah_peserta && (
                      <div className="flex items-center text-sm text-gray-500 mb-3">
                        <Users className="h-4 w-4 mr-1" />
                        {cabang.jumlah_peserta} peserta
                      </div>
                    )}

                    <div className="flex space-x-2">
                      <Button asChild size="sm" variant="outline" className="flex-1">
                        <Link href={`/konsumsi-harian?cabang_lomba_id=${cabang.id}`}>
                          <UtensilsCrossed className="w-3 h-3 mr-1" />
                          Konsumsi
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {cabangLomba.length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <Button asChild variant="outline" className="w-full">
                  <Link href={`/institusi/${institusi.id}/cabang-lomba`}>
                    <ArrowRight className="w-4 h-4 mr-2" />
                    Kelola Semua Cabang Lomba
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {konsumsi && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <UtensilsCrossed className="h-5 w-5 mr-2" />
                Status Konsumsi (Legacy)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="font-medium">Jumlah Porsi</div>
                  <div className="text-sm">
                    <span className="mr-3">Makanan Berat: {konsumsi.jml_makanan_berat ?? '-'}</span>
                    <span>Makanan Ringan: {konsumsi.jml_makanan_ringan ?? '-'}</span>
                  </div>
                </div>

                <div>
                  <div className="font-medium mb-2">Makanan Berat</div>
                  <div className="grid grid-cols-4 gap-2 text-sm">
                    <div className="space-y-1">
                      <div className="font-medium">Pagi</div>
                      <StatusBadge status={konsumsi.makanan_berat?.pagi?.status} />
                    </div>
                    <div className="space-y-1">
                      <div className="font-medium">Siang</div>
                      <StatusBadge status={konsumsi.makanan_berat?.siang?.status} />
                    </div>
                    <div className="space-y-1">
                      <div className="font-medium">Sore</div>
                      <StatusBadge status={konsumsi.makanan_berat?.sore?.status} />
                    </div>
                    <div className="space-y-1">
                      <div className="font-medium">Malam</div>
                      <StatusBadge status={konsumsi.makanan_berat?.malam?.status} />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}