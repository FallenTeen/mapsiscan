import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { type BreadcrumbItem } from '@/types';
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  Calendar,
  Users,
  Clock,
  CheckCircle,
  Clock3,
  Search,
  MapPin,
  Trophy,
  UtensilsCrossed,
  Coffee
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { dashboard } from '@/routes';
import { index as konsumsiIndexRoute} from '@/routes/institusi';

interface Institusi {
  id: number;
  nama_institusi: string;
  nama_pendamping: string;
  kategori_lomba: string;
  kota: string;
  provinsi: string;
}

interface CabangLomba {
  id: number;
  nama_cabang: string;
  kategori_lomba: string;
  nama_lomba: string;
  lokasi_lomba: string;
  institusi: Institusi;
}

interface KonsumsiHarian {
  id: number;
  cabang_lomba: CabangLomba;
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

interface Props {
  konsumsi_harian: {
    data: KonsumsiHarian[];
    current_page: number;
    total_pages: number;
    per_page: number;
    total: number;
  };
}
 const getBreadcrumbs = (): BreadcrumbItem[] => [
        {
            title: 'Dashboard',
            href: dashboard().url,
        },
        {
            title: 'Konsumsi',
            href: konsumsiIndexRoute().url,
        },
    ];

const KonsumsiHarianIndex: React.FC<Props> = ({ konsumsi_harian }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('table');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<KonsumsiHarian | null>(null);

  const handleDelete = (item: KonsumsiHarian) => {
    setItemToDelete(item);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      router.delete(`/konsumsi-harian/${itemToDelete.id}`, {
        onFinish: () => {
          setDeleteDialogOpen(false);
          setItemToDelete(null);
        },
      });
    }
  };

  const filteredData = konsumsi_harian.data.filter(item => {
    const matchesSearch = item.cabang_lomba.institusi.nama_institusi.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.cabang_lomba.institusi.nama_pendamping.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.cabang_lomba.nama_cabang.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const statusMap = {
      completed: { color: 'bg-green-100 text-green-800', text: 'Selesai' },
      partial: { color: 'bg-yellow-100 text-yellow-800', text: 'Sebagian' },
      pending: { color: 'bg-gray-100 text-gray-800', text: 'Menunggu' },
    };
    const s = statusMap[status as keyof typeof statusMap] || statusMap.pending;
    return <Badge className={s.color}>{s.text}</Badge>;
  };

  const getTotalMakanan = (item: KonsumsiHarian) => {
    return item.jml_makanan_pagi + item.jml_makanan_siang +
           item.jml_makanan_sore + item.jml_makanan_malam;
  };

  const getTotalSnack = (item: KonsumsiHarian) => {
    return item.jml_snack_pagi + item.jml_snack_siang +
           item.jml_snack_sore + item.jml_snack_malam;
  };

  const getActiveSessions = (item: KonsumsiHarian) => {
    const sessions = [
      { qty: item.jml_makanan_pagi, taken: item.makanan_pagi },
      { qty: item.jml_snack_pagi, taken: item.snack_pagi },
      { qty: item.jml_makanan_siang, taken: item.makanan_siang },
      { qty: item.jml_snack_siang, taken: item.snack_siang },
      { qty: item.jml_makanan_sore, taken: item.makanan_sore },
      { qty: item.jml_snack_sore, taken: item.snack_sore },
      { qty: item.jml_makanan_malam, taken: item.makanan_malam },
      { qty: item.jml_snack_malam, taken: item.snack_malam },
    ];


    const activeSessions = sessions.filter(s => s.qty > 0);
    const takenSessions = activeSessions.filter(s => s.taken);

    return {
      total: activeSessions.length,
      taken: takenSessions.length
    };
  };

  return (
    <>
      <Head title="Konsumsi Harian"/>

      <AppLayout breadcrumbs={getBreadcrumbs()}>
        <div className="container mx-auto py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Kelola Konsumsi Harian</h1>
              <p className="text-gray-600 mt-1">Kelola data konsumsi harian peserta lomba</p>
            </div>
            <div className="flex space-x-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewMode(viewMode === 'table' ? 'cards' : 'table')}
              >
                {viewMode === 'table' ? 'Tampilan Card' : 'Tampilan Tabel'}
              </Button>
              <Button asChild>
                <Link href="/konsumsi-harian/create">
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Konsumsi
                </Link>
              </Button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Cari institusi, pendamping, atau cabang lomba..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="pending">Menunggu</SelectItem>
                <SelectItem value="partial">Sebagian</SelectItem>
                <SelectItem value="completed">Selesai</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  Total Data
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{konsumsi_harian.total}</div>
                <p className="text-xs text-gray-500">konsumsi harian</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                  Selesai
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {konsumsi_harian.data.filter(item => item.status === 'completed').length}
                </div>
                <p className="text-xs text-gray-500">sudah diambil semua</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center">
                  <Clock3 className="h-4 w-4 mr-2 text-yellow-600" />
                  Sebagian
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">
                  {konsumsi_harian.data.filter(item => item.status === 'partial').length}
                </div>
                <p className="text-xs text-gray-500">sebagian diambil</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center">
                  <Clock className="h-4 w-4 mr-2 text-gray-600" />
                  Menunggu
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-600">
                  {konsumsi_harian.data.filter(item => item.status === 'pending').length}
                </div>
                <p className="text-xs text-gray-500">belum ada pengambilan</p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {filteredData.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {konsumsi_harian.data.length === 0 ? 'Belum Ada Data Konsumsi' : 'Tidak Ada Data yang Sesuai'}
                  </h3>
                  <p className="text-gray-500 mb-6">
                    {konsumsi_harian.data.length === 0
                      ? 'Mulai dengan menambahkan data konsumsi harian pertama.'
                      : 'Coba ubah filter atau pencarian Anda.'}
                  </p>
                  {konsumsi_harian.data.length === 0 && (
                    <Button asChild>
                      <Link href="/konsumsi-harian/create">
                        <Plus className="w-4 h-4 mr-2" />
                        Tambah Konsumsi Pertama
                      </Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : viewMode === 'cards' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                {filteredData.map((item) => {
                  const sessions = getActiveSessions(item);
                  const progressPercent = sessions.total > 0 ? (sessions.taken / sessions.total) * 100 : 0;

                  return (
                    <Card key={item.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-lg leading-tight">
                              {item.cabang_lomba.institusi.nama_institusi}
                            </CardTitle>
                            <div className="flex items-center text-sm text-gray-500 mt-1">
                              <MapPin className="h-3 w-3 mr-1" />
                              {item.cabang_lomba.institusi.kota}, {item.cabang_lomba.institusi.provinsi}
                            </div>
                          </div>
                          {getStatusBadge(item.status)}
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <Users className="h-4 w-4 mr-2" />
                          {item.cabang_lomba.institusi.nama_pendamping}
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center text-sm text-gray-600">
                            <Trophy className="h-4 w-4 mr-2" />
                            <div>
                              <div className="font-medium">{item.cabang_lomba.nama_cabang}</div>
                              <div className="text-xs text-gray-500">{item.cabang_lomba.kategori_lomba}</div>
                            </div>
                          </div>
                          {item.cabang_lomba.nama_lomba && (
                            <div className="text-xs text-gray-500 pl-6">
                              {item.cabang_lomba.nama_lomba}
                            </div>
                          )}
                          {item.cabang_lomba.lokasi_lomba && (
                            <div className="flex items-center text-xs text-gray-500 pl-6">
                              <MapPin className="h-3 w-3 mr-1" />
                              {item.cabang_lomba.lokasi_lomba}
                            </div>
                          )}
                        </div>

                        <div className="bg-blue-50 rounded-lg p-3">
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center">
                              <Calendar className="h-4 w-4 mr-2 text-blue-600" />
                              <span className="font-medium text-blue-900">Hari ke-{item.hari_ke}</span>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {new Date(item.tanggal).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'short'
                              })}
                            </Badge>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="bg-orange-50 rounded-lg p-3">
                            <div className="flex items-center justify-between">
                              <UtensilsCrossed className="h-4 w-4 text-orange-600" />
                              <span className="text-xl font-bold text-orange-800">{getTotalMakanan(item)}</span>
                            </div>
                            <p className="text-xs text-orange-600 mt-1">Makanan</p>
                          </div>
                          <div className="bg-green-50 rounded-lg p-3">
                            <div className="flex items-center justify-between">
                              <Coffee className="h-4 w-4 text-green-600" />
                              <span className="text-xl font-bold text-green-800">{getTotalSnack(item)}</span>
                            </div>
                            <p className="text-xs text-green-600 mt-1">Snack</p>
                          </div>
                        </div>

                        <div className="bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center justify-between text-sm mb-1">
                            <span className="text-gray-600">Sesi Diambil</span>
                            <span className="font-bold">{sessions.taken} / {sessions.total}</span>
                          </div>
                          {sessions.total > 0 ? (
                            <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full transition-all"
                                style={{ width: `${progressPercent}%` }}
                              />
                            </div>
                          ) : (
                            <p className="text-xs text-gray-500 mt-1">Tidak ada sesi aktif</p>
                          )}
                        </div>

                        {item.diambil_pada && (
                          <div className="text-xs text-gray-500 flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            Diambil: {new Date(item.diambil_pada).toLocaleString('id-ID')}
                          </div>
                        )}

                        <div className="border-t pt-4">
                          <div className="grid grid-cols-3 gap-2">
                            <Button asChild size="sm" variant="outline">
                              <Link href={`/konsumsi-harian/${item.id}`}>
                                <Eye className="w-3 h-3 mr-1" />
                                Detail
                              </Link>
                            </Button>
                            <Button asChild size="sm" variant="outline">
                              <Link href={`/konsumsi-harian/${item.id}/edit`}>
                                <Edit className="w-3 h-3 mr-1" />
                                Edit
                              </Link>
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDelete(item)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-3 h-3 mr-1" />
                              Hapus
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Daftar Konsumsi Harian</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Institusi & Lomba
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Hari/Tanggal
                          </th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                            Status
                          </th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                            Makanan
                          </th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                            Snack
                          </th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                            Progress
                          </th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                            Aksi
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredData.map((item) => {
                          const sessions = getActiveSessions(item);
                          const progressPercent = sessions.total > 0 ? (sessions.taken / sessions.total) * 100 : 0;

                          return (
                            <tr key={item.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4">
                                <div>
                                  <div className="font-medium text-gray-900">
                                    {item.cabang_lomba.institusi.nama_institusi}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {item.cabang_lomba.institusi.nama_pendamping}
                                  </div>
                                  <div className="text-xs text-gray-400 mt-1">
                                    {item.cabang_lomba.nama_lomba} • {item.cabang_lomba.lokasi_lomba}
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                              <div>
                                <div className="text-md font-bold text-gray-900">
                                  {(() => {
                                    const tanggal = new Date(item.tanggal);
                                    const tanggalStr = tanggal.toLocaleDateString('id-ID', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                    });

                                    // Tentukan hari ke berdasarkan tanggal
                                    const tanggalMulai = new Date('2025-10-21');
                                    const mulai = new Date(tanggalMulai.toDateString());
                                    const target = new Date(tanggal.toDateString());
                                    const diffTime = target.getTime() - mulai.getTime();
                                    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

                                    let hariKe: number | null = null;
                                    if (diffDays === 0) hariKe = 1;
                                    else if (diffDays === 1) hariKe = 2;
                                    else if (diffDays === 2) hariKe = 3;

                                    return (
                                      <>
                                        {hariKe !== null && (
                                          <div className="text-blue-700 font-semibold mb-1">
                                            Hari ke-{hariKe}
                                          </div>
                                        )}
                                        <div>{tanggalStr}</div>
                                      </>
                                    );
                                  })()}
                                </div>
                              </div>
                            </td>

                              <td className="px-6 py-4 text-center">
                                {getStatusBadge(item.status)}
                              </td>
                              <td className="px-6 py-4 text-center">
                                <div className="text-lg font-bold text-orange-600">
                                  {getTotalMakanan(item)}
                                </div>
                                <div className="text-xs text-gray-500">porsi</div>
                              </td>
                              <td className="px-6 py-4 text-center">
                                <div className="text-lg font-bold text-green-600">
                                  {getTotalSnack(item)}
                                </div>
                                <div className="text-xs text-gray-500">porsi</div>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex flex-col items-center">
                                  <span className="text-sm font-medium mb-1">
                                    {sessions.taken}/{sessions.total} sesi
                                  </span>
                                  {sessions.total > 0 ? (
                                    <div className="w-full max-w-[100px] bg-gray-200 rounded-full h-2">
                                      <div
                                        className="bg-blue-600 h-2 rounded-full"
                                        style={{ width: `${progressPercent}%` }}
                                      />
                                    </div>
                                  ) : (
                                    <span className="text-xs text-gray-400">-</span>
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end space-x-1">
                                  <Button asChild size="sm" variant="outline">
                                    <Link href={`/konsumsi-harian/${item.id}`}>
                                      <Eye className="w-3 h-3" />
                                    </Link>
                                  </Button>
                                  <Button asChild size="sm" variant="outline">
                                    <Link href={`/konsumsi-harian/${item.id}/edit`}>
                                      <Edit className="w-3 h-3" />
                                    </Link>
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleDelete(item)}
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </AppLayout>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Konsumsi Harian</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus data konsumsi harian untuk{' '}
              <span className="font-semibold">
                {itemToDelete?.cabang_lomba.institusi.nama_institusi} - Hari {itemToDelete?.hari_ke}
              </span>
              ? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default KonsumsiHarianIndex;
