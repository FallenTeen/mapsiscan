import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { PageProps } from '@/types';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Save, ArrowLeft, Calendar, Users, AlertCircle, Copy } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { type BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { index as konsumsiIndex } from '@/routes/konsumsi-harian';
import { Badge } from '@/components/ui/badge';

interface Institusi {
  id: number;
  nama_institusi: string;
  nama_pendamping: string;
  kategori_lomba: string;
}

interface CabangLomba {
  id: number;
  nama_cabang: string;
  institusi: Institusi;
  tanggal_mulai: string;
  tanggal_selesai: string;
}

interface DayItem {
  id: string;
  date: string;
  hari_ke: number;
  jml_makanan_pagi: number;
  jml_makanan_siang: number;
  jml_makanan_sore: number;
  jml_makanan_malam: number;
  jml_snack_pagi: number;
  jml_snack_siang: number;
  jml_snack_sore: number;
  jml_snack_malam: number;
}

interface Props extends PageProps {
  cabang_lomba: CabangLomba[];
}

const KonsumsiHarianCreateMultiple: React.FC<Props> = ({ cabang_lomba }) => {
  const cabangLomba = cabang_lomba;
  const [processing, setProcessing] = useState(false);
  const [selectedCabang, setSelectedCabang] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [days, setDays] = useState<DayItem[]>([]);
  const [copyMode, setCopyMode] = useState<boolean>(false);
  const [copyData, setCopyData] = useState<Partial<DayItem> | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});


useEffect(() => {
  if (startDate && endDate && selectedCabang) {
    const cabang = cabangLomba.find(c => c.id === parseInt(selectedCabang));
    if (!cabang) return;

    const start = new Date(startDate);
    const end = new Date(endDate);
    const newDays: DayItem[] = [];

    const currentDate = new Date(start);

    while (currentDate <= end) {
      const dateStr = currentDate.toISOString().split('T')[0];

      const hariKe = getHariKe(dateStr);
      const cabangStart = new Date(cabang.tanggal_mulai);
      const cabangEnd = new Date(cabang.tanggal_selesai);

      if (currentDate >= cabangStart && currentDate <= cabangEnd) {
        newDays.push({
          id: `${dateStr}-${Math.random().toString(36).substr(2, 9)}`,
          date: dateStr,
          hari_ke: hariKe ?? 0,
          jml_makanan_pagi: copyData?.jml_makanan_pagi ?? 0,
          jml_makanan_siang: copyData?.jml_makanan_siang ?? 0,
          jml_makanan_sore: copyData?.jml_makanan_sore ?? 0,
          jml_makanan_malam: copyData?.jml_makanan_malam ?? 0,
          jml_snack_pagi: copyData?.jml_snack_pagi ?? 0,
          jml_snack_siang: copyData?.jml_snack_siang ?? 0,
          jml_snack_sore: copyData?.jml_snack_sore ?? 0,
          jml_snack_malam: copyData?.jml_snack_malam ?? 0,
        });
      }

      currentDate.setDate(currentDate.getDate() + 1);
    }

    setDays(newDays);
  }
}, [startDate, endDate, selectedCabang, copyData, cabangLomba]);

  const handleCabangChange = (value: string) => {
    setSelectedCabang(value);
    const cabang = cabangLomba.find(c => c.id === parseInt(value));
    if (cabang) {
      setStartDate(cabang.tanggal_mulai);
      setEndDate(cabang.tanggal_selesai);
    }
  };

  const handleDayChange = (id: string, field: keyof DayItem, value: number | string) => {
    setDays(prev => prev.map(day =>
      day.id === id ? { ...day, [field]: value } : day
    ));
  };

  const handleCopyDay = (day: DayItem) => {
    setCopyData({
      jml_makanan_pagi: day.jml_makanan_pagi,
      jml_makanan_siang: day.jml_makanan_siang,
      jml_makanan_sore: day.jml_makanan_sore,
      jml_makanan_malam: day.jml_makanan_malam,
      jml_snack_pagi: day.jml_snack_pagi,
      jml_snack_siang: day.jml_snack_siang,
      jml_snack_sore: day.jml_snack_sore,
      jml_snack_malam: day.jml_snack_malam,
    });
    setCopyMode(true);
  };

  const applyCopyToAll = () => {
    if (!copyData) return;

    setDays(prev => prev.map(day => ({
      ...day,
      jml_makanan_pagi: copyData.jml_makanan_pagi ?? 0,
      jml_makanan_siang: copyData.jml_makanan_siang ?? 0,
      jml_makanan_sore: copyData.jml_makanan_sore ?? 0,
      jml_makanan_malam: copyData.jml_makanan_malam ?? 0,
      jml_snack_pagi: copyData.jml_snack_pagi ?? 0,
      jml_snack_siang: copyData.jml_snack_siang ?? 0,
      jml_snack_sore: copyData.jml_snack_sore ?? 0,
      jml_snack_malam: copyData.jml_snack_malam ?? 0,
    })));

    setCopyMode(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (days.length === 0) {
      setErrors({ general: 'Tidak ada hari yang akan dibuat' });
      return;
    }

    setProcessing(true);
    setErrors({});

    const payload = {
      cabang_lomba_id: selectedCabang,
      start_date: startDate,
      end_date: endDate,
      days: days.map(day => ({
        date: day.date,
        hari_ke: day.hari_ke,
        jml_makanan_pagi: day.jml_makanan_pagi,
        jml_makanan_siang: day.jml_makanan_siang,
        jml_makanan_sore: day.jml_makanan_sore,
        jml_makanan_malam: day.jml_makanan_malam,
        jml_snack_pagi: day.jml_snack_pagi,
        jml_snack_siang: day.jml_snack_siang,
        jml_snack_sore: day.jml_snack_sore,
        jml_snack_malam: day.jml_snack_malam,
      }))
    };

    router.post('/konsumsi-harian/store-multiple', payload, {
      onError: (errors) => {
        setErrors(errors);
        setProcessing(false);
      },
      onFinish: () => {
        setProcessing(false);
      },
    });
  };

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

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getTotalMakanan = (day: DayItem) => {
    return day.jml_makanan_pagi + day.jml_makanan_siang + day.jml_makanan_sore + day.jml_makanan_malam;
  };

  const getTotalSnack = (day: DayItem) => {
    return day.jml_snack_pagi + day.jml_snack_siang + day.jml_snack_sore + day.jml_snack_malam;
  };

  const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard().url },
    { title: 'Konsumsi', href: konsumsiIndex().url },
    { title: 'Tambah Konsumsi Multiple', href: '#' },
  ];

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Tambah Konsumsi Harian Multiple" />

      <div className="container mx-auto py-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-6">
            <Link href="/konsumsi-harian">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Kembali
              </Button>
            </Link>
          </div>

          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-100 rounded-full">
              <Plus className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Tambah Konsumsi Harian Multiple</h1>
              <p className="text-gray-600">Buat data konsumsi untuk beberapa hari sekaligus</p>
            </div>
          </div>
        </div>

        {/* Alert Info */}
        <Alert className="mb-6 bg-blue-50 border-blue-200">
          <AlertCircle className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            Pilih cabang lomba dan rentang tanggal untuk membuat konsumsi harian secara otomatis.
            Anda dapat mengedit jumlah konsumsi untuk setiap hari.
          </AlertDescription>
        </Alert>

        {copyMode && (
          <Alert className="mb-6 bg-green-50 border-green-200">
            <AlertCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Mode salin aktif. Klik "Terapkan ke Semua" untuk menyalin nilai ke semua hari.
              <Button
                size="sm"
                variant="outline"
                className="ml-4"
                onClick={applyCopyToAll}
              >
                <Copy className="h-4 w-4 mr-2" />
                Terapkan ke Semua
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {errors.general && (
          <Alert className="mb-6 bg-red-50 border-red-200">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">{errors.general}</AlertDescription>
          </Alert>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            {/* Informasi Dasar */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  Informasi Dasar
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="cabang_lomba_id">Cabang Lomba</Label>
                    <Select
                      value={selectedCabang}
                      onValueChange={handleCabangChange}
                    >
                      <SelectTrigger className={errors.cabang_lomba_id ? 'border-red-500' : ''}>
                        <SelectValue placeholder="Pilih cabang lomba" />
                      </SelectTrigger>
                      <SelectContent>
                        {cabangLomba.map((cabang) => (
                          <SelectItem key={cabang.id} value={cabang.id.toString()}>
                            {cabang.nama_cabang} - {cabang.institusi.nama_institusi}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.cabang_lomba_id && (
                      <p className="text-sm text-red-600 mt-1">{errors.cabang_lomba_id}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="start_date">Tanggal Mulai</Label>
                    <Input
                      id="start_date"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className={errors.start_date ? 'border-red-500' : ''}
                    />
                    {errors.start_date && (
                      <p className="text-sm text-red-600 mt-1">{errors.start_date}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="end_date">Tanggal Selesai</Label>
                    <Input
                      id="end_date"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      min={startDate}
                      className={errors.end_date ? 'border-red-500' : ''}
                    />
                    {errors.end_date && (
                      <p className="text-sm text-red-600 mt-1">{errors.end_date}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Daftar Hari */}
            {days.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>
                      <Calendar className="h-5 w-5 mr-2 inline" />
                      Daftar Hari ({days.length} hari)
                    </span>
                    {copyMode && (
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        Mode Salin Aktif
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {days.map((day) => (
                      <div key={day.id} className="border rounded-lg p-4 bg-gray-50">

                        <div className="flex items-center justify-between mb-3">
                        <div>
                            <h4 className="font-semibold text-gray-900">{formatDate(day.date)}</h4>
                            {day.hari_ke > 0 ? (
                            <p className="text-sm text-gray-600">Hari ke-{day.hari_ke}</p>
                            ) : (
                            <p className="text-sm text-amber-600">Tidak ada nomor hari</p>
                            )}
                        </div>
                        <div className="flex items-center space-x-2">
                            <Badge variant="outline">
                            Makanan: {getTotalMakanan(day)}
                            </Badge>
                            <Badge variant="outline">
                            Snack: {getTotalSnack(day)}
                            </Badge>
                            <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => handleCopyDay(day)}
                            title="Salin nilai ke mode salin"
                            >
                            <Copy className="h-4 w-4" />
                            </Button>
                        </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          <div>
                            <Label className="text-xs">Makan Pagi</Label>
                            <Input
                              type="number"
                              min="0"
                              value={day.jml_makanan_pagi}
                              onChange={(e) => handleDayChange(day.id, 'jml_makanan_pagi', parseInt(e.target.value) || 0)}
                              className="h-8 text-sm"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Makan Siang</Label>
                            <Input
                              type="number"
                              min="0"
                              value={day.jml_makanan_siang}
                              onChange={(e) => handleDayChange(day.id, 'jml_makanan_siang', parseInt(e.target.value) || 0)}
                              className="h-8 text-sm"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Makan Sore</Label>
                            <Input
                              type="number"
                              min="0"
                              value={day.jml_makanan_sore}
                              onChange={(e) => handleDayChange(day.id, 'jml_makanan_sore', parseInt(e.target.value) || 0)}
                              className="h-8 text-sm"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Makan Malam</Label>
                            <Input
                              type="number"
                              min="0"
                              value={day.jml_makanan_malam}
                              onChange={(e) => handleDayChange(day.id, 'jml_makanan_malam', parseInt(e.target.value) || 0)}
                              className="h-8 text-sm"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                          <div>
                            <Label className="text-xs">Snack Pagi</Label>
                            <Input
                              type="number"
                              min="0"
                              value={day.jml_snack_pagi}
                              onChange={(e) => handleDayChange(day.id, 'jml_snack_pagi', parseInt(e.target.value) || 0)}
                              className="h-8 text-sm"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Snack Siang</Label>
                            <Input
                              type="number"
                              min="0"
                              value={day.jml_snack_siang}
                              onChange={(e) => handleDayChange(day.id, 'jml_snack_siang', parseInt(e.target.value) || 0)}
                              className="h-8 text-sm"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Snack Sore</Label>
                            <Input
                              type="number"
                              min="0"
                              value={day.jml_snack_sore}
                              onChange={(e) => handleDayChange(day.id, 'jml_snack_sore', parseInt(e.target.value) || 0)}
                              className="h-8 text-sm"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Snack Malam</Label>
                            <Input
                              type="number"
                              min="0"
                              value={day.jml_snack_malam}
                              onChange={(e) => handleDayChange(day.id, 'jml_snack_malam', parseInt(e.target.value) || 0)}
                              className="h-8 text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4">
              <Link href="/konsumsi-harian">
                <Button variant="outline" type="button">
                  Batal
                </Button>
              </Link>
              <Button
                type="submit"
                disabled={processing || days.length === 0}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Save className="h-4 w-4 mr-2" />
                {processing ? 'Menyimpan...' : `Simpan ${days.length} Hari`}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </AppLayout>
  );
};

export default KonsumsiHarianCreateMultiple;
