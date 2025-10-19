import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { PageProps } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
    ArrowLeft,
    Edit,
    Calendar,
    MapPin,
    Users,
    Trophy,
    Utensils,
    CheckCircle,
    Clock,
    XCircle,
    AlertCircle,
    Plus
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
} from "@/components/ui/alert-dialog";
import { type BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { index as institusiIndex } from '@/routes/institusi';

interface KonsumsiHarian {
    id: number;
    tanggal: string;
    hari_ke: number;
    jml_makanan_pagi: number;
    jml_makanan_siang: number;
    jml_makanan_sore: number;
    jml_makanan_malam: number;
    jml_snack_pagi: number;
    jml_snack_siang: number;
    jml_snack_sore: number;
    jml_snack_malam: number;
    sudah_diambil: boolean;
    overall_status?: string;
}

interface CabangLomba {
    id: number;
    nama_cabang: string;
    kategori_lomba: string;
    nama_lomba: string;
    lokasi_lomba: string;
    tanggal_pelaksanaan: string;
    jumlah_peserta?: number;
    detail_peserta?: string;
    keterangan?: string;
    konsumsi_harian: KonsumsiHarian[];
}

interface Institusi {
    id: number;
    nama_institusi: string;
}

interface Props extends PageProps {
    institusi: Institusi;
    cabang_lomba: CabangLomba;
}

export default function CabangLombaShow({ auth, institusi, cabang_lomba }: Props) {
    const [processing, setProcessing] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedKonsumsi, setSelectedKonsumsi] = useState<KonsumsiHarian | null>(null);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Dashboard',
            href: dashboard().url,
        },
        {
            title: 'Institusi',
            href: institusiIndex().url,
        },
        {
            title: institusi.nama_institusi,
            href: `/institusi-show/${institusi.id}`,
        },
        {
            title: 'Cabang Lomba',
            href: `/institusi/${institusi.id}/cabang-lomba`,
        },
        {
            title: cabang_lomba.nama_cabang,
            href: '#',
        },
    ];

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            weekday: 'long'
        });
    };

    const getStatusIcon = (konsumsi: KonsumsiHarian) => {
        if (konsumsi.sudah_diambil) {
            return <CheckCircle className="w-5 h-5 text-green-500" />;
        }

        const hasActiveSession =
            konsumsi.jml_makanan_pagi > 0 ||
            konsumsi.jml_makanan_siang > 0 ||
            konsumsi.jml_makanan_sore > 0 ||
            konsumsi.jml_makanan_malam > 0 ||
            konsumsi.jml_snack_pagi > 0 ||
            konsumsi.jml_snack_siang > 0 ||
            konsumsi.jml_snack_sore > 0 ||
            konsumsi.jml_snack_malam > 0;

        if (hasActiveSession) {
            return <Clock className="w-5 h-5 text-yellow-500" />;
        }

        return <XCircle className="w-5 h-5 text-gray-400" />;
    };

    const getStatusBadge = (konsumsi: KonsumsiHarian) => {
        if (konsumsi.sudah_diambil) {
            return <Badge className="bg-green-500">Selesai</Badge>;
        }

        const hasActiveSession =
            konsumsi.jml_makanan_pagi > 0 ||
            konsumsi.jml_makanan_siang > 0 ||
            konsumsi.jml_makanan_sore > 0 ||
            konsumsi.jml_makanan_malam > 0 ||
            konsumsi.jml_snack_pagi > 0 ||
            konsumsi.jml_snack_siang > 0 ||
            konsumsi.jml_snack_sore > 0 ||
            konsumsi.jml_snack_malam > 0;

        if (hasActiveSession) {
            return <Badge className="bg-yellow-500">Menunggu</Badge>;
        }

        return <Badge variant="secondary">Belum Diatur</Badge>;
    };

    const handleEdit = () => {
        router.visit(`/institusi/${institusi.id}/cabang-lomba/${cabang_lomba.id}/edit`);
    };

    const handleEditKonsumsi = (konsumsiId: number) => {
        router.visit(`/konsumsi-harian/${konsumsiId}/edit`);
    };

    const getTotalMakanan = (konsumsi: KonsumsiHarian) => {
        return konsumsi.jml_makanan_pagi + konsumsi.jml_makanan_siang +
               konsumsi.jml_makanan_sore + konsumsi.jml_makanan_malam;
    };

    const getTotalSnack = (konsumsi: KonsumsiHarian) => {
        return konsumsi.jml_snack_pagi + konsumsi.jml_snack_siang +
               konsumsi.jml_snack_sore + konsumsi.jml_snack_malam;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${cabang_lomba.nama_cabang} - ${institusi.nama_institusi}`} />

            <div className="container mx-auto py-6">
                {/* Header */}
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            {cabang_lomba.nama_cabang}
                        </h1>
                        <p className="text-gray-600 mt-1">
                            {institusi.nama_institusi}
                        </p>
                    </div>
                    <div className="flex space-x-3">
                        <Button variant="outline" asChild>
                            <Link href={`/institusi/${institusi.id}/cabang-lomba`}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Kembali
                            </Link>
                        </Button>
                        <Button variant="outline" onClick={handleEdit}>
                            <Edit className="w-4 h-4 mr-2" />
                            Edit Cabang
                        </Button>
                    </div>
                </div>

                {/* Alert Info */}
                <Alert className="mb-6">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                        <strong>Status:</strong> Cabang lomba ini memiliki {cabang_lomba.konsumsi_harian.length} hari data konsumsi.
                        {cabang_lomba.konsumsi_harian.length === 0 && ' Belum ada data konsumsi yang diatur.'}
                    </AlertDescription>
                </Alert>

                {/* Info Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium flex items-center">
                                <Trophy className="h-4 w-4 mr-2" />
                                Kategori
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="font-medium">{cabang_lomba.kategori_lomba}</div>
                            <p className="text-xs text-gray-500 mt-1">{cabang_lomba.nama_lomba}</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium flex items-center">
                                <Calendar className="h-4 w-4 mr-2" />
                                Tanggal
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="font-medium">
                                {new Date(cabang_lomba.tanggal_pelaksanaan).toLocaleDateString('id-ID', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric'
                                })}
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                {new Date(cabang_lomba.tanggal_pelaksanaan).toLocaleDateString('id-ID', { weekday: 'long' })}
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium flex items-center">
                                <Users className="h-4 w-4 mr-2" />
                                Peserta
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="font-medium">{cabang_lomba.jumlah_peserta || '-'} orang</div>
                            <p className="text-xs text-gray-500 mt-1">Total peserta</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium flex items-center">
                                <Utensils className="h-4 w-4 mr-2" />
                                Konsumsi
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="font-medium">{cabang_lomba.konsumsi_harian.length} hari</div>
                            <p className="text-xs text-gray-500 mt-1">Data tersimpan</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Detail Informasi */}
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle>Informasi Detail</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-600">Nama Lomba</label>
                                <p className="text-lg">{cabang_lomba.nama_lomba}</p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600">Kategori</label>
                                <p className="text-lg">{cabang_lomba.kategori_lomba}</p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600">Lokasi Lomba</label>
                                <div className="flex items-center text-gray-700 mt-1">
                                    <MapPin className="h-4 w-4 mr-2" />
                                    {cabang_lomba.lokasi_lomba}
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600">Tanggal Pelaksanaan</label>
                                <div className="flex items-center text-gray-700 mt-1">
                                    <Calendar className="h-4 w-4 mr-2" />
                                    {formatDate(cabang_lomba.tanggal_pelaksanaan)}
                                </div>
                            </div>
                        </div>

                        {cabang_lomba.detail_peserta && (
                            <div>
                                <label className="text-sm font-medium text-gray-600">Detail Peserta</label>
                                <p className="text-gray-700 mt-1">{cabang_lomba.detail_peserta}</p>
                            </div>
                        )}

                        {cabang_lomba.keterangan && (
                            <div>
                                <label className="text-sm font-medium text-gray-600">Keterangan</label>
                                <p className="text-gray-700 mt-1">{cabang_lomba.keterangan}</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Data Konsumsi Harian */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center">
                                <Utensils className="h-5 w-5 mr-2" />
                                Data Konsumsi Harian
                            </CardTitle>
                            {cabang_lomba.konsumsi_harian.length > 0 && (
                                <Button size="sm" asChild>
                                    <Link href={`/konsumsi-harian/create?cabang_lomba_id=${cabang_lomba.id}`}>
                                        <Plus className="w-4 h-4 mr-2" />
                                        Tambah Hari
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent>
                        {cabang_lomba.konsumsi_harian.length === 0 ? (
                            <div className="text-center py-12">
                                <Utensils className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">
                                    Belum Ada Data Konsumsi
                                </h3>
                                <p className="text-gray-500 mb-6">
                                    Data konsumsi untuk cabang lomba ini sudah dibuat otomatis saat pembuatan cabang.
                                    Anda dapat mengedit jumlah konsumsi per sesi.
                                </p>
                                <Button asChild>
                                    <Link href={`/konsumsi-harian/create?cabang_lomba_id=${cabang_lomba.id}`}>
                                        <Plus className="w-4 h-4 mr-2" />
                                        Tambah Data Konsumsi
                                    </Link>
                                </Button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {cabang_lomba.konsumsi_harian.map((konsumsi) => (
                                    <div key={konsumsi.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                                        {/* Header Konsumsi */}
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center space-x-3">
                                                {getStatusIcon(konsumsi)}
                                                <div>
                                                    <h4 className="font-medium text-lg">
                                                        {formatDate(konsumsi.tanggal)}
                                                    </h4>
                                                    <p className="text-sm text-gray-500">Hari ke-{konsumsi.hari_ke}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                {getStatusBadge(konsumsi)}
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => handleEditKonsumsi(konsumsi.id)}
                                                >
                                                    <Edit className="w-3 h-3 mr-1" />
                                                    Edit
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Summary Cards */}
                                        <div className="grid grid-cols-2 gap-3 mb-4">
                                            <div className="bg-orange-50 rounded-lg p-3 border border-orange-200">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-sm font-medium text-orange-900">Total Makanan</p>
                                                        <p className="text-2xl font-bold text-orange-600 mt-1">
                                                            {getTotalMakanan(konsumsi)}
                                                        </p>
                                                    </div>
                                                    <Utensils className="h-8 w-8 text-orange-400" />
                                                </div>
                                            </div>

                                            <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-sm font-medium text-blue-900">Total Snack</p>
                                                        <p className="text-2xl font-bold text-blue-600 mt-1">
                                                            {getTotalSnack(konsumsi)}
                                                        </p>
                                                    </div>
                                                    <Utensils className="h-8 w-8 text-blue-400" />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Detail Sesi */}
                                        <div className="space-y-3">
                                            <div className="text-sm font-medium text-gray-700">Rincian Konsumsi:</div>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                {/* Makanan */}
                                                <div className="bg-gray-50 rounded p-2 border">
                                                    <p className="text-xs text-gray-600 mb-1">Makanan Pagi</p>
                                                    <p className="font-semibold text-orange-600">
                                                        {konsumsi.jml_makanan_pagi} porsi
                                                    </p>
                                                </div>
                                                <div className="bg-gray-50 rounded p-2 border">
                                                    <p className="text-xs text-gray-600 mb-1">Makanan Siang</p>
                                                    <p className="font-semibold text-orange-600">
                                                        {konsumsi.jml_makanan_siang} porsi
                                                    </p>
                                                </div>
                                                <div className="bg-gray-50 rounded p-2 border">
                                                    <p className="text-xs text-gray-600 mb-1">Makanan Sore</p>
                                                    <p className="font-semibold text-orange-600">
                                                        {konsumsi.jml_makanan_sore} porsi
                                                    </p>
                                                </div>
                                                <div className="bg-gray-50 rounded p-2 border">
                                                    <p className="text-xs text-gray-600 mb-1">Makanan Malam</p>
                                                    <p className="font-semibold text-orange-600">
                                                        {konsumsi.jml_makanan_malam} porsi
                                                    </p>
                                                </div>

                                                {/* Snack */}
                                                <div className="bg-blue-50 rounded p-2 border border-blue-200">
                                                    <p className="text-xs text-blue-600 mb-1">Snack Pagi</p>
                                                    <p className="font-semibold text-blue-700">
                                                        {konsumsi.jml_snack_pagi} porsi
                                                    </p>
                                                </div>
                                                <div className="bg-blue-50 rounded p-2 border border-blue-200">
                                                    <p className="text-xs text-blue-600 mb-1">Snack Siang</p>
                                                    <p className="font-semibold text-blue-700">
                                                        {konsumsi.jml_snack_siang} porsi
                                                    </p>
                                                </div>
                                                <div className="bg-blue-50 rounded p-2 border border-blue-200">
                                                    <p className="text-xs text-blue-600 mb-1">Snack Sore</p>
                                                    <p className="font-semibold text-blue-700">
                                                        {konsumsi.jml_snack_sore} porsi
                                                    </p>
                                                </div>
                                                <div className="bg-blue-50 rounded p-2 border border-blue-200">
                                                    <p className="text-xs text-blue-600 mb-1">Snack Malam</p>
                                                    <p className="font-semibold text-blue-700">
                                                        {konsumsi.jml_snack_malam} porsi
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Summary Card */}
                {cabang_lomba.konsumsi_harian.length > 0 && (
                    <Card className="mt-6 bg-blue-50 border-blue-200">
                        <CardContent className="pt-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-blue-600">
                                        {cabang_lomba.konsumsi_harian.length}
                                    </div>
                                    <div className="text-sm text-blue-700 mt-1">Total Hari</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-orange-600">
                                        {cabang_lomba.konsumsi_harian.reduce((sum, k) => sum + getTotalMakanan(k), 0)}
                                    </div>
                                    <div className="text-sm text-orange-700 mt-1">Total Makanan</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-purple-600">
                                        {cabang_lomba.konsumsi_harian.reduce((sum, k) => sum + getTotalSnack(k), 0)}
                                    </div>
                                    <div className="text-sm text-purple-700 mt-1">Total Snack</div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Delete Dialog */}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Data Konsumsi</AlertDialogTitle>
                        <AlertDialogDescription>
                            Apakah Anda yakin ingin menghapus data konsumsi untuk tanggal{' '}
                            {selectedKonsumsi && formatDate(selectedKonsumsi.tanggal)}?
                            Tindakan ini tidak dapat dibatalkan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => {
                                if (selectedKonsumsi) {
                                    setProcessing(true);
                                    router.delete(`/konsumsi-harian/${selectedKonsumsi.id}`, {
                                        onFinish: () => {
                                            setProcessing(false);
                                            setIsDeleteDialogOpen(false);
                                            setSelectedKonsumsi(null);
                                        }
                                    });
                                }
                            }}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            Hapus
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
