import React, { useMemo } from 'react';
import { Head, Link } from '@inertiajs/react';
import { BreadcrumbItem } from '@/types';
import AppLayout from '@/layouts/app-layout';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Calendar, Users, MapPin, Clock,
  ArrowLeft, RefreshCw, Plus, ExternalLink
} from 'lucide-react';
import { dashboard } from '@/routes';
import { index as konsumsiIndexRoute } from '@/routes/konsumsi-harian';

interface CabangLomba {
  id: number;
  nama_cabang: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  hari_ke: number;
  total_hari: number;
  institusi: {
    id: number;
    nama_institusi: string;
    nama_pendamping: string;
  };
}

interface KonsumsiHarian {
  id: number;
  tanggal: string;
  hari_ke: number;
  overall_status: string;
  total_makanan: number;
  total_snack: number;
  sarapan: boolean;
  makan_siang: boolean;
  makan_malam: boolean;
  snack_pagi: boolean;
  snack_sore: boolean;
  sudah_diambil: boolean;
  diambil_pada: string | null;
  diambil_oleh: string | null;
}

interface Props {
  cabang_lomba: CabangLomba;
  konsumsi_harian: KonsumsiHarian[];
  token: string | null;
}

const getBreadcrumbs = (institusiId: number, institusiName: string): BreadcrumbItem[] => [
  {
    title: 'Dashboard',
    href: dashboard().url,
  },
  {
    title: 'Konsumsi',
    href: konsumsiIndexRoute().url,
  },
  {
    title: institusiName,
    href: `/institusi/${institusiId}`,
  },
  {
    title: 'Cabang Lomba',
    href: `/institusi/${institusiId}/cabang-lomba`,
  },
];

export default function KonsumsiByCabang({ cabang_lomba, konsumsi_harian, token }: Props) {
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

    const konsumsiWithCorrectHariKe = useMemo(() => {
    return konsumsi_harian
        .map(item => {
        const tanggalKonsumsi = item.tanggal;
        const hariKe = getHariKe(tanggalKonsumsi);

        return {
            ...item,
            hari_ke: hariKe,
            isValid: hariKe !== null
        };
        })
        .filter(item => item.isValid)
        .sort((a, b) => new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime());
    }, [konsumsi_harian]);
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatDateShort = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short'
    });
  };

  const handleGenerateKonsumsi = () => {
    if (confirm('Apakah Anda yakin ingin generate konsumsi harian untuk cabang ini?')) {
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = `/institusi/${cabang_lomba.institusi.id}/cabang-lomba/${cabang_lomba.id}/generate-konsumsi`;

      const csrfInput = document.createElement('input');
      csrfInput.type = 'hidden';
      csrfInput.name = '_token';
      csrfInput.value = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';
      form.appendChild(csrfInput);

      document.body.appendChild(form);
      form.submit();
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 hover:bg-green-100';
      case 'partial':
        return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100';
      case 'pending':
      default:
        return 'bg-gray-100 text-gray-600 hover:bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Selesai';
      case 'partial':
        return 'Sebagian';
      case 'pending':
      default:
        return 'Belum';
    }
  };

  const getMealStatus = (item: KonsumsiHarian) => {
    const meals = [
      { key: 'sarapan', label: 'Sarapan', status: item.sarapan },
      { key: 'makan_siang', label: 'Siang', status: item.makan_siang },
      { key: 'makan_malam', label: 'Malam', status: item.makan_malam },
    ];

    return meals.map(meal => ({
      ...meal,
      status: meal.status
    }));
  };

  const getSnackStatus = (item: KonsumsiHarian) => {
    const snacks = [
      { key: 'snack_pagi', label: 'Pagi', status: item.snack_pagi },
      { key: 'snack_sore', label: 'Sore', status: item.snack_sore },
    ];

    return snacks.map(snack => ({
      ...snack,
      status: snack.status
    }));
  };

  return (
    <AppLayout breadcrumbs={getBreadcrumbs(cabang_lomba.institusi.id, cabang_lomba.institusi.nama_institusi)}>
      <Head title={`Konsumsi - ${cabang_lomba.nama_cabang}`} />

      <div className="container mx-auto py-6">
        <PageHeader
          title={`Konsumsi Harian - ${cabang_lomba.nama_cabang}`}
          description="Kelola konsumsi harian per cabang lomba"
        >
          <div className="flex space-x-3">
            <Link href={`/institusi/${cabang_lomba.institusi.id}/cabang-lomba`}>
              <Button variant="outline" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Kembali
              </Button>
            </Link>
            <Button
              onClick={handleGenerateKonsumsi}
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Generate Konsumsi
            </Button>
          </div>
        </PageHeader>

        {/* Branch Info Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Informasi Cabang Lomba
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Nama Cabang</p>
                <p className="font-semibold">{cabang_lomba.nama_cabang}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Hari</p>
                <Badge variant="outline" className="text-lg">
                  {cabang_lomba.total_hari} hari
                </Badge>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Tanggal Mulai</p>
                <p className="font-semibold">{formatDate(cabang_lomba.tanggal_mulai)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Tanggal Selesai</p>
                <p className="font-semibold">{formatDate(cabang_lomba.tanggal_selesai)}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Institusi</p>
                <p className="font-semibold">{cabang_lomba.institusi.nama_institusi}</p>
                <p className="text-sm text-gray-500">{cabang_lomba.institusi.nama_pendamping}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* QR Code Section */}
        {token && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ExternalLink className="w-5 h-5" />
                QR Code untuk Verifikasi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Gunakan QR code ini untuk verifikasi konsumsi pada cabang ini
                  </p>
                  <p className="font-mono text-sm bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                    Token: {token}
                  </p>
                </div>
                <Button variant="default" asChild>
                  <a href={`/konsumsi-harian/verify/${token}`} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Buka QR Code
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Daily Consumption Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Konsumsi Harian ({konsumsiWithCorrectHariKe.length} hari)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {konsumsiWithCorrectHariKe.length === 0 ? (
              <div className="text-center py-8">
                <div className="flex flex-col items-center justify-center text-gray-500">
                  <Calendar className="h-12 w-12 mb-2 opacity-50" />
                  <p className="text-lg font-medium mb-2">Belum ada data konsumsi harian</p>
                  <p className="text-sm mb-4">Klik tombol "Generate Konsumsi" untuk membuat data konsumsi harian</p>
                  <Button onClick={handleGenerateKonsumsi}>
                    <Plus className="h-4 w-4 mr-2" />
                    Generate Konsumsi
                  </Button>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="min-w-[120px]">Hari/Tanggal</TableHead>
                      <TableHead className="min-w-[80px] text-center">Hari Ke</TableHead>
                      <TableHead className="min-w-[200px] text-center">Makanan</TableHead>
                      <TableHead className="min-w-[150px] text-center">Snack</TableHead>
                      <TableHead className="min-w-[120px]">Status</TableHead>
                      <TableHead className="min-w-[150px]">Diambil</TableHead>
                      <TableHead className="min-w-[100px] text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {konsumsiWithCorrectHariKe.map((item) => (
                      <TableRow key={item.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="space-y-1">
                            <div className="font-medium">{formatDate(item.tanggal)}</div>
                            <div className="text-sm text-gray-500">{formatDateShort(item.tanggal)}</div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                        {item.hari_ke !== null ? (
                            <Badge variant="outline" className="text-lg font-bold">
                            {item.hari_ke}
                            </Badge>
                        ) : (
                            <Badge variant="secondary" className="text-xs">
                            N/A
                            </Badge>
                        )}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1 justify-center">
                            {getMealStatus(item).map((meal) => (
                              <Badge
                                key={meal.key}
                                variant={meal.status ? "default" : "secondary"}
                                className={`text-xs ${
                                  meal.status
                                    ? 'bg-green-100 text-green-800 hover:bg-green-100'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-100'
                                }`}
                              >
                                {meal.label}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1 justify-center">
                            {getSnackStatus(item).map((snack) => (
                              <Badge
                                key={snack.key}
                                variant={snack.status ? "default" : "secondary"}
                                className={`text-xs ${
                                  snack.status
                                    ? 'bg-blue-100 text-blue-800 hover:bg-blue-100'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-100'
                                }`}
                              >
                                {snack.label}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(item.overall_status)}>
                            {getStatusText(item.overall_status)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1 text-sm">
                            <div className="text-gray-600">
                              {item.diambil_pada ? (
                                <>
                                  <Clock className="h-3 w-3 inline mr-1" />
                                  {item.diambil_pada}
                                </>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </div>
                            <div className="text-gray-600">
                              {item.diambil_oleh ? (
                                <>
                                  <Users className="h-3 w-3 inline mr-1" />
                                  {item.diambil_oleh}
                                </>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                            className="h-8 px-3 text-xs"
                          >
                            <Link href={`/institusi/${cabang_lomba.institusi.id}/cabang-lomba/${cabang_lomba.id}/konsumsi/${item.id}`}>
                              Detail
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
