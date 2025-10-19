import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    Building2,
    Users,
    UtensilsCrossed,
    CheckCircle,
    XCircle,
    QrCode,
    TrendingUp,
    Clock,
    MapPin,
    Trophy,
    Coffee,
    Utensils,
    Sun,
    Sunset,
    Moon,
    BarChart3,
    PieChart,
    Plus,
    ArrowRight,
    Workflow,
    Target,
    Scan
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart as RechartsPieChart,
    Pie,
    Cell,
    LineChart,
    Line,
    Area,
    AreaChart
} from 'recharts';

interface DashboardStats {
    institusi: {
        total: number;
        byKategori: Array<{ kategori_lomba: string; total: number }>;
        byProvinsi: Array<{ provinsi: string; total: number }>;
    };
    konsumsi: {
        total: number;
        sudahDiambil: number;
        belumDiambil: number;
        persentaseDiambil: number;
    };
    sesi: {
        makananPagi: number;
        makananSiang: number;
        makananSore: number;
        makananMalam: number;
        snackPagi: number;
        snackSiang: number;
        snackSore: number;
        snackMalam: number;
    };
    jumlah: {
        totalMakanan: number;
        totalSnack: number;
        totalMakananPagi: number;
        totalMakananSiang: number;
        totalMakananSore: number;
        totalMakananMalam: number;
        totalSnackPagi: number;
        totalSnackSiang: number;
        totalSnackSore: number;
        totalSnackMalam: number;
    };
    qrcode: {
        total: number;
        aktif: number;
    };
    harian: Array<{ tanggal: string; total: number }>;
    topInstitusi: Array<{ nama_institusi: string; jml_makanan_berat: number; jml_makanan_ringan: number }>;
    pengambilanPerKategori: Array<{ kategori_lomba: string; total_institusi: number; sudah_diambil: number; persentase: number }>;
}

interface DashboardProps {
    stats: DashboardStats;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

export default function Dashboard({ stats }: DashboardProps) {
    const sesiData = [
        {
            name: 'Pagi',
            makanan: stats.sesi.makananPagi,
            snack: stats.sesi.snackPagi,
        },
        {
            name: 'Siang',
            makanan: stats.sesi.makananSiang,
            snack: stats.sesi.snackSiang,
        },
        {
            name: 'Sore',
            makanan: stats.sesi.makananSore,
            snack: stats.sesi.snackSore,
        },
        {
            name: 'Malam',
            makanan: stats.sesi.makananMalam,
            snack: stats.sesi.snackMalam,
        },
    ];

    const konsumsiData = [
        {
            name: 'Sudah Diambil',
            value: stats.konsumsi.sudahDiambil,
            color: '#10b981',
        },
        {
            name: 'Belum Diambil',
            value: stats.konsumsi.belumDiambil,
            color: '#ef4444',
        },
    ];

    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="space-y-8 py-6 px-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                        <p className="text-gray-600 mt-1">Sistem Manajemen Konsumsi Harian Lomba</p>
                    </div>
                    <div className="flex items-center space-x-3">
                        <Badge variant="outline" className="px-3 py-1">
                            <Clock className="w-4 h-4 mr-1" />
                            {new Date().toLocaleDateString('id-ID', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </Badge>
                    </div>
                </div>

                {/* Workflow Guide */}
                <Alert className="bg-blue-50 border-blue-200">
                    <Workflow className="h-4 w-4 text-blue-600" />
                    <AlertDescription>
                        <div className="flex items-center justify-between">
                            <div>
                                <strong className="text-blue-900">Alur Kerja Sistem:</strong>
                                <span className="text-blue-700 ml-2">
                                    1. Input Institusi → 2. Tambah Cabang Lomba → 3. Input Data Konsumsi → 4. Scan QR Code
                                </span>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/institusi-index">
                                    Mulai Sekarang
                                    <ArrowRight className="w-4 h-4 ml-1" />
                                </Link>
                            </Button>
                        </div>
                    </AlertDescription>
                </Alert>

                {/* Quick Actions - Workflow Steps */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Step 1: Input Institusi */}
                    <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-blue-500">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                        <span className="text-blue-600 font-bold text-sm">1</span>
                                    </div>
                                    <CardTitle className="text-lg">Input Institusi</CardTitle>
                                </div>
                                <Building2 className="h-5 w-5 text-blue-600" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-gray-600 mb-4">
                                Daftarkan institusi peserta lomba dengan data lengkap
                            </p>
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-2xl font-bold text-blue-600">{stats.institusi.total}</span>
                                <Badge variant="secondary">Total</Badge>
                            </div>
                            <Button asChild className="w-full" size="sm">
                                <Link href="/institusi-create">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Tambah Institusi
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Step 2: Cabang Lomba */}
                    <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-green-500">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                        <span className="text-green-600 font-bold text-sm">2</span>
                                    </div>
                                    <CardTitle className="text-lg">Cabang Lomba</CardTitle>
                                </div>
                                <Trophy className="h-5 w-5 text-green-600" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-gray-600 mb-4">
                                Kelola cabang lomba untuk setiap institusi
                            </p>
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-2xl font-bold text-green-600">
                                    {stats.institusi.byKategori.reduce((sum, item) => sum + item.total, 0)}
                                </span>
                                <Badge variant="secondary">Cabang</Badge>
                            </div>
                            <Button asChild className="w-full" variant="outline" size="sm">
                                <Link href="/institusi-index">
                                    <Target className="w-4 h-4 mr-2" />
                                    Kelola Cabang
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Step 3: Data Konsumsi */}
                    <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-orange-500">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                                        <span className="text-orange-600 font-bold text-sm">3</span>
                                    </div>
                                    <CardTitle className="text-lg">Data Konsumsi</CardTitle>
                                </div>
                                <UtensilsCrossed className="h-5 w-5 text-orange-600" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-gray-600 mb-4">
                                Input jumlah konsumsi per tanggal dan cabang
                            </p>
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-2xl font-bold text-orange-600">{stats.konsumsi.total}</span>
                                <Badge variant="secondary">Hari</Badge>
                            </div>
                            <Button asChild className="w-full" variant="outline" size="sm">
                                <Link href="/konsumsi-harian">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Input Konsumsi
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Step 4: Scan QR */}
                    <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-purple-500">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                        <span className="text-purple-600 font-bold text-sm">4</span>
                                    </div>
                                    <CardTitle className="text-lg">Scan QR Code</CardTitle>
                                </div>
                                <QrCode className="h-5 w-5 text-purple-600" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-gray-600 mb-4">
                                Verifikasi pengambilan konsumsi via QR
                            </p>
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-2xl font-bold text-purple-600">{stats.qrcode.aktif}</span>
                                <Badge variant="secondary">Aktif</Badge>
                            </div>
                            <Button asChild className="w-full" variant="outline" size="sm">
                                <Link href="/qr-code-index">
                                    <Scan className="w-4 h-4 mr-2" />
                                    Kelola QR
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                {/* Statistics Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Institusi</CardTitle>
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.institusi.total}</div>
                            <p className="text-xs text-muted-foreground">
                                Institusi terdaftar
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Makanan</CardTitle>
                            <Utensils className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.jumlah.totalMakanan}</div>
                            <p className="text-xs text-muted-foreground">
                                Porsi makanan berat
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Snack</CardTitle>
                            <Coffee className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.jumlah.totalSnack}</div>
                            <p className="text-xs text-muted-foreground">
                                Porsi makanan ringan
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">QR Code Aktif</CardTitle>
                            <QrCode className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.qrcode.aktif}</div>
                            <p className="text-xs text-muted-foreground">
                                Dari {stats.qrcode.total} total QR
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Additional Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Konsumsi Diambil</CardTitle>
                            <CheckCircle className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{stats.konsumsi.sudahDiambil}</div>
                            <p className="text-xs text-muted-foreground">
                                {stats.konsumsi.persentaseDiambil.toFixed(1)}% dari total
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Belum Diambil</CardTitle>
                            <XCircle className="h-4 w-4 text-red-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">{stats.konsumsi.belumDiambil}</div>
                            <p className="text-xs text-muted-foreground">
                                {(100 - stats.konsumsi.persentaseDiambil).toFixed(1)}% dari total
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Kategori Lomba</CardTitle>
                            <Trophy className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.institusi.byKategori.length}</div>
                            <p className="text-xs text-muted-foreground">
                                Kategori berbeda
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Progress Overview */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center">
                            <TrendingUp className="h-5 w-5 mr-2" />
                            Progress Pengambilan Konsumsi
                        </CardTitle>
                        <CardDescription>
                            Persentase konsumsi yang sudah diambil dari total yang tersedia
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Progress Keseluruhan</span>
                                <span className="text-sm text-muted-foreground">
                                    {stats.konsumsi.sudahDiambil} / {stats.konsumsi.total}
                                </span>
                            </div>
                            <Progress value={stats.konsumsi.persentaseDiambil} className="h-2" />
                            <div className="flex justify-between text-sm text-muted-foreground">
                                <span>0%</span>
                                <span className="font-medium">{stats.konsumsi.persentaseDiambil.toFixed(1)}%</span>
                                <span>100%</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Konsumsi per Sesi */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <BarChart3 className="h-5 w-5 mr-2" />
                                Konsumsi per Sesi
                            </CardTitle>
                            <CardDescription>
                                Jumlah konsumsi yang sudah diambil per sesi waktu
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={sesiData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip
                                        formatter={(value, name) => [value, name === 'makanan' ? 'Makanan Berat' : 'Makanan Ringan']}
                                    />
                                    <Bar dataKey="makanan" fill="#3b82f6" name="makanan" />
                                    <Bar dataKey="snack" fill="#10b981" name="snack" />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    {/* Status Konsumsi */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <PieChart className="h-5 w-5 mr-2" />
                                Status Pengambilan
                            </CardTitle>
                            <CardDescription>
                                Perbandingan konsumsi yang sudah dan belum diambil
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <RechartsPieChart>
                                    <Pie
                                        data={konsumsiData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {konsumsiData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value) => [value, 'Jumlah']} />
                                </RechartsPieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </div>

                {/* Detailed Session Breakdown */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center">
                            <Clock className="h-5 w-5 mr-2" />
                            Detail Konsumsi per Sesi
                        </CardTitle>
                        <CardDescription>
                            Breakdown detail jumlah total konsumsi per sesi waktu
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="text-center p-4 border rounded-lg">
                                <Sun className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
                                <h3 className="font-semibold">Pagi</h3>
                                <p className="text-2xl font-bold text-blue-600">{stats.jumlah.totalMakananPagi}</p>
                                <p className="text-sm text-muted-foreground">Makanan</p>
                                <p className="text-2xl font-bold text-green-600">{stats.jumlah.totalSnackPagi}</p>
                                <p className="text-sm text-muted-foreground">Snack</p>
                            </div>
                            <div className="text-center p-4 border rounded-lg">
                                <Sun className="h-8 w-8 mx-auto mb-2 text-orange-500" />
                                <h3 className="font-semibold">Siang</h3>
                                <p className="text-2xl font-bold text-blue-600">{stats.jumlah.totalMakananSiang}</p>
                                <p className="text-sm text-muted-foreground">Makanan</p>
                                <p className="text-2xl font-bold text-green-600">{stats.jumlah.totalSnackSiang}</p>
                                <p className="text-sm text-muted-foreground">Snack</p>
                            </div>
                            <div className="text-center p-4 border rounded-lg">
                                <Sunset className="h-8 w-8 mx-auto mb-2 text-orange-600" />
                                <h3 className="font-semibold">Sore</h3>
                                <p className="text-2xl font-bold text-blue-600">{stats.jumlah.totalMakananSore}</p>
                                <p className="text-sm text-muted-foreground">Makanan</p>
                                <p className="text-2xl font-bold text-green-600">{stats.jumlah.totalSnackSore}</p>
                                <p className="text-sm text-muted-foreground">Snack</p>
                            </div>
                            <div className="text-center p-4 border rounded-lg">
                                <Moon className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                                <h3 className="font-semibold">Malam</h3>
                                <p className="text-2xl font-bold text-blue-600">{stats.jumlah.totalMakananMalam}</p>
                                <p className="text-sm text-muted-foreground">Makanan</p>
                                <p className="text-2xl font-bold text-green-600">{stats.jumlah.totalSnackMalam}</p>
                                <p className="text-sm text-muted-foreground">Snack</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Top Institutions */}
                {stats.topInstitusi.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <Trophy className="h-5 w-5 mr-2" />
                                Top 5 Institusi Konsumsi Terbanyak
                            </CardTitle>
                            <CardDescription>
                                Institusi dengan total konsumsi makanan dan snack terbanyak
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {stats.topInstitusi.map((institusi, index) => (
                                    <div key={institusi.nama_institusi} className="flex items-center justify-between p-4 border rounded-lg">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                <span className="text-blue-600 font-bold text-sm">{index + 1}</span>
                                            </div>
                                            <div>
                                                <p className="font-medium">{institusi.nama_institusi}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    Makanan: {institusi.jml_makanan_berat} | Snack: {institusi.jml_makanan_ringan}
                                                </p>
                                            </div>
                                        </div>
                                        <Badge variant="outline">
                                            {parseInt(institusi.jml_makanan_berat) + parseInt(institusi.jml_makanan_ringan)} Total
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Consumption per Category */}
                {stats.pengambilanPerKategori.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <BarChart3 className="h-5 w-5 mr-2" />
                                Pengambilan per Kategori Lomba
                            </CardTitle>
                            <CardDescription>
                                Persentase pengambilan konsumsi berdasarkan kategori lomba
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {stats.pengambilanPerKategori.map((kategori, index) => (
                                    <div key={kategori.kategori_lomba} className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium">{kategori.kategori_lomba}</span>
                                            <span className="text-sm text-muted-foreground">
                                                {kategori.sudah_diambil} / {kategori.total_institusi} ({kategori.persentase}%)
                                            </span>
                                        </div>
                                        <Progress value={kategori.persentase} className="h-2" />
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Institusi by Kategori */}
                {stats.institusi.byKategori.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Institusi per Kategori Lomba</CardTitle>
                            <CardDescription>
                                Distribusi institusi berdasarkan kategori lomba yang diikuti
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {stats.institusi.byKategori.map((kategori, index) => (
                                    <div key={kategori.kategori_lomba} className="flex items-center justify-between p-4 border rounded-lg">
                                        <div>
                                            <p className="font-medium">{kategori.kategori_lomba || 'Tidak Dikategorikan'}</p>
                                            <p className="text-sm text-muted-foreground">{kategori.total} institusi</p>
                                        </div>
                                        <Badge variant="outline" style={{ backgroundColor: COLORS[index % COLORS.length] + '20', color: COLORS[index % COLORS.length] }}>
                                            {kategori.total}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Recent Activity */}
                {stats.harian.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <TrendingUp className="h-5 w-5 mr-2" />
                                Aktivitas Konsumsi Harian
                            </CardTitle>
                            <CardDescription>
                                Tren konsumsi yang sudah diambil dalam 7 hari terakhir
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={250}>
                                <AreaChart data={stats.harian}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis
                                        dataKey="tanggal"
                                        tickFormatter={(value) => new Date(value).toLocaleDateString('id-ID', {
                                            month: 'short',
                                            day: 'numeric'
                                        })}
                                    />
                                    <YAxis />
                                    <Tooltip
                                        labelFormatter={(value) => new Date(value).toLocaleDateString('id-ID', {
                                            weekday: 'long',
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                        formatter={(value) => [value, 'Konsumsi Diambil']}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="total"
                                        stroke="#3b82f6"
                                        fill="#3b82f6"
                                        fillOpacity={0.3}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                )}

                {/* Province Distribution */}
                {stats.institusi.byProvinsi.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <MapPin className="h-5 w-5 mr-2" />
                                Top 10 Provinsi
                            </CardTitle>
                            <CardDescription>
                                Distribusi institusi berdasarkan provinsi asal
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={stats.institusi.byProvinsi} layout="horizontal">
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis type="number" />
                                    <YAxis
                                        dataKey="provinsi"
                                        type="category"
                                        width={100}
                                        tickFormatter={(value) => value.length > 15 ? value.substring(0, 15) + '...' : value}
                                    />
                                    <Tooltip
                                        formatter={(value) => [value, 'Jumlah Institusi']}
                                        labelFormatter={(label) => `Provinsi: ${label}`}
                                    />
                                    <Bar dataKey="total" fill="#10b981" />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
