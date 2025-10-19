import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/page-header';
import { Link, Head, router } from '@inertiajs/react';
import {
    Eye,
    Pencil,
    Trash2,
    QrCode,
    FileText,
    Download,
    MapPin,
    User,
    Trophy,
    Calendar,
    Building2,
    Users,
    UtensilsCrossed,
    Target,
    ArrowRight,
    Workflow,
    Plus,
    CheckCircle,
    Clock
} from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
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
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/components/ui/use-toast';
import { dashboard } from '@/routes';
import { index as institusiIndex, create as institusiCreate, edit as institusiEdit, show as institusiShow, destroy as institusiDestroy, qrcode as institusiQRCode } from '@/routes/institusi';
import axios from 'axios';
import jsPDF from 'jspdf';

interface Institusi {
    id: number;
    nama_institusi: string;
    kota: string;
    provinsi: string;
    nama_pendamping: string;
    kategori_lomba: string;
    nama_lomba: string;
    qrcode?: {
        id: number;
        token: string;
        url: string;
        download_png_url?: string;
        download_pdf_url?: string;
    };
    konsumsi?: {
        total: number;
        sudah_diambil: number;
        belum_diambil: number;
        items: Array<{
            id: number;
            tanggal: string;
            hari_ke: number;
            sudah_diambil: boolean;
            diambil_pada: string | null;
        }>;
    };
}

interface Props {
    institusi: Institusi[];
    flash: {
        message?: string;
    };
}

const getBreadcrumbs = (): BreadcrumbItem[] => [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
    {
        title: 'Institusi',
        href: institusiIndex().url,
    },
];

export default function Index({ institusi, flash }: Props) {
    const { toast } = useToast();
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedInstitusi, setSelectedInstitusi] = useState<Institusi | null>(null);
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [isSelectAll, setIsSelectAll] = useState(false);
    const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

    useEffect(() => {
        if (flash && flash.message) {
            toast({
                title: "Notifikasi",
                description: flash.message,
            });
        }
    }, [flash, toast]);

    const batchDownloadQRPNG = async () => {
        const ids = isSelectAll ? institusi.map(i => i.id) : selectedItems;
        if (ids.length === 0) {
            toast({ title: 'Pilih institusi terlebih dahulu', variant: 'destructive' });
            return;
        }

        for (const id of ids) {
            const inst = institusi.find(i => i.id === id);
            if (inst && inst.qrcode) {
                await downloadQRCodePNG(inst);
                await new Promise(res => setTimeout(res, 400));
            }
        }
        toast({ title: 'Batch download selesai' });
    };

    const handleDelete = (institusi: Institusi) => {
        setSelectedInstitusi(institusi);
        setIsDeleteDialogOpen(true);
    };

    const confirmDelete = () => {
        if (selectedInstitusi) {
            router.delete(institusiDestroy(selectedInstitusi.id).url);
        }
        setIsDeleteDialogOpen(false);
        setSelectedInstitusi(null);
    };

    const handleSelectAll = () => {
        if (isSelectAll) {
            setSelectedItems([]);
        } else {
            setSelectedItems(institusi.map(item => item.id));
        }
        setIsSelectAll(!isSelectAll);
    };

    const handleSelectItem = (id: number) => {
        if (selectedItems.includes(id)) {
            setSelectedItems(selectedItems.filter(item => item !== id));
        } else {
            setSelectedItems([...selectedItems, id]);
        }
    };

    const getWorkflowStatus = (inst: Institusi) => {
        const hasQR = !!inst.qrcode;
        const hasKonsumsi = inst.konsumsi && inst.konsumsi.total > 0;

        if (hasQR && hasKonsumsi) return { status: 'complete', text: 'Lengkap', color: 'bg-green-100 text-green-800' };
        if (hasKonsumsi) return { status: 'partial', text: 'Perlu QR', color: 'bg-yellow-100 text-yellow-800' };
        return { status: 'initial', text: 'Perlu Setup', color: 'bg-gray-100 text-gray-800' };
    };

    const downloadQRCode = async (institusi: Institusi, format: 'png' | 'pdf') => {
        if (!institusi.qrcode) {
            toast({
                title: "Error",
                description: "QR Code tidak tersedia untuk institusi ini",
                variant: "destructive",
            });
            return;
        }

        try {
            if (format === 'pdf') {
                await downloadQRCodePDF(institusi);
            } else {
                await downloadQRCodePNG(institusi);
            }
        } catch (error) {
            console.error('Download error:', error);
            toast({
                title: "Gagal",
                description: "Terjadi kesalahan saat mengunduh QR Code",
                variant: "destructive",
            });
        }
    };

    const downloadQRCodePNG = async (institusi: Institusi) => {
        try {
            if (institusi.qrcode?.download_png_url) {
                const link = document.createElement('a');
                link.href = institusi.qrcode.download_png_url;
                link.download = `qrcode-${institusi.nama_institusi.replace(/\s+/g, '-').toLowerCase()}.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                toast({
                    title: "Berhasil",
                    description: "QR Code berhasil diunduh sebagai PNG",
                });
                return;
            }

            const response = await fetch(`/institusi/${institusi.id}/qrcode/download?format=png`);

            if (!response.ok) {
                throw new Error('Download failed');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `qrcode-${institusi.nama_institusi.replace(/\s+/g, '-').toLowerCase()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            toast({
                title: "Berhasil",
                description: "QR Code berhasil diunduh sebagai PNG",
            });

        } catch (error) {
            console.error('Error downloading PNG:', error);

            if (institusi.qrcode?.url) {
                try {
                    const response = await fetch(institusi.qrcode.url);
                    const blob = await response.blob();
                    const url = window.URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `qrcode-${institusi.nama_institusi.replace(/\s+/g, '-').toLowerCase()}.png`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    window.URL.revokeObjectURL(url);

                    toast({
                        title: "Berhasil",
                        description: "QR Code berhasil diunduh sebagai PNG",
                    });
                } catch (fallbackError) {
                    throw new Error('All download methods failed');
                }
            } else {
                throw error;
            }
        }
    };

    const downloadQRCodePDF = async (institusi: Institusi) => {
        try {
            const response = await fetch(`/institusi/${institusi.id}/qrcode/download?format=pdf`);

            if (!response.ok) {
                throw new Error('Failed to fetch QR data');
            }

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.message || 'Failed to get QR data');
            }

            const data = result.data;

            const doc = new jsPDF();
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();

            doc.setFontSize(20);
            doc.setFont('helvetica', 'bold');
            doc.text('QR Code Institusi', pageWidth / 2, 20, { align: 'center' });

            doc.setFontSize(12);
            doc.setFont('helvetica', 'normal');
            doc.text(`Nama Institusi: ${data.institusi.nama_institusi}`, 20, 40);

            if (data.institusi.kategori_lomba) {
                doc.text(`Kategori Lomba: ${data.institusi.kategori_lomba}`, 20, 50);
            }

            if (data.institusi.nama_lomba) {
                doc.text(`Nama Lomba: ${data.institusi.nama_lomba}`, 20, 60);
            }

            if (data.qrImageSrc) {
                const imgWidth = 100;
                const imgHeight = 100;
                const x = (pageWidth - imgWidth) / 2;
                const y = 80;

                doc.addImage(data.qrImageSrc, 'PNG', x, y, imgWidth, imgHeight);
            }

            if (data.institusi.nama_pendamping) {
                doc.text(`Pendamping: ${data.institusi.nama_pendamping}`, 20, 200);
            }

            doc.text('URL Verifikasi:', 20, 210);
            doc.setFontSize(10);
            doc.text(data.verifyUrl, 20, 220, { maxWidth: pageWidth - 40 });

            doc.setFontSize(8);
            doc.setFont('helvetica', 'normal');
            doc.text(`Dibuat pada: ${new Date().toLocaleString('id-ID')}`, 20, pageHeight - 20);

            const fileName = data.filename || `qrcode-${institusi.nama_institusi.replace(/\s+/g, '-').toLowerCase()}.pdf`;
            doc.save(fileName);

            toast({
                title: "Berhasil",
                description: "QR Code berhasil diunduh sebagai PDF",
            });

        } catch (error) {
            console.error('Error downloading PDF:', error);
            toast({
                title: "Gagal",
                description: "Terjadi kesalahan saat mengunduh QR Code PDF",
                variant: "destructive",
            });
        }
    };

    const regenerateQRCode = async (institusiId: number) => {
        try {
            const response = await axios.post(`/institusi/${institusiId}/regenerate-qr`, {}, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                }
            });

            if (response.data.success) {
                toast({
                    title: "Berhasil",
                    description: "QR Code berhasil digenerate ulang",
                });
                router.reload();
            }
        } catch (error) {
            toast({
                title: "Gagal",
                description: "Terjadi kesalahan saat generate ulang QR Code",
                variant: "destructive",
            });
        }
    };

    return (
        <AppLayout breadcrumbs={getBreadcrumbs()}>
            <Head title="Daftar Institusi" />

            <div className="container mx-auto py-6">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Kelola Institusi</h1>
                        <p className="text-gray-600 mt-1">Langkah pertama dalam workflow sistem konsumsi</p>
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
                            <Link href={institusiCreate().url}>
                                <Plus className="w-4 h-4 mr-2" />
                                Tambah Institusi
                            </Link>
                        </Button>
                    </div>
                </div>

                <Alert className="mb-6">
                    <Workflow className="h-4 w-4" />
                    <AlertDescription>
                        <strong>Langkah Selanjutnya:</strong> Setelah menambah institusi → Pilih institusi → Tambah cabang lomba → Input konsumsi
                    </AlertDescription>
                </Alert>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium flex items-center">
                                <Building2 className="h-4 w-4 mr-2" />
                                Total Institusi
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{institusi.length}</div>
                            <p className="text-xs text-gray-500">Institusi terdaftar</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium flex items-center">
                                <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                                Setup Lengkap
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">
                                {institusi.filter(i => getWorkflowStatus(i).status === 'complete').length}
                            </div>
                            <p className="text-xs text-gray-500">Siap digunakan</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium flex items-center">
                                <Clock className="h-4 w-4 mr-2 text-yellow-600" />
                                Perlu Setup
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-yellow-600">
                                {institusi.filter(i => getWorkflowStatus(i).status !== 'complete').length}
                            </div>
                            <p className="text-xs text-gray-500">Belum lengkap</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium flex items-center">
                                <UtensilsCrossed className="h-4 w-4 mr-2" />
                                Total Konsumsi
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {institusi.reduce((sum, i) => sum + (i.konsumsi?.total || 0), 0)}
                            </div>
                            <p className="text-xs text-gray-500">Hari konsumsi</p>
                        </CardContent>
                    </Card>
                </div>

                {viewMode === 'table' && institusi.length > 0 && (
                    <div className="flex items-center mb-4">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={batchDownloadQRPNG}
                            disabled={selectedItems.length === 0 && !isSelectAll}
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Batch Download QR PNG
                        </Button>
                        <span className="ml-3 text-xs text-gray-500">Download QR semua institusi terpilih</span>
                    </div>
                )}

                {institusi.length === 0 ? (
                    <Card>
                        <CardContent className="text-center py-12">
                            <Building2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                                Belum Ada Institusi
                            </h3>
                            <p className="text-gray-500 mb-6">
                                Mulai dengan menambahkan institusi pertama untuk sistem konsumsi lomba.
                            </p>
                            <Button asChild>
                                <Link href={institusiCreate().url}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Tambah Institusi Pertama
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                ) : viewMode === 'cards' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {institusi.map((item) => {
                            const workflowStatus = getWorkflowStatus(item);
                            return (
                                <Card key={item.id} className="hover:shadow-lg transition-shadow">
                                    <CardHeader>
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <CardTitle className="text-lg leading-tight">
                                                    {item.nama_institusi}
                                                </CardTitle>
                                                <div className="flex items-center text-sm text-gray-500 mt-1">
                                                    <MapPin className="h-3 w-3 mr-1" />
                                                    {item.kota}, {item.provinsi}
                                                </div>
                                            </div>
                                            <Badge className={workflowStatus.color}>
                                                {workflowStatus.text}
                                            </Badge>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="flex items-center text-sm text-gray-600">
                                            <User className="h-4 w-4 mr-2" />
                                            {item.nama_pendamping}
                                        </div>

                                        {item.kategori_lomba && (
                                            <div className="flex items-center text-sm text-gray-600">
                                                <Trophy className="h-4 w-4 mr-2" />
                                                {item.kategori_lomba}
                                            </div>
                                        )}

                                        {item.konsumsi && (
                                            <div className="bg-gray-50 rounded-lg p-3">
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="font-medium">Konsumsi Harian</span>
                                                    <Badge variant="outline">
                                                        {item.konsumsi.total} hari
                                                    </Badge>
                                                </div>
                                                <div className="text-xs text-gray-500 mt-1">
                                                    {item.konsumsi.sudah_diambil} sudah diambil • {item.konsumsi.belum_diambil} belum
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex items-center justify-between text-sm">
                                            <span className="font-medium">QR Code</span>
                                            {item.qrcode ? (
                                                <Badge variant="default">Aktif</Badge>
                                            ) : (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => regenerateQRCode(item.id)}
                                                    className="h-6 text-xs"
                                                >
                                                    <QrCode className="w-3 h-3 mr-1" />
                                                    Generate
                                                </Button>
                                            )}
                                        </div>

                                        <div className="border-t pt-4">
                                            <div className="grid grid-cols-2 gap-2 mb-3">
                                                <Button asChild size="sm" variant="outline">
                                                    <Link href={institusiShow(item.id).url}>
                                                        <Eye className="w-3 h-3 mr-1" />
                                                        Detail
                                                    </Link>
                                                </Button>
                                                <Button asChild size="sm" variant="outline">
                                                    <Link href={`/institusi/${item.id}/cabang-lomba`}>
                                                        <Target className="w-3 h-3 mr-1" />
                                                        Cabang
                                                    </Link>
                                                </Button>
                                            </div>

                                            {workflowStatus.status === 'initial' && (
                                                <Button asChild className="w-full" size="sm">
                                                    <Link href={`/institusi/${item.id}/cabang-lomba/create`}>
                                                        <ArrowRight className="w-3 h-3 mr-1" />
                                                        Tambah Cabang Lomba
                                                    </Link>
                                                </Button>
                                            )}

                                            {workflowStatus.status === 'partial' && (
                                                <Button asChild className="w-full" size="sm">
                                                    <Link href={institusiQRCode(item.id).url}>
                                                        <QrCode className="w-3 h-3 mr-1" />
                                                        Generate QR Code
                                                    </Link>
                                                </Button>
                                            )}

                                            {workflowStatus.status === 'complete' && (
                                                <div className="space-y-2">
                                                    <Button asChild className="w-full" size="sm" variant="outline">
                                                        <Link href={institusiQRCode(item.id).url}>
                                                            <QrCode className="w-3 h-3 mr-1" />
                                                            Lihat QR Code
                                                        </Link>
                                                    </Button>
                                                    <div className="grid grid-cols-2 gap-1">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => downloadQRCode(item, 'png')}
                                                            className="text-xs"
                                                        >
                                                            <Download className="w-3 h-3 mr-1" />
                                                            PNG
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => downloadQRCode(item, 'pdf')}
                                                            className="text-xs"
                                                        >
                                                            <FileText className="w-3 h-3 mr-1" />
                                                            PDF
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                ) : (
                    <Card>
                        <CardHeader>
                            <CardTitle>Daftar Institusi</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-12">
                                            <Checkbox
                                                checked={isSelectAll}
                                                onCheckedChange={handleSelectAll}
                                            />
                                        </TableHead>
                                        <TableHead>Institusi</TableHead>
                                        <TableHead>Lokasi</TableHead>
                                        <TableHead>Pendamping</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Konsumsi</TableHead>
                                        <TableHead>QR Code</TableHead>
                                        <TableHead className="text-right">Aksi</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {institusi.map((item) => {
                                        const workflowStatus = getWorkflowStatus(item);
                                        return (
                                            <TableRow key={item.id}>
                                                <TableCell>
                                                    <Checkbox
                                                        checked={selectedItems.includes(item.id)}
                                                        onCheckedChange={() => handleSelectItem(item.id)}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <div className="font-medium">{item.nama_institusi}</div>
                                                        {item.kategori_lomba && (
                                                            <div className="text-sm text-gray-500">{item.kategori_lomba}</div>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-sm">
                                                        {item.kota}, {item.provinsi}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-sm">{item.nama_pendamping}</div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge className={workflowStatus.color}>
                                                        {workflowStatus.text}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {item.konsumsi ? (
                                                        <div className="text-sm">
                                                            <div>{item.konsumsi.total} hari</div>
                                                            <div className="text-xs text-gray-500">
                                                                {item.konsumsi.sudah_diambil} diambil
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-sm text-gray-400">Belum ada</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={item.qrcode ? "default" : "secondary"}>
                                                        {item.qrcode ? 'Aktif' : 'Belum Ada'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex items-center justify-end space-x-1">
                                                        <Button asChild size="sm" variant="outline">
                                                            <Link href={institusiShow(item.id).url}>
                                                                <Eye className="w-3 h-3" />
                                                            </Link>
                                                        </Button>
                                                        <Button asChild size="sm" variant="outline">
                                                            <Link href={institusiEdit(item.id).url}>
                                                                <Pencil className="w-3 h-3" />
                                                            </Link>
                                                        </Button>
                                                        {item.qrcode && (
                                                            <>
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() => downloadQRCode(item, 'png')}
                                                                    title="Download PNG"
                                                                >
                                                                    <Download className="w-3 h-3" />
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() => downloadQRCode(item, 'pdf')}
                                                                    title="Download PDF"
                                                                >
                                                                    <FileText className="w-3 h-3" />
                                                                </Button>
                                                            </>
                                                        )}
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => handleDelete(item)}
                                                        >
                                                            <Trash2 className="w-3 h-3" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}

            </div>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Institusi</AlertDialogTitle>
                        <AlertDialogDescription>
                            Apakah Anda yakin ingin menghapus institusi "{selectedInstitusi?.nama_institusi}"?
                            Semua data terkait termasuk QR code dan konsumsi akan ikut terhapus.
                            Tindakan ini tidak dapat dibatalkan.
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
        </AppLayout>
    );
}
