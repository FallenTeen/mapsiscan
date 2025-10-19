import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { PageProps } from '@/types';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  QrCode,
  Building2,
  Calendar,
  Download,
  FileText,
  Grid3x3,
  Layout
} from 'lucide-react';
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
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import jsPDF from 'jspdf';

interface Institusi {
  id: number;
  nama_institusi: string;
  nama_pendamping: string;
  kategori_lomba: string;
  kota: string;
  provinsi: string;
}

interface QRCodeData {
  id: number;
  url_qr: string;
  token: string;
  institusi: Institusi;
  created_at: string;
  updated_at: string;
}

interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

interface PaginatedQRCodes {
  data: QRCodeData[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  links: PaginationLink[];
}

interface Props extends PageProps {
  qr_codes: PaginatedQRCodes;
}

const QRCodeIndex: React.FC<Props> = ({ qr_codes }) => {
  const [search, setSearch] = useState('');
  const [processing, setProcessing] = useState(false);
  const [selectedQRs, setSelectedQRs] = useState<number[]>([]);
  const [massDownloadOpen, setMassDownloadOpen] = useState(false);
  const [template, setTemplate] = useState('single_large');
  const [format, setFormat] = useState('pdf');
  const { toast } = useToast();

  const templates = {
    single_large: { name: '1 QR Besar (12cm)', layout: [1, 1], size: 340 },
    double: { name: '2 QR per Halaman', layout: [1, 2], size: 250 },
    four: { name: '4 QR per Halaman (2x2)', layout: [2, 2], size: 170 },
    six: { name: '6 QR per Halaman (2x3)', layout: [2, 3], size: 140 },
    nine: { name: '9 QR per Halaman (3x3)', layout: [3, 3], size: 110 },
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.get('/qr-code-index', { search }, {
      preserveState: true,
      replace: true,
    });
  };

  const handleDelete = (id: number) => {
    setProcessing(true);
    router.delete(`/qr-code/${id}`, {
      onFinish: () => setProcessing(false),
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const toggleSelectQR = (id: number) => {
    setSelectedQRs(prev =>
      prev.includes(id)
        ? prev.filter(qrId => qrId !== id)
        : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedQRs.length === qr_codes.data.length) {
      setSelectedQRs([]);
    } else {
      setSelectedQRs(qr_codes.data.map(qr => qr.id));
    }
  };

  const downloadQRCodePNG = async (qrCode: QRCodeData) => {
    try {
      const response = await fetch(qrCode.url_qr);
      if (response.ok) {
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = `qrcode-${qrCode.institusi.nama_institusi.replace(/\s+/g, '-').toLowerCase()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setTimeout(() => URL.revokeObjectURL(blobUrl), 100);

        toast({
          title: "Berhasil",
          description: "QR Code berhasil diunduh sebagai PNG",
        });
      }
    } catch (error) {
      console.error('Error downloading QR code PNG:', error);
      toast({
        title: "Gagal",
        description: "Terjadi kesalahan saat mengunduh QR Code PNG",
        variant: "destructive",
      });
    }
  };

  const downloadQRCodePDF = async (qrCode: QRCodeData) => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      doc.setFontSize(20);
      doc.setFont(undefined, 'bold');
      doc.text('QR Code Institusi', pageWidth / 2, 20, { align: 'center' });

      doc.setFontSize(12);
      doc.setFont(undefined, 'normal');
      doc.text(`Nama Institusi: ${qrCode.institusi.nama_institusi}`, 20, 40);
      doc.text(`Kategori Lomba: ${qrCode.institusi.kategori_lomba}`, 20, 50);
      doc.text(`Pendamping: ${qrCode.institusi.nama_pendamping}`, 20, 60);

      const img = new Image();
      img.onload = function() {
        const imgWidth = 100;
        const imgHeight = 100;
        const x = (pageWidth - imgWidth) / 2;
        const y = 80;

        doc.addImage(qrCode.url_qr, 'PNG', x, y, imgWidth, imgHeight);

        doc.text('Token QR:', 20, 200);
        doc.setFontSize(10);
        doc.text(qrCode.token, 20, 210, { maxWidth: pageWidth - 40 });

        doc.setFontSize(8);
        doc.text(`Dibuat pada: ${new Date().toLocaleString('id-ID')}`, 20, pageHeight - 20);

        const fileName = `qrcode-${qrCode.institusi.nama_institusi.replace(/\s+/g, '-').toLowerCase()}.pdf`;
        doc.save(fileName);

        toast({
          title: "Berhasil",
          description: "QR Code berhasil diunduh sebagai PDF",
        });
      };
      img.onerror = function() {
        toast({
          title: "Gagal",
          description: "Gagal memuat gambar QR Code untuk PDF",
          variant: "destructive",
        });
      };
      img.src = qrCode.url_qr;

    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast({
        title: "Gagal",
        description: "Terjadi kesalahan saat mengunduh QR Code PDF",
        variant: "destructive",
      });
    }
  };

  const handleMassDownload = async () => {
    if (selectedQRs.length === 0) {
      toast({
        title: "Peringatan",
        description: "Pilih minimal 1 QR Code untuk diunduh",
        variant: "destructive",
      });
      return;
    }

    setProcessing(true);

    try {
      const response = await fetch('/api/qr-code/mass-download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify({
          qr_code_ids: selectedQRs,
          template,
          format,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch QR codes');
      }

      const result = await response.json();

      if (format === 'pdf') {
        await generateMassPDF(result.data);
      } else {
        await generateMassImages(result.data);
      }

      setMassDownloadOpen(false);
      toast({
        title: "Berhasil",
        description: `${selectedQRs.length} QR Code berhasil diunduh`,
      });

    } catch (error) {
      console.error('Error mass downloading:', error);
      toast({
        title: "Gagal",
        description: "Terjadi kesalahan saat mengunduh QR Code",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const generateMassPDF = async (data: any) => {
    const doc = new jsPDF();
    const templateConfig = templates[template as keyof typeof templates];
    const [cols, rows] = templateConfig.layout;
    const qrSize = templateConfig.size;

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const spacing = 10;

    const availableWidth = pageWidth - (2 * margin);
    const availableHeight = pageHeight - (2 * margin);

    const cellWidth = availableWidth / cols;
    const cellHeight = availableHeight / rows;

    for (let i = 0; i < data.qr_codes.length; i++) {
      const qrData = data.qr_codes[i];
      const positionInPage = i % (cols * rows);

      if (i > 0 && positionInPage === 0) {
        doc.addPage();
      }

      const col = positionInPage % cols;
      const row = Math.floor(positionInPage / cols);

      const x = margin + (col * cellWidth) + (cellWidth - qrSize) / 2;
      const y = margin + (row * cellHeight) + (cellHeight - qrSize) / 2;

      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = () => {
          doc.addImage(qrData.qrImageSrc, 'PNG', x, y, qrSize, qrSize);

          doc.setFontSize(8);
          doc.setFont(undefined, 'bold');
          const textY = y + qrSize + 5;
          doc.text(qrData.institusi.nama_institusi, x + qrSize / 2, textY, {
            align: 'center',
            maxWidth: qrSize
          });

          resolve(true);
        };
        img.onerror = reject;
        img.src = qrData.qrImageSrc;
      });
    }

    doc.save(data.filename + '.pdf');
  };

  const generateMassImages = async (data: any) => {
    for (const qrData of data.qr_codes) {
      const link = document.createElement('a');
      link.href = qrData.qrImageSrc;
      link.download = `qrcode-${qrData.institusi.nama_institusi.replace(/\s+/g, '-').toLowerCase()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      await new Promise(resolve => setTimeout(resolve, 500));
    }
  };

  return (
    <AppLayout>
      <Head title="Daftar QR Code" />

      <div className="container mx-auto py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Daftar QR Code</h1>
            <p className="text-gray-600 mt-1">Kelola QR Code untuk verifikasi konsumsi institusi</p>
          </div>
          <div className="flex gap-2">
            {selectedQRs.length > 0 && (
              <Dialog open={massDownloadOpen} onOpenChange={setMassDownloadOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Grid3x3 className="h-4 w-4 mr-2" />
                    Unduh Massal ({selectedQRs.length})
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Unduh QR Code Massal</DialogTitle>
                    <DialogDescription>
                      Pilih template dan format untuk mengunduh {selectedQRs.length} QR Code
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Template Layout</label>
                      <Select value={template} onValueChange={setTemplate}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(templates).map(([key, value]) => (
                            <SelectItem key={key} value={key}>
                              {value.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Format</label>
                      <Select value={format} onValueChange={setFormat}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pdf">PDF (Satu File)</SelectItem>
                          <SelectItem value="png">PNG (Per QR Code)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-sm text-blue-800">
                        <strong>Catatan:</strong> Format PDF akan mengatur semua QR Code dalam satu file sesuai template yang dipilih.
                      </p>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setMassDownloadOpen(false)}
                      disabled={processing}
                    >
                      Batal
                    </Button>
                    <Button
                      onClick={handleMassDownload}
                      disabled={processing}
                    >
                      {processing ? 'Memproses...' : 'Unduh'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            )}
            <Button asChild>
              <Link href="/qr-code/create">
                <Plus className="h-4 w-4 mr-2" />
                Tambah QR Code
              </Link>
            </Button>
          </div>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <form onSubmit={handleSearch} className="flex gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Cari berdasarkan nama institusi atau token..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Button type="submit">
                <Search className="h-4 w-4 mr-2" />
                Cari
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <QrCode className="h-5 w-5 mr-2" />
                QR Code ({qr_codes.total})
              </div>
              {qr_codes.data.length > 0 && (
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={selectedQRs.length === qr_codes.data.length}
                    onCheckedChange={toggleSelectAll}
                  />
                  <span className="text-sm font-normal text-gray-600">
                    Pilih Semua
                  </span>
                </div>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {qr_codes.data.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <span className="sr-only">Pilih</span>
                      </TableHead>
                      <TableHead>Institusi</TableHead>
                      <TableHead>Token</TableHead>
                      <TableHead>Kategori Lomba</TableHead>
                      <TableHead>Pendamping</TableHead>
                      <TableHead>Dibuat</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {qr_codes.data.map((qrCode) => (
                      <TableRow key={qrCode.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedQRs.includes(qrCode.id)}
                            onCheckedChange={() => toggleSelectQR(qrCode.id)}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <Building2 className="h-4 w-4 mr-2 text-gray-400" />
                            <div>
                              <div className="font-medium">{qrCode.institusi.nama_institusi}</div>
                              <div className="text-sm text-gray-500">
                                {qrCode.institusi.kota}, {qrCode.institusi.provinsi}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {qrCode.token.substring(0, 12)}...
                          </code>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {qrCode.institusi.kategori_lomba}
                          </Badge>
                        </TableCell>
                        <TableCell>{qrCode.institusi.nama_pendamping}</TableCell>
                        <TableCell>
                          <div className="flex items-center text-sm text-gray-500">
                            <Calendar className="h-4 w-4 mr-1" />
                            {formatDate(qrCode.created_at)}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-1">
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/qr-code-show/${qrCode.id}`}>
                                <Eye className="h-4 w-4" />
                              </Link>
                            </Button>
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/qr-code/${qrCode.id}/edit`}>
                                <Edit className="h-4 w-4" />
                              </Link>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => downloadQRCodePNG(qrCode)}
                              title="Download PNG"
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => downloadQRCodePDF(qrCode)}
                              title="Download PDF"
                            >
                              <FileText className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Hapus QR Code</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Apakah Anda yakin ingin menghapus QR Code untuk institusi "{qrCode.institusi.nama_institusi}"?
                                    Tindakan ini tidak dapat dibatalkan.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Batal</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(qrCode.id)}
                                    disabled={processing}
                                    className="bg-red-600 hover:bg-red-700"
                                  >
                                    {processing ? 'Menghapus...' : 'Hapus'}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-12">
                <QrCode className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Belum ada QR Code</h3>
                <p className="text-gray-500 mb-4">
                  Mulai dengan membuat QR Code pertama untuk institusi Anda.
                </p>
                <Button asChild>
                  <Link href="/qr-code/create">
                    <Plus className="h-4 w-4 mr-2" />
                    Tambah QR Code
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {qr_codes.last_page > 1 && (
          <div className="flex items-center justify-between mt-6">
            <div className="text-sm text-gray-700">
              Menampilkan {((qr_codes.current_page - 1) * qr_codes.per_page) + 1} sampai{' '}
              {Math.min(qr_codes.current_page * qr_codes.per_page, qr_codes.total)} dari{' '}
              {qr_codes.total} hasil
            </div>
            <div className="flex space-x-2">
              {qr_codes.links.map((link, index) => (
                <Button
                  key={index}
                  variant={link.active ? "default" : "outline"}
                  size="sm"
                  disabled={!link.url}
                  onClick={() => link.url && router.get(link.url)}
                  dangerouslySetInnerHTML={{ __html: link.label }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default QRCodeIndex;
