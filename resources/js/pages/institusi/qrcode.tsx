import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/page-header';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Download, FileText } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { index as institusiIndex } from '@/routes/institusi';
import { useRef } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface Institusi {
    id: number;
    nama_institusi: string;
    nama_pendamping: string;
    kategori_lomba: string;
    nama_lomba: string;
    qrcode: {
        id: number;
        token: string;
        url: string;
    };
}

interface Props {
    institusi: Institusi;
    verifyUrl: string;
}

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
        title: 'QR Code',
        href: '#',
    },
];

export default function QRCode({ institusi, verifyUrl }: Props) {
    const qrCardRef = useRef<HTMLDivElement>(null);

    const downloadQRCode = async () => {
        try {
            const response = await fetch(institusi.qrcode.url);
            if (response.ok) {
                const blob = await response.blob();
                const blobUrl = URL.createObjectURL(blob);

                const link = document.createElement('a');
                link.href = blobUrl;
                link.download = `qrcode-${institusi.nama_institusi.replace(/\s+/g, '-').toLowerCase()}.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
                return;
            }
        } catch (error) {
            console.warn('Direct download failed, trying canvas method:', error);
        }
        if (!qrCardRef.current) {
            alert('Tidak dapat menemukan elemen QR Code');
            return;
        }

        try {
            const canvas = await html2canvas(qrCardRef.current, {
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                scale: 2,
                width: qrCardRef.current.scrollWidth,
                height: qrCardRef.current.scrollHeight,
                logging: false,
            });

            const image = canvas.toDataURL('image/png');

            const link = document.createElement('a');
            link.href = image;
            link.download = `qrcode-${institusi.nama_institusi.replace(/\s+/g, '-').toLowerCase()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setTimeout(() => URL.revokeObjectURL(image), 100);
        } catch (error) {
            console.error('Error downloading QR code:', error);
            alert('Gagal mendownload QR Code. Silakan refresh halaman dan coba lagi.');
        }
    };

    const downloadQRCodePDF = () => {
        try {
            const doc = new jsPDF();
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();
            doc.setFontSize(20);
            doc.setFont(undefined, 'bold');
            doc.text('QR Code Institusi', pageWidth / 2, 20, { align: 'center' });
            doc.setFontSize(12);
            doc.setFont(undefined, 'normal');
            doc.text(`Nama Institusi: ${institusi.nama_institusi}`, 20, 40);
            doc.text(`Kategori Lomba: ${institusi.kategori_lomba}`, 20, 50);
            doc.text(`Nama Lomba: ${institusi.nama_lomba}`, 20, 60);
            const img = new Image();
            img.onload = function() {
                const imgWidth = 100;
                const imgHeight = 100;
                const x = (pageWidth - imgWidth) / 2;
                const y = 80;

                doc.addImage(institusi.qrcode.url, 'PNG', x, y, imgWidth, imgHeight);
                doc.text(`Pendamping: ${institusi.nama_pendamping}`, 20, 200);
                doc.text('URL Verifikasi:', 20, 210);
                doc.setFontSize(10);
                doc.text(verifyUrl, 20, 220, { maxWidth: pageWidth - 40 });
                doc.setFontSize(8);
                doc.setFont(undefined, 'normal');
                doc.text(`Dibuat pada: ${new Date().toLocaleString('id-ID')}`, 20, pageHeight - 20);
                const fileName = `qrcode-${institusi.nama_institusi.replace(/\s+/g, '-').toLowerCase()}.pdf`;
                doc.save(fileName);
            };
            img.src = institusi.qrcode.url;

        } catch (error) {
            console.error('Error downloading PDF:', error);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`QR Code - ${institusi.nama_institusi}`} />

            <div className="container mx-auto py-6">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">QR Code Konsumsi</h1>
                        <p className="text-gray-600 mt-1">QR Code untuk verifikasi pengambilan konsumsi</p>
                    </div>
                    <div className="flex space-x-3">
                        <Button variant="outline" asChild>
                            <Link href={institusiIndex().url}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Kembali
                            </Link>
                        </Button>
                        <Button onClick={downloadQRCode}>
                            <Download className="w-4 h-4 mr-2" />
                            Download PNG
                        </Button>
                        <Button onClick={downloadQRCodePDF}>
                            <FileText className="w-4 h-4 mr-2" />
                            Download PDF
                        </Button>
                    </div>
                </div>

                <div className="flex justify-center">
                    <Card className="w-full max-w-md" ref={qrCardRef}>
                        <CardHeader className="text-center">
                            <CardTitle>{institusi.nama_institusi}</CardTitle>
                            <CardDescription>
                                {institusi.kategori_lomba} - {institusi.nama_lomba}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center">
                            <div className="mb-4 p-4 bg-white rounded-lg">
                                <img
                                    src={institusi.qrcode.url}
                                    alt="QR Code"
                                    className="w-64 h-64"
                                />
                            </div>
                            <div className="text-center mt-2">
                                <p className="text-sm text-muted-foreground">Scan QR code untuk verifikasi pengambilan konsumsi</p>
                                <p className="text-xs mt-1 text-muted-foreground">atau kunjungi</p>
                                <p className="text-sm font-medium break-all mt-1">{verifyUrl}</p>
                            </div>
                        </CardContent>
                        <CardFooter className="flex flex-col items-center text-center">
                            <p className="text-sm font-medium">Pendamping: {institusi.nama_pendamping}</p>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}