import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  Save,
  Utensils,
  Coffee,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Institusi {
  id: number;
  nama_institusi: string;
  nama_pendamping: string;
}

interface CabangLomba {
  id: number;
  nama_cabang: string;
  kategori_lomba: string;
  nama_lomba: string;
  institusi: Institusi;
}

interface Konsumsi {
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
  catatan: string | null;
}

interface Props {
  cabang_lomba: CabangLomba;
  konsumsi: Konsumsi;
}

export default function EditKonsumsiCabang({ cabang_lomba, konsumsi }: Props) {
  const [processing, setProcessing] = useState(false);
  const [formData, setFormData] = useState({
    jml_makanan_pagi: konsumsi.jml_makanan_pagi,
    jml_makanan_siang: konsumsi.jml_makanan_siang,
    jml_makanan_sore: konsumsi.jml_makanan_sore,
    jml_makanan_malam: konsumsi.jml_makanan_malam,
    jml_snack_pagi: konsumsi.jml_snack_pagi,
    jml_snack_siang: konsumsi.jml_snack_siang,
    jml_snack_sore: konsumsi.jml_snack_sore,
    jml_snack_malam: konsumsi.jml_snack_malam,
    catatan: konsumsi.catatan || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (field: string, value: string) => {
    const numValue = parseInt(value) || 0;
    setFormData(prev => ({ ...prev, [field]: Math.max(0, numValue) }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    setErrors({});

    router.put(
      `/institusi/${cabang_lomba.institusi.id}/cabang-lomba/${cabang_lomba.id}/konsumsi`,
      formData,
      {
        onError: (errors) => {
          setErrors(errors);
          setProcessing(false);
        },
        onFinish: () => setProcessing(false),
      }
    );
  };

  const totalMakanan = formData.jml_makanan_pagi + formData.jml_makanan_siang +
                       formData.jml_makanan_sore + formData.jml_makanan_malam;
  const totalSnack = formData.jml_snack_pagi + formData.jml_snack_siang +
                     formData.jml_snack_sore + formData.jml_snack_malam;

  const sessions = [
    { key: 'jml_makanan_pagi', label: 'Makan Pagi', icon: Utensils, color: 'orange' },
    { key: 'jml_snack_pagi', label: 'Snack Pagi', icon: Coffee, color: 'blue' },
    { key: 'jml_makanan_siang', label: 'Makan Siang', icon: Utensils, color: 'orange' },
    { key: 'jml_snack_siang', label: 'Snack Siang', icon: Coffee, color: 'blue' },
    { key: 'jml_makanan_sore', label: 'Makan Sore', icon: Utensils, color: 'orange' },
    { key: 'jml_snack_sore', label: 'Snack Sore', icon: Coffee, color: 'blue' },
    { key: 'jml_makanan_malam', label: 'Makan Malam', icon: Utensils, color: 'orange' },
    { key: 'jml_snack_malam', label: 'Snack Malam', icon: Coffee, color: 'blue' },
  ];

  const getBreadcrumbs = () => [
    {
      title: 'Dashboard',
      href: '/',
    },
    {
      title: 'Institusi',
      href: '/institusi',
    },
    {
      title: cabang_lomba.institusi.nama_institusi,
      href: `/institusi/${cabang_lomba.institusi.id}`,
    },
    {
      title: cabang_lomba.nama_cabang,
      href: `/institusi/${cabang_lomba.institusi.id}/cabang-lomba/${cabang_lomba.id}`,
    },
    {
      title: 'Edit Konsumsi',
      href: `/institusi/${cabang_lomba.institusi.id}/cabang-lomba/${cabang_lomba.id}/konsumsi/edit`,
    },
  ];

  return (
    <AppLayout breadcrumbs={getBreadcrumbs()}>
      <Head title={`Edit Konsumsi - ${cabang_lomba.nama_cabang}`} />

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" asChild>
              <Link href={`/institusi/${cabang_lomba.institusi.id}/cabang-lomba/${cabang_lomba.id}`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Kembali
              </Link>
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Edit Konsumsi
              </h1>
              <p className="text-gray-600">{cabang_lomba.nama_cabang}</p>
            </div>
          </div>
        </div>

        {/* Workflow Guide */}
        <Alert className="bg-blue-50 border-blue-200">
          <AlertCircle className="h-4 w-4 text-blue-600" />
          <AlertDescription>
            <div className="flex items-center justify-between">
              <div>
                <strong className="text-blue-900">Info Penting:</strong>
                <span className="text-blue-700 ml-2">
                  Jumlah konsumsi yang diatur di sini akan menjadi acuan verifikasi QR Code. Sesi dengan jumlah 0 tidak akan ditampilkan.
                </span>
              </div>
            </div>
          </AlertDescription>
        </Alert>

        {/* Informasi Cabang */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Informasi Cabang Lomba
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Institusi</label>
                <p className="text-lg font-semibold">{cabang_lomba.institusi.nama_institusi}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Nama Cabang</label>
                <p className="text-lg font-semibold">{cabang_lomba.nama_cabang}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Kategori</label>
                <p className="text-lg font-semibold">{cabang_lomba.kategori_lomba}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Nama Lomba</label>
                <p className="text-lg font-semibold">{cabang_lomba.nama_lomba}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Form Edit */}
        <form onSubmit={handleSubmit}>
          {/* Jumlah Konsumsi per Sesi */}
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
                  const value = formData[session.key as keyof typeof formData] as number;

                  return (
                    <div
                      key={session.key}
                      className={`p-4 border rounded-lg ${
                        value > 0
                          ? session.color === 'orange'
                            ? 'bg-orange-50 border-orange-200'
                            : 'bg-blue-50 border-blue-200'
                          : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <IconComponent className={`h-5 w-5 ${
                            value > 0 ? 'text-gray-700' : 'text-gray-400'
                          }`} />
                          <span className="font-medium text-gray-900">{session.label}</span>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor={session.key} className="text-sm font-medium">
                          Jumlah Porsi
                        </Label>
                        <Input
                          id={session.key}
                          type="number"
                          min="0"
                          value={value}
                          onChange={(e) => handleChange(session.key, e.target.value)}
                          className={`mt-1 ${errors[session.key] ? 'border-red-500' : ''}`}
                        />
                        {errors[session.key] && (
                          <p className="text-sm text-red-600 mt-1">{errors[session.key]}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Summary */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="text-2xl font-bold text-orange-600">{totalMakanan}</div>
                  <div className="text-sm text-orange-600">Total Makanan</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-2xl font-bold text-blue-600">{totalSnack}</div>
                  <div className="text-sm text-blue-600">Total Snack</div>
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
                value={formData.catatan}
                onChange={(e) => setFormData(prev => ({ ...prev, catatan: e.target.value }))}
                placeholder="Tambahkan catatan jika diperlukan..."
                rows={3}
              />
            </CardContent>
          </Card>

          {/* Tombol Aksi */}
          <div className="flex justify-between">
            <Button variant="outline" type="button" asChild>
              <Link href={`/institusi/${cabang_lomba.institusi.id}/cabang-lomba/${cabang_lomba.id}`}>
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
}
