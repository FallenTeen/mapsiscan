import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useForm, Link, Head } from '@inertiajs/react';
import { ArrowLeft, Building2, User, Phone, Mail, MapPin } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { index as institusiIndex, create as institusiCreate, store as institusiStore } from '@/routes/institusi';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        nama_institusi: '',
        alamat: '',
        kota: '',
        provinsi: '',
        kode_pos: '',
        no_telp_institusi: '',
        email_institusi: '',
        no_telp_pendamping: '',
        nama_pendamping: '',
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
            title: 'Tambah Institusi',
            href: institusiCreate().url,
        },
    ];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(institusiStore().url);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Institusi" />

            <div className="container mx-auto py-6">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Tambah Institusi</h1>
                        <p className="text-gray-600 mt-1">Tambahkan data institusi baru (Data lomba akan diinput terpisah)</p>
                    </div>
                    <div className="flex space-x-3">
                        <Button variant="outline" asChild>
                            <Link href={institusiIndex().url}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Kembali
                            </Link>
                        </Button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <Building2 className="h-5 w-5 mr-2" />
                                Informasi Institusi
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="nama_institusi">Nama Institusi *</Label>
                                    <Input
                                        id="nama_institusi"
                                        value={data.nama_institusi}
                                        onChange={(e) => setData('nama_institusi', e.target.value)}
                                        placeholder="Contoh: SMKN 2 Purbalingga"
                                    />
                                    {errors.nama_institusi && (
                                        <p className="text-sm text-red-500">{errors.nama_institusi}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="email_institusi">Email Institusi</Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <Input
                                            id="email_institusi"
                                            type="email"
                                            value={data.email_institusi}
                                            onChange={(e) => setData('email_institusi', e.target.value)}
                                            placeholder="email@institusi.com"
                                            className="pl-10"
                                        />
                                    </div>
                                    {errors.email_institusi && (
                                        <p className="text-sm text-red-500">{errors.email_institusi}</p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="alamat">Alamat Lengkap *</Label>
                                <Textarea
                                    id="alamat"
                                    value={data.alamat}
                                    onChange={(e) => setData('alamat', e.target.value)}
                                    placeholder="Jalan, Nomor, RT/RW, Kelurahan/Desa"
                                    rows={3}
                                />
                                {errors.alamat && (
                                    <p className="text-sm text-red-500">{errors.alamat}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="kota">Kota *</Label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <Input
                                            id="kota"
                                            value={data.kota}
                                            onChange={(e) => setData('kota', e.target.value)}
                                            placeholder="Purbalingga"
                                            className="pl-10"
                                        />
                                    </div>
                                    {errors.kota && (
                                        <p className="text-sm text-red-500">{errors.kota}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="provinsi">Provinsi *</Label>
                                    <Input
                                        id="provinsi"
                                        value={data.provinsi}
                                        onChange={(e) => setData('provinsi', e.target.value)}
                                        placeholder="Jawa Tengah"
                                    />
                                    {errors.provinsi && (
                                        <p className="text-sm text-red-500">{errors.provinsi}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="kode_pos">Kode Pos</Label>
                                    <Input
                                        id="kode_pos"
                                        value={data.kode_pos}
                                        onChange={(e) => setData('kode_pos', e.target.value)}
                                        placeholder="53317"
                                    />
                                    {errors.kode_pos && (
                                        <p className="text-sm text-red-500">{errors.kode_pos}</p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="no_telp_institusi">Nomor Telepon Resmi Institusi *</Label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <Input
                                        id="no_telp_institusi"
                                        value={data.no_telp_institusi}
                                        onChange={(e) => setData('no_telp_institusi', e.target.value)}
                                        placeholder="0281-123456"
                                        className="pl-10"
                                    />
                                </div>
                                {errors.no_telp_institusi && (
                                    <p className="text-sm text-red-500">{errors.no_telp_institusi}</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <User className="h-5 w-5 mr-2" />
                                Informasi Pendamping
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="nama_pendamping">Nama Pendamping</Label>
                                    <Input
                                        id="nama_pendamping"
                                        value={data.nama_pendamping}
                                        onChange={(e) => setData('nama_pendamping', e.target.value)}
                                        placeholder="Nama lengkap pendamping"
                                    />
                                    {errors.nama_pendamping && (
                                        <p className="text-sm text-red-500">{errors.nama_pendamping}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="no_telp_pendamping">No. Telepon Pendamping</Label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <Input
                                            id="no_telp_pendamping"
                                            value={data.no_telp_pendamping}
                                            onChange={(e) => setData('no_telp_pendamping', e.target.value)}
                                            placeholder="08123456789"
                                            className="pl-10"
                                        />
                                    </div>
                                    {errors.no_telp_pendamping && (
                                        <p className="text-sm text-red-500">{errors.no_telp_pendamping}</p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-blue-50 border-blue-200">
                        <CardContent className="pt-6">
                            <div className="flex items-start space-x-3">
                                <div className="flex-shrink-0">
                                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                        <Building2 className="w-4 h-4 text-blue-600" />
                                    </div>
                                </div>
                                <div>
                                    <h4 className="text-sm font-medium text-blue-900">Langkah Selanjutnya</h4>
                                    <p className="text-sm text-blue-700 mt-1">
                                        Setelah menyimpan data institusi, Anda dapat menambahkan:
                                    </p>
                                    <ul className="text-sm text-blue-700 mt-2 space-y-1">
                                        <li>• <strong>Cabang Lomba</strong> - Nama cabang, jadwal, dan detail peserta</li>
                                        <li>• <strong>Data Konsumsi</strong> - Jumlah konsumsi per tanggal untuk setiap cabang</li>
                                    </ul>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex justify-end space-x-4">
                        <Button type="button" variant="outline" asChild>
                            <Link href={institusiIndex().url}>Batal</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Menyimpan...' : 'Simpan Institusi'}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}