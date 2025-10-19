import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useForm, Link, Head } from '@inertiajs/react';
import { ArrowLeft, Building2, User, Phone, Mail, MapPin, Trophy, Plus, List } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { index as institusiIndex, edit as institusiEdit, update as institusiUpdate } from '@/routes/institusi';

interface Institusi {
    id: number;
    nama_institusi: string;
    alamat: string;
    kota: string;
    provinsi: string;
    kode_pos: string;
    no_telp_institusi: string;
    email_institusi: string;
    no_telp_pendamping: string;
    nama_pendamping: string;
}

interface Props {
    institusi: Institusi;
}

export default function Edit({ institusi }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        nama_institusi: institusi.nama_institusi || '',
        alamat: institusi.alamat || '',
        kota: institusi.kota || '',
        provinsi: institusi.provinsi || '',
        kode_pos: institusi.kode_pos || '',
        no_telp_institusi: institusi.no_telp_institusi || '',
        email_institusi: institusi.email_institusi || '',
        no_telp_pendamping: institusi.no_telp_pendamping || '',
        nama_pendamping: institusi.nama_pendamping || '',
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
            title: 'Edit Institusi',
            href: institusiEdit(institusi.id).url,
        },
    ];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(institusiUpdate(institusi.id).url);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Institusi" />

            <div className="container mx-auto py-6">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Edit Institusi</h1>
                        <p className="text-gray-600 mt-1">Ubah data institusi</p>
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

                {/* Alert Info tentang Cabang Lomba */}
                <Alert className="mb-6 bg-blue-50 border-blue-200">
                    <Trophy className="h-4 w-4 text-blue-600" />
                    <AlertDescription>
                        <div className="flex items-center justify-between">
                            <div>
                                <strong className="text-blue-900">Kelola Cabang Lomba:</strong>
                                <span className="text-blue-700 ml-2">
                                    Data cabang lomba dapat dikelola secara terpisah melalui menu Cabang Lomba
                                </span>
                            </div>
                            <div className="flex space-x-2 ml-4">
                                <Button asChild size="sm" variant="outline">
                                    <Link href={`/institusi/${institusi.id}/cabang-lomba`}>
                                        <List className="w-4 h-4 mr-2" />
                                        Lihat Cabang
                                    </Link>
                                </Button>
                                <Button asChild size="sm">
                                    <Link href={`/institusi/${institusi.id}/cabang-lomba/create`}>
                                        <Plus className="w-4 h-4 mr-2" />
                                        Tambah Cabang
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </AlertDescription>
                </Alert>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Informasi Institusi */}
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

                    {/* Informasi Pendamping */}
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

                    {/* Action Buttons */}
                    <div className="flex justify-end space-x-4">
                        <Button type="button" variant="outline" asChild>
                            <Link href={institusiIndex().url}>Batal</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Memperbarui...' : 'Perbarui'}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}