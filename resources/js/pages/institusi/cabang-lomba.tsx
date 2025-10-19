import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { PageProps } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
    Plus, 
    Calendar, 
    Clock, 
    Users, 
    ArrowLeft, 
    Trophy,
    MapPin,
    Edit,
    Trash2,
    Utensils,
    AlertCircle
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
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription } from '@/components/ui/alert';
import { type BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { index as institusiIndex } from '@/routes/institusi';

interface CabangLomba {
    id: number;
    nama_cabang: string;
    kategori_lomba?: string;
    nama_lomba?: string;
    lokasi_lomba?: string;
    tanggal_pelaksanaan: string | null;
    jumlah_peserta?: number;
    konsumsi_harian_count: number;
    created_at: string;
}

interface Institusi {
    id: number;
    nama_institusi: string;
    nama_pendamping: string;
    kota: string;
    provinsi: string;
}

interface Props extends PageProps {
    institusi: Institusi;
    cabang_lomba: CabangLomba[];
}

export default function CabangLombaIndex({ auth, institusi, cabang_lomba }: Props) {
    const [processing, setProcessing] = useState(false);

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
            href: '#',
        },
    ];

    const formatDate = (dateString: string | null) => {
        if (!dateString || dateString === '1970-01-01') {
            return 'Belum diatur';
        }
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const handleDelete = (cabangId: number) => {
        if (confirm('Apakah Anda yakin ingin menghapus cabang lomba ini? Semua data konsumsi harian juga akan dihapus.')) {
            setProcessing(true);
            router.delete(`/institusi/${institusi.id}/cabang-lomba/${cabangId}`, {
                onFinish: () => setProcessing(false),
            });
        }
    };

    const handleGenerateKonsumsi = (cabangId: number) => {
        setProcessing(true);
        router.post(`/institusi/${institusi.id}/cabang-lomba/${cabangId}/generate-konsumsi`, {}, {
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Cabang Lomba - ${institusi.nama_institusi}`} />
            
            <div className="container mx-auto py-6">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Kelola Cabang Lomba</h1>
                        <p className="text-gray-600 mt-1">
                            <strong>{institusi.nama_institusi}</strong> ({institusi.kota}, {institusi.provinsi})
                        </p>
                    </div>
                    <div className="flex space-x-3">
                        <Button variant="outline" asChild>
                            <Link href={`/institusi-show/${institusi.id}`}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Kembali
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link href={`/institusi/${institusi.id}/cabang-lomba/create`}>
                                <Plus className="w-4 h-4 mr-2" />
                                Tambah Cabang Lomba
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Info Alert */}
                <Alert className="mb-6">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                        <strong>Cara Kerja:</strong> Setiap institusi dapat memiliki beberapa cabang lomba. 
                        Setiap cabang lomba memiliki jadwal dan data konsumsi terpisah.
                    </AlertDescription>
                </Alert>

                {cabang_lomba.length === 0 ? (
                    <Card>
                        <CardContent className="text-center py-12">
                            <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                                Belum Ada Cabang Lomba
                            </h3>
                            <p className="text-gray-500 mb-6">
                                Mulai dengan menambahkan cabang lomba pertama untuk institusi ini.
                            </p>
                            <Button asChild>
                                <Link href={`/institusi/${institusi.id}/cabang-lomba/create`}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Tambah Cabang Lomba Pertama
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {cabang_lomba.map((cabang) => (
                            <Card key={cabang.id} className="hover:shadow-lg transition-shadow">
                                <CardHeader>
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <CardTitle className="text-lg leading-tight">
                                                {cabang.nama_cabang}
                                            </CardTitle>
                                            {cabang.kategori_lomba && (
                                                <Badge variant="secondary" className="mt-2">
                                                    {cabang.kategori_lomba}
                                                </Badge>
                                            )}
                                        </div>
                                        <div className="flex space-x-1">
                                            <Button variant="outline" size="sm" asChild>
                                                <Link href={`/institusi/${institusi.id}/cabang-lomba/${cabang.id}/edit`}>
                                                    <Edit className="h-3 w-3" />
                                                </Link>
                                            </Button>
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Hapus Cabang Lomba</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            Apakah Anda yakin ingin menghapus cabang lomba "{cabang.nama_cabang}"? 
                                                            Semua data konsumsi harian juga akan dihapus. Tindakan ini tidak dapat dibatalkan.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                                        <AlertDialogAction
                                                            onClick={() => handleDelete(cabang.id)}
                                                            className="bg-red-600 hover:bg-red-700"
                                                        >
                                                            Hapus
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {/* Informasi Lomba */}
                                    {cabang.nama_lomba && (
                                        <div className="text-sm">
                                            <span className="font-medium text-gray-700">Lomba:</span>
                                            <p className="text-gray-600">{cabang.nama_lomba}</p>
                                        </div>
                                    )}

                                    {cabang.lokasi_lomba && (
                                        <div className="flex items-center text-sm text-gray-600">
                                            <MapPin className="h-4 w-4 mr-2" />
                                            {cabang.lokasi_lomba}
                                        </div>
                                    )}

                                    {/* Jadwal */}
                                    <div className="space-y-2">
                                        <div className="flex items-center text-sm text-gray-600">
                                            <Calendar className="h-4 w-4 mr-2" />
                                            <span className="font-medium">Tanggal Pelaksanaan:</span>
                                        </div>
                                        <div className="text-sm text-gray-600 ml-6">
                                            {cabang.konsumsi_harian_count > 0 ? (
                                                <>
                                                    <div className="font-medium">
                                                        {cabang.konsumsi_harian_count} hari konsumsi
                                                    </div>
                                                    <div className="text-xs text-gray-500 mt-1">
                                                        Lihat detail di menu Kelola Konsumsi
                                                    </div>
                                                </>
                                            ) : (
                                                cabang.tanggal_pelaksanaan && cabang.tanggal_pelaksanaan !== '1970-01-01' ? (
                                                    <>
                                                        <div>{formatDate(cabang.tanggal_pelaksanaan)}</div>
                                                        <div className="text-xs text-gray-500 mt-1">
                                                            {new Date(cabang.tanggal_pelaksanaan).toLocaleDateString('id-ID', { weekday: 'long' })}
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div className="text-gray-500 italic">Belum diatur</div>
                                                )
                                            )}
                                        </div>
                                    </div>

                                    {/* Peserta */}
                                    {cabang.jumlah_peserta && (
                                        <div className="flex items-center text-sm text-gray-600">
                                            <Users className="h-4 w-4 mr-2" />
                                            {cabang.jumlah_peserta} peserta
                                        </div>
                                    )}

                                    {/* Status Konsumsi */}
                                    <div className="border-t pt-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center text-sm text-gray-600">
                                                <Utensils className="h-4 w-4 mr-2" />
                                                <span className="font-medium">Konsumsi Harian</span>
                                            </div>
                                            <Badge variant={cabang.konsumsi_harian_count > 0 ? "default" : "secondary"}>
                                                {cabang.konsumsi_harian_count} hari
                                            </Badge>
                                        </div>

                                        <div className="flex space-x-2">
                                            {cabang.konsumsi_harian_count === 0 ? (
                                                <Button 
                                                    size="sm" 
                                                    variant="outline" 
                                                    onClick={() => handleGenerateKonsumsi(cabang.id)}
                                                    disabled={processing}
                                                    className="flex-1"
                                                >
                                                    Generate Konsumsi
                                                </Button>
                                            ) : (
                                                <Button size="sm" variant="outline" asChild className="flex-1">
                                                    <Link href={`/institusi/${institusi.id}/cabang-lomba/${cabang.id}`}>
                                                        Kelola Konsumsi
                                                    </Link>
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}