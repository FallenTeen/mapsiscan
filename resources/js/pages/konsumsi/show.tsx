import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { PageProps, BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { index as konsumsiIndexRoute } from '@/routes/konsumsi-harian';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Edit,
  Calendar,
  Clock,
  Utensils,
  Coffee,
  ExternalLink
} from 'lucide-react';

interface InstitusiBrief {
  id: number;
  nama_institusi: string;
  nama_pendamping: string;
  nama_lomba: string;
  lokasi_lomba: string;
  qrcode?: {
    token: string;
  } | null;
}

interface KonsumsiHarian {
  id: number;
  institusi: InstitusiBrief;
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
  created_at: string;
  updated_at: string;
}

interface Props extends PageProps {
  konsumsi_harian: KonsumsiHarian;
}

const KonsumsiHarianShow = ({ konsumsi_harian }: Props) => {
  const getSessionStatus = (sessionKey: string, isTaken: boolean, jumlah: number) => {
    if (jumlah === 0) return { label: 'Tidak Tersedia', color: 'text-gray-400' };
    return isTaken
      ? { label: 'Sudah Diambil', color: 'text-green-600' }
      : { label: 'Belum Diambil', color: 'text-red-600' };
  };

  const sessions = [
    { key: 'makanan_pagi', label: 'Makan Pagi', icon: Utensils, jumlah: konsumsi_harian?.jml_makanan_pagi ?? 0 },
    { key: 'snack_pagi', label: 'Snack Pagi', icon: Coffee, jumlah: konsumsi_harian?.jml_snack_pagi ?? 0 },
    { key: 'makanan_siang', label: 'Makan Siang', icon: Utensils, jumlah: konsumsi_harian?.jml_makanan_siang ?? 0 },
    { key: 'snack_siang', label: 'Snack Siang', icon: Coffee, jumlah: konsumsi_harian?.jml_snack_siang ?? 0 },
    { key: 'makanan_sore', label: 'Makan Sore', icon: Utensils, jumlah: konsumsi_harian?.jml_makanan_sore ?? 0 },
    { key: 'snack_sore', label: 'Snack Sore', icon: Coffee, jumlah: konsumsi_harian?.jml_snack_sore ?? 0 },
    { key: 'makanan_malam', label: 'Makan Malam', icon: Utensils, jumlah: konsumsi_harian?.jml_makanan_malam ?? 0 },
    { key: 'snack_malam', label: 'Snack Malam', icon: Coffee, jumlah: konsumsi_harian?.jml_snack_malam ?? 0 },
  ];

  const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard().url },
    { title: 'Konsumsi', href: konsumsiIndexRoute().url },
    { title: `Detail - ${konsumsi_harian.institusi.nama_institusi}`, href: `/konsumsi-harian/${konsumsi_harian.id}` },
  ];

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Detail Konsumsi - ${konsumsi_harian.institusi.nama_institusi}`} />

      <div className="container mx-auto py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Detail Konsumsi Harian
            </h1>
            <p className="text-gray-600 mt-1">{konsumsi_harian.institusi.nama_institusi}</p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" asChild>
              <Link href="/konsumsi-harian">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Kembali
              </Link>
            </Button>
          </div>
          <Button variant="default" size="sm" asChild>
            <Link href={`/konsumsi-harian/${konsumsi_harian.id}/edit`}>
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Link>
          </Button>
        </div>

        {/* Informasi Utama */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Informasi Konsumsi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Institusi</label>
                <p className="text-lg font-semibold">{konsumsi_harian.institusi.nama_institusi}</p>
                <p className="text-sm text-gray-500">{konsumsi_harian.institusi.nama_pendamping}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Nama Lomba</label>
                <Badge variant="secondary" className="text-sm">
                  {konsumsi_harian.institusi.nama_lomba}
                </Badge>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Lokasi Lomba</label>
                <p className="text-lg font-semibold">{konsumsi_harian.institusi.lokasi_lomba}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Tanggal</label>
                <p className="text-lg font-semibold">
                  {new Date(konsumsi_harian.tanggal).toLocaleDateString('id-ID', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Status Sesi Konsumsi */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Utensils className="h-5 w-5 mr-2" />
              Status Sesi Konsumsi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sessions.map((session) => {
                const isTaken = konsumsi_harian[session.key as keyof KonsumsiHarian] as boolean;
                const status = getSessionStatus(session.key, isTaken, session.jumlah);
                const IconComponent = session.icon;

                return (
                  <div key={session.key} className={`p-4 border rounded-lg ${session.jumlah === 0 ? 'bg-gray-50 border-gray-200' : isTaken ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <IconComponent className={`h-5 w-5 ${session.jumlah === 0 ? 'text-gray-400' : isTaken ? 'text-green-600' : 'text-red-600'}`} />
                        <div>
                          <p className="font-medium">{session.label}</p>
                          <p className={`text-sm ${status.color}`}>{status.label}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Jumlah</p>
                        <p className="font-bold text-lg">{session.jumlah}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Status Umum */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              Status Pengambilan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-600 font-medium">Status</p>
                <p className="text-lg font-bold text-blue-800">
                  {konsumsi_harian.status === 'selesai' ? 'Selesai' :
                   konsumsi_harian.status === 'sebagian' ? 'Sebagian' : 'Belum Diambil'}
                </p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-green-600 font-medium">Sudah Diambil</p>
                <p className="text-lg font-bold text-green-800">
                  {konsumsi_harian.sudah_diambil ? 'Ya' : 'Tidak'}
                </p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <p className="text-sm text-purple-600 font-medium">Waktu Pengambilan</p>
                <p className="text-lg font-bold text-purple-800">
                  {konsumsi_harian.diambil_pada
                    ? new Date(konsumsi_harian.diambil_pada).toLocaleString('id-ID')
                    : '-'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Catatan */}
        {konsumsi_harian.catatan && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Catatan</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700">{konsumsi_harian.catatan}</p>
            </CardContent>
          </Card>
        )}

        {/* Informasi Tambahan */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Informasi Tambahan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Dibuat pada</p>
                <p className="font-medium">
                  {new Date(konsumsi_harian.created_at).toLocaleString('id-ID')}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Terakhir diupdate</p>
                <p className="font-medium">
                  {new Date(konsumsi_harian.updated_at).toLocaleString('id-ID')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tombol Aksi */}
        <div className="flex justify-between mt-6">
          <Button variant="outline" asChild>
            <Link href="/konsumsi-harian">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali ke Daftar
            </Link>
          </Button>
          <div className="flex space-x-2">
            {konsumsi_harian.institusi.qrcode?.token && (
              <Button variant="secondary" asChild>
                <a
                  href={`/konsumsi-harian/verify/${konsumsi_harian.institusi.qrcode.token}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Verifikasi QR
                </a>
              </Button>
            )}
            <Button variant="default" asChild>
              <Link href={`/konsumsi-harian/${konsumsi_harian.id}/edit`}>
                <Edit className="h-4 w-4 mr-2" />
                Edit Konsumsi
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default KonsumsiHarianShow;
