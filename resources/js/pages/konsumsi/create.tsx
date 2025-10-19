import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { PageProps, BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { index as konsumsiIndexRoute } from '@/routes/konsumsi-harian';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Save,
  ArrowLeft,
  Calendar,
  Users,
  Utensils,
  Coffee,
  AlertCircle
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';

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
}

interface Props extends PageProps {
  cabang_lomba: CabangLomba[];
  institusi_all?: Institusi[];
}

/**
 * Fungsi untuk menghitung hari_ke berdasarkan tanggal
 * 21 Oktober 2025 = Hari 1
 * 22 Oktober 2025 = Hari 2
 * 23 Oktober 2025 = Hari 3
 * Tanggal lain = null
 */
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

const KonsumsiHarianCreate: React.FC<Props> = ({ cabang_lomba, institusi_all }) => {
  const [processing, setProcessing] = useState(false);
  const [formData, setFormData] = useState({
    cabang_lomba_id: '',
    tanggal: '',
    hari_ke: null as number | null,
    jml_makanan_pagi: '0',
    jml_makanan_siang: '0',
    jml_makanan_sore: '0',
    jml_makanan_malam: '0',
    jml_snack_pagi: '0',
    jml_snack_siang: '0',
    jml_snack_sore: '0',
    jml_snack_malam: '0',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedInstitusiId, setSelectedInstitusiId] = useState<string>('');

  const institusiList: Institusi[] = (Array.isArray(cabang_lomba) && cabang_lomba.length > 0)
    ? Array.from(
        new Map(
          cabang_lomba
            .filter((c) => c.institusi && typeof c.institusi.id !== 'undefined')
            .map((c) => [c.institusi.id, c.institusi])
        ).values()
      )
    : (institusi_all ?? []);

  const filteredCabangLomba = selectedInstitusiId && selectedInstitusiId !== "all"
    ? cabang_lomba.filter((c) => c.institusi && c.institusi.id.toString() === selectedInstitusiId)
    : cabang_lomba;

  const handleChange = (field: string, value: string) => {
    let newValue = value;

    if (field === 'tanggal') {
      const hariKe = getHariKe(value);
      setFormData(prev => ({
        ...prev,
        tanggal: value,
        hari_ke: hariKe,
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: newValue
      }));
    }

    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    setErrors({});

    router.post('/konsumsi-harian', formData, {
      onError: (errors) => {
        setErrors(errors);
        setProcessing(false);
      },
      onSuccess: () => {
        setProcessing(false);
      },
    });
  };

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const totalMakanan = [
    formData.jml_makanan_pagi,
    formData.jml_makanan_siang,
    formData.jml_makanan_sore,
    formData.jml_makanan_malam
  ].reduce((sum, val) => sum + (Number.isNaN(parseInt(val)) ? 0 : parseInt(val)), 0);

  const totalSnack = [
    formData.jml_snack_pagi,
    formData.jml_snack_siang,
    formData.jml_snack_sore,
    formData.jml_snack_malam
  ].reduce((sum, val) => sum + (Number.isNaN(parseInt(val)) ? 0 : parseInt(val)), 0);

  const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: dashboard().url },
    { title: 'Konsumsi', href: konsumsiIndexRoute().url },
    { title: 'Tambah Konsumsi', href: '/konsumsi-harian/create' },
  ];

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Tambah Konsumsi Harian" />

      <div className="container mx-auto py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tambah Konsumsi Harian</h1>
            <p className="text-gray-600 mt-1">Tambahkan data konsumsi harian untuk cabang lomba</p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" asChild>
              <Link href="/konsumsi-harian">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Kembali
              </Link>
            </Button>
          </div>
        </div>

        <Alert className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Informasi:</strong> Hari ke akan dihitung otomatis.
            21 Oktober 2025 = Hari 1, 22 Oktober = Hari 2, 23 Oktober = Hari 3.
            Tanggal lain tidak akan memiliki nomor hari.
          </AlertDescription>
        </Alert>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Data Dasar Konsumsi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {institusiList.length > 0 && (
                  <div>
                    <Label htmlFor="institusi_filter">Filter Institusi (Opsional)</Label>
                    <Select
                      value={selectedInstitusiId}
                      onValueChange={(value) => {
                        setSelectedInstitusiId(value);
                        setFormData(prev => ({ ...prev, cabang_lomba_id: '' }));
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Semua institusi" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua institusi</SelectItem>
                        {institusiList.map((institusi) => (
                          <SelectItem key={institusi.id} value={institusi.id.toString()}>
                            {institusi.nama_institusi}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div>
                  <Label htmlFor="cabang_lomba_id">Cabang Lomba</Label>
                  <Select
                    value={formData.cabang_lomba_id}
                    onValueChange={(value) => handleChange('cabang_lomba_id', value)}
                  >
                    <SelectTrigger className={errors.cabang_lomba_id ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Pilih cabang lomba" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredCabangLomba.map((cabang) => (
                        <SelectItem key={cabang.id} value={cabang.id.toString()}>
                          {cabang.nama_cabang} - {cabang.institusi?.nama_institusi ?? '-'}
                        </SelectItem>
                      ))}
                      {filteredCabangLomba.length === 0 && (
                        <div className="px-2 py-1 text-sm text-gray-500">
                          Tidak ada cabang untuk institusi terpilih.
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                  {errors.cabang_lomba_id && (
                    <p className="text-sm text-red-600 mt-1">{errors.cabang_lomba_id}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="tanggal">Tanggal</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="tanggal"
                      type="date"
                      value={formData.tanggal}
                      onChange={(e) => handleChange('tanggal', e.target.value)}
                      className={`pl-10 ${errors.tanggal ? 'border-red-500' : ''}`}
                    />
                  </div>
                  {errors.tanggal && (
                    <p className="text-sm text-red-600 mt-1">{errors.tanggal}</p>
                  )}
                  {formData.tanggal && formData.hari_ke !== null && (
                    <p className="text-sm text-green-600 mt-1">
                      ✓ Hari ke-{formData.hari_ke}
                    </p>
                  )}
                  {formData.tanggal && formData.hari_ke === null && (
                    <p className="text-sm text-amber-600 mt-1">
                      ⚠ Tanggal ini tidak memiliki nomor hari (hanya 21-23 Okt 2025 yang valid)
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Jumlah Makanan */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Utensils className="h-5 w-5 mr-2" />
                Jumlah Makanan Utama
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="jml_makanan_pagi">Makan Pagi</Label>
                  <Input
                    id="jml_makanan_pagi"
                    type="number"
                    min="0"
                    value={formData.jml_makanan_pagi}
                    onChange={(e) => handleChange('jml_makanan_pagi', e.target.value)}
                    placeholder="0"
                    className={errors.jml_makanan_pagi ? 'border-red-500' : ''}
                  />
                  {errors.jml_makanan_pagi && (
                    <p className="text-sm text-red-600 mt-1">{errors.jml_makanan_pagi}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="jml_makanan_siang">Makan Siang</Label>
                  <Input
                    id="jml_makanan_siang"
                    type="number"
                    min="0"
                    value={formData.jml_makanan_siang}
                    onChange={(e) => handleChange('jml_makanan_siang', e.target.value)}
                    placeholder="0"
                    className={errors.jml_makanan_siang ? 'border-red-500' : ''}
                  />
                  {errors.jml_makanan_siang && (
                    <p className="text-sm text-red-600 mt-1">{errors.jml_makanan_siang}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="jml_makanan_sore">Makan Sore</Label>
                  <Input
                    id="jml_makanan_sore"
                    type="number"
                    min="0"
                    value={formData.jml_makanan_sore}
                    onChange={(e) => handleChange('jml_makanan_sore', e.target.value)}
                    placeholder="0"
                    className={errors.jml_makanan_sore ? 'border-red-500' : ''}
                  />
                  {errors.jml_makanan_sore && (
                    <p className="text-sm text-red-600 mt-1">{errors.jml_makanan_sore}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="jml_makanan_malam">Makan Malam</Label>
                  <Input
                    id="jml_makanan_malam"
                    type="number"
                    min="0"
                    value={formData.jml_makanan_malam}
                    onChange={(e) => handleChange('jml_makanan_malam', e.target.value)}
                    placeholder="0"
                    className={errors.jml_makanan_malam ? 'border-red-500' : ''}
                  />
                  {errors.jml_makanan_malam && (
                    <p className="text-sm text-red-600 mt-1">{errors.jml_makanan_malam}</p>
                  )}
                </div>
              </div>

              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-blue-800">Total Makanan Utama:</span>
                  <span className="text-lg font-bold text-blue-800">{totalMakanan}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Jumlah Snack */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Coffee className="h-5 w-5 mr-2" />
                Jumlah Snack
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="jml_snack_pagi">Snack Pagi</Label>
                  <Input
                    id="jml_snack_pagi"
                    type="number"
                    min="0"
                    value={formData.jml_snack_pagi}
                    onChange={(e) => handleChange('jml_snack_pagi', e.target.value)}
                    placeholder="0"
                    className={errors.jml_snack_pagi ? 'border-red-500' : ''}
                  />
                  {errors.jml_snack_pagi && (
                    <p className="text-sm text-red-600 mt-1">{errors.jml_snack_pagi}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="jml_snack_siang">Snack Siang</Label>
                  <Input
                    id="jml_snack_siang"
                    type="number"
                    min="0"
                    value={formData.jml_snack_siang}
                    onChange={(e) => handleChange('jml_snack_siang', e.target.value)}
                    placeholder="0"
                    className={errors.jml_snack_siang ? 'border-red-500' : ''}
                  />
                  {errors.jml_snack_siang && (
                    <p className="text-sm text-red-600 mt-1">{errors.jml_snack_siang}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="jml_snack_sore">Snack Sore</Label>
                  <Input
                    id="jml_snack_sore"
                    type="number"
                    min="0"
                    value={formData.jml_snack_sore}
                    onChange={(e) => handleChange('jml_snack_sore', e.target.value)}
                    placeholder="0"
                    className={errors.jml_snack_sore ? 'border-red-500' : ''}
                  />
                  {errors.jml_snack_sore && (
                    <p className="text-sm text-red-600 mt-1">{errors.jml_snack_sore}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="jml_snack_malam">Snack Malam</Label>
                  <Input
                    id="jml_snack_malam"
                    type="number"
                    min="0"
                    value={formData.jml_snack_malam}
                    onChange={(e) => handleChange('jml_snack_malam', e.target.value)}
                    placeholder="0"
                    className={errors.jml_snack_malam ? 'border-red-500' : ''}
                  />
                  {errors.jml_snack_malam && (
                    <p className="text-sm text-red-600 mt-1">{errors.jml_snack_malam}</p>
                  )}
                </div>
              </div>

              <div className="mt-4 p-4 bg-green-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-green-800">Total Snack:</span>
                  <span className="text-lg font-bold text-green-800">{totalSnack}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Ringkasan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{totalMakanan}</div>
                  <div className="text-sm text-blue-600">Total Makanan</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{totalSnack}</div>
                  <div className="text-sm text-green-600">Total Snack</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{totalMakanan + totalSnack}</div>
                  <div className="text-sm text-purple-600">Total Keseluruhan</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <Button type="button" variant="outline" asChild>
              <Link href="/konsumsi-harian">Batal</Link>
            </Button>
            <Button type="submit" disabled={processing}>
              {processing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Simpan
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
};

export default KonsumsiHarianCreate;
