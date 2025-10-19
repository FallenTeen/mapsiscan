import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { PageProps, BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { index as konsumsiIndexRoute } from '@/routes/konsumsi-harian';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  Save,
  Calendar,
  Utensils,
  Coffee,
  AlertCircle
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface InstitusiBrief {
  id: number;
  nama_institusi: string;
  nama_pendamping: string;
  nama_lomba: string;
  lokasi_lomba: string;
}

interface KonsumsiHarian {
  id: number;
  institusi: InstitusiBrief;
  cabang_lomba_id: string | number;
  tanggal: string;
  hari_ke: number;

  makanan_pagi: boolean;
  makanan_siang: boolean;
  makanan_sore: boolean;
  makanan_malam: boolean;
  snack_pagi: boolean;
  snack_siang: boolean;
  snack_sore: boolean;
  snack_malam: boolean;

  jml_makanan_pagi: number;
  jml_makanan_siang: number;
  jml_makanan_sore: number;
  jml_makanan_malam: number;
  jml_snack_pagi: number;
  jml_snack_siang: number;
  jml_snack_sore: number;
  jml_snack_malam: number;
  sudah_diambil: boolean;
  diambil_pada: string | null;
  status: string;
  catatan: string | null;
}

interface Props extends PageProps {
  konsumsi_harian?: KonsumsiHarian | null;
}

const KonsumsiHarianEdit: React.FC<Props> = ({ konsumsi_harian }) => {
  const [data, setData] = useState(() => ({
    cabang_lomba_id: konsumsi_harian?.cabang_lomba_id ?? '',
    tanggal: konsumsi_harian?.tanggal ? new Date(konsumsi_harian.tanggal).toISOString().split('T')[0] : '',
    hari_ke: konsumsi_harian?.hari_ke ?? 1,
    jml_makanan_pagi: konsumsi_harian?.jml_makanan_pagi ?? 0,
    jml_makanan_siang: konsumsi_harian?.jml_makanan_siang ?? 0,
    jml_makanan_sore: konsumsi_harian?.jml_makanan_sore ?? 0,
    jml_makanan_malam: konsumsi_harian?.jml_makanan_malam ?? 0,
    jml_snack_pagi: konsumsi_harian?.jml_snack_pagi ?? 0,
    jml_snack_siang: konsumsi_harian?.jml_snack_siang ?? 0,
    jml_snack_sore: konsumsi_harian?.jml_snack_sore ?? 0,
    jml_snack_malam: konsumsi_harian?.jml_snack_malam ?? 0,
    catatan: konsumsi_harian?.catatan ?? '',
  }));

  const [processing, setProcessing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (field: string, value: string) => {
  if (field === 'tanggal') {
    const hariKe = getHariKe(value);
    setData(prev => ({
      ...prev,
      tanggal: value,
      hari_ke: hariKe ?? 1,
    }));
  } else {
    setData(prev => ({
      ...prev,
      [field]: value
    }));
  }
  if (errors[field]) {
    setErrors(prev => ({ ...prev, [field]: '' }));
  }
};

  if (!konsumsi_harian) {
    return (
      <AppLayout>
        <Head title="Edit Konsumsi" />
        <div className="max-w-4xl mx-auto p-6">
          <div className="text-center py-8">
            <p className="text-lg font-medium text-gray-700">Data konsumsi tidak tersedia.</p>
            <div className="mt-4">
              <Button asChild>
                <Link href="/konsumsi-harian">Kembali ke daftar</Link>
              </Button>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    setErrors({});

    router.put(`/konsumsi-harian/${konsumsi_harian.id}`, data, {
      onError: (errors) => {
        setErrors(errors);
        setProcessing(false);
      },
      onFinish: () => setProcessing(false),
    });
  };

  const handleJumlahChange = (field: keyof typeof data, value: string) => {
    const numValue = parseInt(value) || 0;
    setData(prev => ({ ...prev, [field]: Math.max(0, numValue) }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const sessions = [
    {
      key: 'makanan_pagi',
      label: 'Makan Pagi',
      icon: Utensils,
      jumlahKey: 'jml_makanan_pagi' as keyof typeof data,
      color: 'orange',
      status: konsumsi_harian.makanan_pagi
    },
    {
      key: 'snack_pagi',
      label: 'Snack Pagi',
      icon: Coffee,
      jumlahKey: 'jml_snack_pagi' as keyof typeof data,
      color: 'blue',
      status: konsumsi_harian.snack_pagi
    },
    {
      key: 'makanan_siang',
      label: 'Makan Siang',
      icon: Utensils,
      jumlahKey: 'jml_makanan_siang' as keyof typeof data,
      color: 'orange',
      status: konsumsi_harian.makanan_siang
    },
    {
      key: 'snack_siang',
      label: 'Snack Siang',
      icon: Coffee,
      jumlahKey: 'jml_snack_siang' as keyof typeof data,
      color: 'blue',
      status: konsumsi_harian.snack_siang
    },
    {
      key: 'makanan_sore',
      label: 'Makan Sore',
      icon: Utensils,
      jumlahKey: 'jml_makanan_sore' as keyof typeof data,
      color: 'orange',
      status: konsumsi_harian.makanan_sore
    },
    {
      key: 'snack_sore',
      label: 'Snack Sore',
      icon: Coffee,
      jumlahKey: 'jml_snack_sore' as keyof typeof data,
      color: 'blue',
      status: konsumsi_harian.snack_sore
    },
    {
      key: 'makanan_malam',
      label: 'Makan Malam',
      icon: Utensils,
      jumlahKey: 'jml_makanan_malam' as keyof typeof data,
      color: 'orange',
      status: konsumsi_harian.makanan_malam
    },
    {
      key: 'snack_malam',
      label: 'Snack Malam',
      icon: Coffee,
      jumlahKey: 'jml_snack_malam' as keyof typeof data,
      color: 'blue',
      status: konsumsi_harian.snack_malam
    },
  ];
const getHariKe = (tanggalInput: string): number | null => {
  if (!tanggalInput) return null;

  const tanggalMulai = new Date('2025-10-21');
  const tanggal = new Date(tanggalInput);

  const mulai = new Date(tanggalMulai.toDateString());
  const target = new Date(tanggal.toDateString());

  const diffTime = target.getTime() - mulai.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 1;
  if (diffDays === 1) return 2;
  if (diffDays === 2) return 3;

  return null;
};


  const getColorClasses = (color: string, status: boolean) => {
    const colors = {
      orange: status
        ? 'bg-orange-50 border-orange-200'
        : 'bg-gray-50 border-gray-200',
      blue: status
        ? 'bg-blue-50 border-blue-200'
        : 'bg-gray-50 border-gray-200',
    };
    return colors[color as keyof typeof colors];
  };

  const totalMakanan = data.jml_makanan_pagi + data.jml_makanan_siang +
                       data.jml_makanan_sore + data.jml_makanan_malam;
  const totalSnack = data.jml_snack_pagi + data.jml_snack_siang +
                     data.jml_snack_sore + data.jml_snack_malam;
                     
  const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard().url },
    { title: 'Konsumsi', href: konsumsiIndexRoute().url },
    { title: `Detail - ${konsumsi_harian.institusi.nama_institusi}`, href: `/konsumsi-harian/${konsumsi_harian.id}` },
    { title: 'Edit Konsumsi', href: `/konsumsi-harian/${konsumsi_harian.id}/edit` },
  ];

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Edit Konsumsi - ${konsumsi_harian.institusi.nama_institusi}`} />

      <div className="container mx-auto py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Edit Konsumsi Harian
            </h1>
            <p className="text-gray-600 mt-1">{konsumsi_harian.institusi.nama_institusi}</p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" asChild>
              <Link href={`/konsumsi-harian/${konsumsi_harian.id}`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Kembali
              </Link>
            </Button>
          </div>
        </div>

        {/* Info Alert */}
        <Alert className="mb-6 bg-blue-50 border-blue-200">
          <AlertCircle className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            <strong>Catatan:</strong> Halaman ini hanya untuk mengedit jumlah konsumsi dan tanggal.
            Untuk mengubah status pengambilan, gunakan fitur verifikasi QR Code.
          </AlertDescription>
        </Alert>

        {/* Informasi Utama */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Informasi Konsumsi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Institusi</label>
                <p className="text-lg font-semibold">{konsumsi_harian.institusi.nama_institusi}</p>
                <p className="text-sm text-gray-500">{konsumsi_harian.institusi.nama_pendamping}</p>
              </div>
               <div>
                <label className="text-sm font-medium text-gray-600">Nama Lomba</label>
                <p className="text-lg font-semibold">{konsumsi_harian.institusi.nama_lomba}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Lokasi Lomba</label>
                <p className="text-lg font-semibold">{konsumsi_harian.institusi.lokasi_lomba}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Form Edit */}
        <form onSubmit={handleSubmit}>
          {/* Tanggal */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                Tanggal
              </CardTitle>
            </CardHeader>
            <CardContent>
                <div>
                <Label htmlFor="tanggal">Tanggal Konsumsi</Label>
                <Input
                    id="tanggal"
                    type="date"
                    value={data.tanggal}
                    onChange={(e) => handleChange('tanggal', e.target.value)}
                    className={errors.tanggal ? 'border-red-500' : ''}
                />
                {errors.tanggal && (
                    <p className="text-sm text-red-600 mt-1">{errors.tanggal}</p>
                )}
                {data.tanggal && data.hari_ke !== null && (
                    <p className="text-sm text-green-600 mt-1">
                    Hari ke-{data.hari_ke}
                    </p>
                )}
                {data.tanggal && data.hari_ke === null && (
                    <p className="text-sm text-amber-600 mt-1">
                    Tanggal ini tidak memiliki nomor hari (hanya 21-23 Okt 2025 yang valid)
                    </p>
                )}
                </div>
            </CardContent>
          </Card>

          {/* Jumlah Konsumsi */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Utensils className="h-5 w-5 mr-2" />
                Jumlah Konsumsi per Sesi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sessions.map((session) => {
                  const IconComponent = session.icon;
                  const jumlah = data[session.jumlahKey] as number;

                  return (
                    <div
                      key={session.key}
                      className={`p-4 border rounded-lg ${getColorClasses(session.color, session.status)}`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <IconComponent className="h-5 w-5 text-gray-700" />
                          <span className="font-medium text-gray-900">{session.label}</span>
                        </div>
                        {session.status && (
                          <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">
                            Sudah Diambil
                          </Badge>
                        )}
                      </div>
                      <div>
                        <Label htmlFor={session.jumlahKey as string} className="text-sm font-medium">
                          Jumlah Porsi
                        </Label>
                        <Input
                          id={session.jumlahKey as string}
                          type="number"
                          min="0"
                          value={jumlah}
                          onChange={(e) => handleJumlahChange(session.jumlahKey, e.target.value)}
                          className={`mt-1 ${errors[session.jumlahKey] ? 'border-red-500' : ''}`}
                        />
                        {errors[session.jumlahKey] && (
                          <p className="text-sm text-red-600 mt-1">{errors[session.jumlahKey]}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Summary */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-2xl font-bold text-blue-600">{totalMakanan}</div>
                  <div className="text-sm text-blue-600">Total Makanan</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="text-2xl font-bold text-green-600">{totalSnack}</div>
                  <div className="text-sm text-green-600">Total Snack</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="text-2xl font-bold text-purple-600">{totalMakanan + totalSnack}</div>
                  <div className="text-sm text-purple-600">Total Keseluruhan</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Catatan */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Catatan</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={data.catatan}
                onChange={(e) => setData(prev => ({ ...prev, catatan: e.target.value }))}
                placeholder="Tambahkan catatan jika diperlukan..."
                rows={3}
              />
            </CardContent>
          </Card>

          {/* Tombol Aksi */}
          <div className="flex justify-between">
            <Button variant="outline" type="button" asChild>
              <Link href={`/konsumsi-harian/${konsumsi_harian.id}`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Batal
              </Link>
            </Button>
            <Button type="submit" disabled={processing}>
              <Save className="h-4 w-4 mr-2" />
              {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
};

export default KonsumsiHarianEdit;
