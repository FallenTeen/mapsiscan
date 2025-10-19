import React, { useState, useRef, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  ArrowLeft,
  Save,
  Trophy,
  Calendar,
  MapPin,
  Users,
  AlertCircle,
  Target,
  Workflow
} from 'lucide-react';
import { type BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { index as institusiIndex } from '@/routes/institusi';

// Helper: Jenis Lomba dan Lokasi Lomba
export const JENIS_LOMBA = [
  'Pembukaan & Penutupan',
  'Rebana',
  'Kaligrafi',
  'Pidato Putra',
  'Pidato Putri',
  'Tilawah Putra',
  'Tilawah Putri',
  'Tartil Putra',
  'Tartil Putri',
  'Tahfidz Putra',
  'Tahfidz Putri',
  'LCCI',
];

export const LOKASI_LOMBA = [
  'GOR Satria',
  'GSM',
  'Gedung Ing Ngarso Sung Tulodho',
  'Gedung Tut Wuri Handayani',
  'SMP 8 Purwokerto',
  'Al Irsyad',
];

interface AutoCompleteInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  suggestions: string[];
  placeholder?: string;
  error?: string;
  icon?: React.ReactNode;
  required?: boolean;
  helpText?: string;
}

function AutoCompleteInput({
  id,
  label,
  value,
  onChange,
  suggestions,
  placeholder,
  error,
  icon,
  required,
  helpText
}: AutoCompleteInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    onChange(inputValue);

    if (inputValue.length > 0) {
      const filtered = suggestions.filter(suggestion =>
        suggestion.toLowerCase().includes(inputValue.toLowerCase())
      );
      setFilteredSuggestions(filtered);
      setIsOpen(filtered.length > 0);
      setHighlightedIndex(-1);
    } else {
      setFilteredSuggestions(suggestions);
      setIsOpen(true);
      setHighlightedIndex(-1);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    onChange(suggestion);
    setIsOpen(false);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown') {
        setFilteredSuggestions(suggestions);
        setIsOpen(true);
        setHighlightedIndex(0);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev =>
          prev < filteredSuggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < filteredSuggestions.length) {
          handleSuggestionClick(filteredSuggestions[highlightedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setHighlightedIndex(-1);
        break;
    }
  };

  const handleFocus = () => {
    if (value.length === 0) {
      setFilteredSuggestions(suggestions);
      setIsOpen(true);
    }
  };

  return (
    <div className="space-y-2" ref={wrapperRef}>
      <Label htmlFor={id}>
        {label} {required && <span className="text-red-500">*</span>}
      </Label>
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            {icon}
          </div>
        )}
        <Input
          ref={inputRef}
          id={id}
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          placeholder={placeholder}
          className={`${icon ? 'pl-10' : ''} ${error ? 'border-red-500' : ''}`}
          autoComplete="off"
        />
        {isOpen && filteredSuggestions.length > 0 && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
            {filteredSuggestions.map((suggestion, index) => (
              <div
                key={index}
                onClick={() => handleSuggestionClick(suggestion)}
                className={`px-4 py-2 cursor-pointer transition-colors ${
                  index === highlightedIndex
                    ? 'bg-blue-100 text-blue-900'
                    : 'hover:bg-gray-100'
                }`}
              >
                {suggestion}
              </div>
            ))}
          </div>
        )}
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
      {helpText && <p className="text-xs text-gray-500">{helpText}</p>}
    </div>
  );
}

interface Institusi {
  id: number;
  nama_institusi: string;
  kota: string;
  provinsi: string;
}

interface ExistingLomba {
  nama_lomba: string;
  kategori_lomba: string;
  lokasi_lomba: string;
}

interface Props {
  institusi: Institusi;
  existing_lomba?: Record<string, ExistingLomba[]>;
}

export default function CreateCabangLomba({ institusi, existing_lomba = {} }: Props) {
  const { data, setData, post, processing, errors } = useForm({
    nama_cabang: '',
    kategori_lomba: '',
    nama_lomba: '',
    lokasi_lomba: '',
    tanggal_pelaksanaan: '',
    jumlah_peserta: '',
    detail_peserta: '',
    keterangan: '',
  });

  const [suggestions, setSuggestions] = useState<{
    lomba: string[];
    lokasi: string[];
  }>({
    lomba: [],
    lokasi: []
  });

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
      title: 'Tambah Cabang',
      href: '#',
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(`/institusi/${institusi.id}/cabang-lomba`);
  };

  const handleKategoriChange = (value: string) => {
    setData('kategori_lomba', value);

    if (existing_lomba[value]) {
      const lombaSuggestions = existing_lomba[value].map(l => l.nama_lomba);
      const lokasiSuggestions = existing_lomba[value].map(l => l.lokasi_lomba);
      setSuggestions({
        lomba: [...new Set(lombaSuggestions)],
        lokasi: [...new Set(lokasiSuggestions)]
      });
    } else {
      setSuggestions({ lomba: [], lokasi: [] });
    }
  };

  const kategoriOptions = [
    'Pramuka Penggalang',
    'Pramuka Penegak',
    'Pramuka Pandega',
    'Umum',
    'Lainnya'
  ];

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const allLombaSuggestions = [...new Set([...JENIS_LOMBA, ...suggestions.lomba])];
  const allLokasiSuggestions = [...new Set([...LOKASI_LOMBA, ...suggestions.lokasi])];

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Tambah Cabang Lomba - ${institusi.nama_institusi}`} />

      <div className="container mx-auto py-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tambah Cabang Lomba</h1>
            <p className="text-gray-600 mt-1">
              <strong>{institusi.nama_institusi}</strong> ({institusi.kota}, {institusi.provinsi})
            </p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" asChild>
              <Link href={`/institusi/${institusi.id}/cabang-lomba`}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Kembali
              </Link>
            </Button>
          </div>
        </div>

        <Alert className="mb-6 bg-blue-50 border-blue-200">
          <Workflow className="h-4 w-4 text-blue-600" />
          <AlertDescription>
            <div className="space-y-2">
              <div className="flex items-center">
                <strong className="text-blue-900">Langkah Workflow:</strong>
                <span className="text-blue-700 ml-2">
                  1. Tambah Cabang Lomba → 2. Atur Konsumsi Harian → 3. Generate QR Code
                </span>
              </div>
              <p className="text-sm text-blue-700">
                Setelah menyimpan cabang lomba, Anda akan dapat mengatur jumlah konsumsi per hari untuk cabang ini.
              </p>
            </div>
          </AlertDescription>
        </Alert>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Trophy className="h-5 w-5 mr-2" />
                Informasi Cabang Lomba
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nama_cabang">
                    Nama Cabang <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="nama_cabang"
                    value={data.nama_cabang}
                    onChange={(e) => setData('nama_cabang', e.target.value)}
                    placeholder="Contoh: Cabang Putra, Cabang Putri, Regu A"
                    className={errors.nama_cabang ? 'border-red-500' : ''}
                  />
                  {errors.nama_cabang && (
                    <p className="text-sm text-red-500">{errors.nama_cabang}</p>
                  )}
                  <p className="text-xs text-gray-500">
                    Nama identifikasi cabang/regu dalam institusi ini
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="kategori_lomba">
                    Kategori Lomba <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="kategori_lomba"
                    value={data.kategori_lomba}
                    onChange={(e) => handleKategoriChange(e.target.value)}
                    placeholder="Contoh: Pramuka Penggalang, Pramuka Penegak, Umum"
                    className={errors.kategori_lomba ? 'border-red-500' : ''}
                  />
                  {errors.kategori_lomba && (
                    <p className="text-sm text-red-500">{errors.kategori_lomba}</p>
                  )}
                </div>
              </div>

              <AutoCompleteInput
                id="nama_lomba"
                label="Nama Lomba"
                value={data.nama_lomba}
                onChange={(value) => setData('nama_lomba', value)}
                suggestions={allLombaSuggestions}
                placeholder="Contoh: Kaligrafi, Pidato Putra, atau ketik lomba lainnya..."
                error={errors.nama_lomba}
                required
                helpText="Pilih dari daftar atau ketik nama lomba yang lain"
              />

              <AutoCompleteInput
                id="lokasi_lomba"
                label="Lokasi Lomba"
                value={data.lokasi_lomba}
                onChange={(value) => setData('lokasi_lomba', value)}
                suggestions={allLokasiSuggestions}
                placeholder="Contoh: GOR Satria, GSM, atau ketik lokasi lainnya..."
                error={errors.lokasi_lomba}
                icon={<MapPin className="h-4 w-4" />}
                required
                helpText="Pilih dari daftar atau ketik lokasi yang lain"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                Jadwal dan Peserta
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="tanggal_pelaksanaan">
                  Tanggal Pelaksanaan <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="tanggal_pelaksanaan"
                  type="date"
                  value={data.tanggal_pelaksanaan}
                  onChange={(e) => setData('tanggal_pelaksanaan', e.target.value)}
                  min={getTodayDate()}
                  className={errors.tanggal_pelaksanaan ? 'border-red-500' : ''}
                />
                {errors.tanggal_pelaksanaan && (
                  <p className="text-sm text-red-500">{errors.tanggal_pelaksanaan}</p>
                )}
                <p className="text-xs text-gray-500">
                  Tanggal pelaksanaan lomba (sistem akan membuat 1 hari konsumsi)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="jumlah_peserta">Jumlah Peserta</Label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="jumlah_peserta"
                    type="number"
                    min="0"
                    value={data.jumlah_peserta}
                    onChange={(e) => setData('jumlah_peserta', e.target.value)}
                    placeholder="Contoh: 25"
                    className={`pl-10 ${errors.jumlah_peserta ? 'border-red-500' : ''}`}
                  />
                </div>
                {errors.jumlah_peserta && (
                  <p className="text-sm text-red-500">{errors.jumlah_peserta}</p>
                )}
                <p className="text-xs text-gray-500">
                  Total anggota yang mengikuti cabang lomba ini
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="detail_peserta">Detail Peserta</Label>
                <Textarea
                  id="detail_peserta"
                  value={data.detail_peserta}
                  onChange={(e) => setData('detail_peserta', e.target.value)}
                  placeholder="Contoh: 15 Penggalang Putra, 10 Penggalang Putri"
                  rows={3}
                  className={errors.detail_peserta ? 'border-red-500' : ''}
                />
                {errors.detail_peserta && (
                  <p className="text-sm text-red-500">{errors.detail_peserta}</p>
                )}
                <p className="text-xs text-gray-500">
                  Rincian komposisi peserta (opsional)
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="h-5 w-5 mr-2" />
                Keterangan Tambahan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="keterangan">Catatan/Keterangan</Label>
                <Textarea
                  id="keterangan"
                  value={data.keterangan}
                  onChange={(e) => setData('keterangan', e.target.value)}
                  placeholder="Catatan khusus untuk cabang lomba ini (jika ada)"
                  rows={4}
                  className={errors.keterangan ? 'border-red-500' : ''}
                />
                {errors.keterangan && (
                  <p className="text-sm text-red-500">{errors.keterangan}</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Catatan Penting:</strong>
              <ul className="mt-2 space-y-1 text-sm">
                <li>• Sistem akan otomatis membuat 1 hari data konsumsi sesuai tanggal pelaksanaan</li>
                <li>• Setelah disimpan, Anda dapat mengatur jumlah konsumsi per sesi (pagi, siang, sore, malam)</li>
                <li>• Data konsumsi diperlukan sebelum bisa generate QR Code</li>
              </ul>
            </AlertDescription>
          </Alert>

          <div className="flex justify-between">
            <Button type="button" variant="outline" asChild>
              <Link href={`/institusi/${institusi.id}/cabang-lomba`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Batal
              </Link>
            </Button>
            <Button
              type="button"
              disabled={processing}
              onClick={handleSubmit}
            >
              <Save className="h-4 w-4 mr-2" />
              {processing ? 'Menyimpan...' : 'Simpan Cabang Lomba'}
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
