import { dashboard } from '@/routes';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { QrCode, Shield, Users, BarChart3, Menu, X, FileText, Zap, HelpCircle, Laptop, Database, PieChart, Mail, MessageCircle, BookOpen, ExternalLink, ArrowRight, Sparkles, Check } from 'lucide-react';
import { useState } from 'react';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <>
            <Head title="Dokumentasi - MapsiScan QR Platform">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>

            <div className="min-h-screen bg-zinc-950 text-white">
                <nav className="fixed top-0 left-0 right-0 z-50 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800/50">
                    <div className="max-w-7xl mx-auto px-6 lg:px-12">
                        <div className="flex justify-between items-center h-20">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full"></div>
                                    <img
                                        src="/logo-rahantara.png"
                                        alt="Rahantara Logo"
                                        className="h-10 w-auto relative z-10"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-2xl font-bold tracking-tight">MapsiScan</span>
                                    <span className="text-xs text-zinc-500"><a href="https://rahantara.id" target="_blank" className="hover:text-white transition-colors duration-300">By Rahantara.id</a></span>
                                </div>
                            </div>

                            <div className="hidden lg:flex items-center gap-8">
                                <a href="#panduan" className="text-zinc-400 hover:text-white transition-colors duration-300 text-sm font-medium">
                                    Panduan
                                </a>
                                <a href="#fitur" className="text-zinc-400 hover:text-white transition-colors duration-300 text-sm font-medium">
                                    Fitur
                                </a>
                                <a href="#bantuan" className="text-zinc-400 hover:text-white transition-colors duration-300 text-sm font-medium">
                                    Bantuan
                                </a>
                                <Link
                                    href={dashboard()}
                                    className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-lg transition-all duration-300 text-sm font-semibold shadow-lg shadow-blue-600/30 hover:shadow-blue-500/40"
                                >
                                    Dashboard
                                </Link>
                            </div>

                            <button
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                className="lg:hidden text-zinc-400 hover:text-white transition-colors"
                            >
                                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                            </button>
                        </div>

                        {isMenuOpen && (
                            <div className="lg:hidden py-6 border-t border-zinc-800/50">
                                <div className="flex flex-col gap-4">
                                    <a href="#panduan" onClick={() => setIsMenuOpen(false)} className="text-zinc-400 hover:text-white transition-colors text-sm font-medium">
                                        Panduan
                                    </a>
                                    <a href="#fitur" onClick={() => setIsMenuOpen(false)} className="text-zinc-400 hover:text-white transition-colors text-sm font-medium">
                                        Fitur
                                    </a>
                                    <a href="#bantuan" onClick={() => setIsMenuOpen(false)} className="text-zinc-400 hover:text-white transition-colors text-sm font-medium">
                                        Bantuan
                                    </a>
                                    <Link
                                        href={dashboard()}
                                        className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-lg transition-all duration-300 text-sm font-semibold text-center"
                                    >
                                        Dashboard
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </nav>

                <section className="relative pt-32 pb-24 lg:pt-40 lg:pb-32 overflow-hidden">
                    <div className="absolute inset-0">
                        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
                        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"></div>
                    </div>

                    <div className="relative max-w-7xl mx-auto px-6 lg:px-12">
                        <div className="max-w-4xl">
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 mb-8">
                                <Shield className="h-4 w-4 text-blue-400" />
                                <span className="text-sm font-medium text-blue-300">Sistem Manajemen Konsumsi Panitia</span>
                            </div>

                            <h1 className="text-5xl lg:text-7xl font-bold mb-6 leading-tight">
                                <span className="block text-white">Dokumentasi</span>
                                <span className="block bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">MapsiScan QR</span>
                            </h1>

                            <p className="text-xl lg:text-2xl text-zinc-400 mb-12 leading-relaxed max-w-2xl">
                                Solusi digital untuk panitia dalam mengelola dan memantau distribusi konsumsi peserta dengan sistem QR Code yang terorganisir
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4 mb-16">
                                <Link
                                    href={dashboard()}
                                    className="group inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-xl text-lg font-semibold transition-all duration-300 shadow-lg shadow-blue-600/30 hover:shadow-blue-500/40"
                                >
                                    Buka Dashboard
                                    <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </div>

                            <div className="inline-flex items-center gap-3 px-6 py-3 rounded-xl bg-zinc-900/50 border border-zinc-800">
                                <Sparkles className="h-5 w-5 text-yellow-400" />
                                <span className="text-sm text-zinc-400">Powered by</span>
                                <a 
                                    href="https://rahantara.id" 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-sm font-semibold text-white hover:text-blue-400 transition-colors flex items-center gap-1.5 group"
                                >
                                    Rahantara.id
                                    <ExternalLink className="h-3.5 w-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                </a>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="panduan" className="py-24 lg:py-32 bg-zinc-900/50">
                    <div className="max-w-7xl mx-auto px-6 lg:px-12">
                        <div className="max-w-3xl mb-16">
                            <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-500/10 rounded-xl border border-blue-500/20 mb-6">
                                <FileText className="h-6 w-6 text-blue-400" />
                            </div>
                            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-4">Panduan Penggunaan</h2>
                            <p className="text-xl text-zinc-400">
                                Langkah-langkah menggunakan MapsiScan QR untuk manajemen konsumsi acara
                            </p>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 hover:border-zinc-700 transition-colors">
                                <div className="w-14 h-14 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-6">
                                    <span className="text-2xl font-bold text-blue-400">1</span>
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-4">Input Data Institusi</h3>
                                <p className="text-zinc-400 mb-6 leading-relaxed">
                                    Tambahkan data institusi peserta melalui menu Institusi. Anda dapat menambahkan secara manual atau mengimpor data dari file Excel.
                                </p>
                                <div className="space-y-3">
                                    {['Masukkan nama institusi', 'Pilih kategori lomba', 'Tentukan jumlah peserta', 'Tambahkan provinsi asal'].map((item, i) => (
                                        <div key={i} className="flex items-center gap-3">
                                            <Check className="h-5 w-5 text-blue-400 flex-shrink-0" />
                                            <span className="text-sm text-zinc-400">{item}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 hover:border-zinc-700 transition-colors">
                                <div className="w-14 h-14 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-6">
                                    <span className="text-2xl font-bold text-purple-400">2</span>
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-4">Generate QR Code</h3>
                                <p className="text-zinc-400 mb-6 leading-relaxed">
                                    Buat QR Code untuk setiap institusi yang akan digunakan untuk verifikasi pengambilan konsumsi.
                                </p>
                                <div className="space-y-3">
                                    {['Pilih institusi yang akan dibuat QR Code', 'Klik tombol Generate QR Code', 'Unduh QR Code dalam format PNG atau PDF', 'Cetak dan distribusikan ke peserta'].map((item, i) => (
                                        <div key={i} className="flex items-center gap-3">
                                            <Check className="h-5 w-5 text-purple-400 flex-shrink-0" />
                                            <span className="text-sm text-zinc-400">{item}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 hover:border-zinc-700 transition-colors">
                                <div className="w-14 h-14 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-6">
                                    <span className="text-2xl font-bold text-emerald-400">3</span>
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-4">Verifikasi Konsumsi</h3>
                                <p className="text-zinc-400 mb-6 leading-relaxed">
                                    Lakukan verifikasi pengambilan konsumsi dengan memindai QR Code yang dibawa peserta.
                                </p>
                                <div className="space-y-3">
                                    {['Buka menu Scan QR Code', 'Pilih sesi konsumsi (pagi/siang/malam)', 'Pilih jenis konsumsi (makanan/snack)', 'Scan QR Code peserta untuk verifikasi'].map((item, i) => (
                                        <div key={i} className="flex items-center gap-3">
                                            <Check className="h-5 w-5 text-emerald-400 flex-shrink-0" />
                                            <span className="text-sm text-zinc-400">{item}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="fitur" className="py-24 lg:py-32">
                    <div className="max-w-7xl mx-auto px-6 lg:px-12">
                        <div className="max-w-3xl mb-16">
                            <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-500/10 rounded-xl border border-purple-500/20 mb-6">
                                <Zap className="h-6 w-6 text-purple-400" />
                            </div>
                            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-4">Fitur Utama</h2>
                            <p className="text-xl text-zinc-400">
                                Berbagai fitur yang tersedia untuk memudahkan pengelolaan konsumsi acara
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[
                                { icon: QrCode, title: 'Manajemen QR Code', desc: 'Generate, unduh, dan cetak QR Code untuk setiap institusi. Dukung format PNG, JPG, dan PDF untuk kemudahan distribusi.', color: 'blue' },
                                { icon: Users, title: 'Pengelolaan Institusi', desc: 'Kelola data institusi peserta dengan mudah. Tambah, edit, dan hapus data institusi serta kategorisasi berdasarkan cabang lomba.', color: 'emerald' },
                                { icon: BarChart3, title: 'Dashboard Analitik', desc: 'Pantau statistik pengambilan konsumsi secara real-time. Lihat data berdasarkan sesi, jenis konsumsi, dan kategori lomba.', color: 'purple' },
                                { icon: Laptop, title: 'Scan QR Code', desc: 'Verifikasi pengambilan konsumsi dengan cepat menggunakan scanner QR Code. Mendukung berbagai perangkat dan kamera.', color: 'amber' },
                                { icon: Database, title: 'Manajemen Konsumsi', desc: 'Kelola data konsumsi per sesi (pagi, siang, sore, malam) dan jenis (makanan, snack). Pantau status pengambilan konsumsi.', color: 'cyan' },
                                { icon: PieChart, title: 'Laporan & Statistik', desc: 'Lihat laporan detail pengambilan konsumsi. Analisis data berdasarkan provinsi, kategori lomba, dan institusi.', color: 'rose' }
                            ].map((feature, i) => (
                                <div key={i} className="group bg-zinc-900 p-8 rounded-2xl border border-zinc-800 hover:border-zinc-700 transition-all duration-300">
                                    <div className={`w-12 h-12 rounded-xl bg-${feature.color}-500/10 border border-${feature.color}-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                                        <feature.icon className={`h-6 w-6 text-${feature.color}-400`} />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                                    <p className="text-zinc-400 leading-relaxed">{feature.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="bantuan" className="py-24 lg:py-32 bg-zinc-900/50">
                    <div className="max-w-7xl mx-auto px-6 lg:px-12">
                        <div className="max-w-3xl mb-16">
                            <div className="inline-flex items-center justify-center w-12 h-12 bg-emerald-500/10 rounded-xl border border-emerald-500/20 mb-6">
                                <HelpCircle className="h-6 w-6 text-emerald-400" />
                            </div>
                            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-4">Bantuan & Dukungan</h2>
                            <p className="text-xl text-zinc-400">
                                Temukan jawaban untuk pertanyaan umum dan cara mendapatkan bantuan
                            </p>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800">
                                <h3 className="text-2xl font-bold text-white mb-8">Pertanyaan Umum</h3>
                                <div className="space-y-6">
                                    {[
                                        {
                                            q: 'Bagaimana cara mengatur sesi konsumsi?',
                                            a: 'Sesi konsumsi sudah diatur secara default (pagi, siang, sore, malam). Anda dapat menggunakan sesi yang sesuai saat melakukan scan QR Code untuk verifikasi pengambilan konsumsi.'
                                        },
                                        {
                                            q: 'Bagaimana jika QR Code hilang atau rusak?',
                                            a: 'Anda dapat melakukan regenerasi QR Code melalui menu QR Code. Pilih institusi yang QR Code-nya perlu diperbarui, lalu klik tombol "Regenerate QR Code".'
                                        },
                                        {
                                            q: 'Apakah bisa mengimpor data institusi secara massal?',
                                            a: 'Ya, Anda dapat mengimpor data institusi secara massal menggunakan file Excel. Format template dapat diunduh dari menu Institusi.'
                                        }
                                    ].map((faq, i) => (
                                        <div key={i} className="pb-6 border-b border-zinc-800 last:border-0 last:pb-0">
                                            <h4 className="text-lg font-semibold text-white mb-3">{faq.q}</h4>
                                            <p className="text-zinc-400 leading-relaxed">{faq.a}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800">
                                <h3 className="text-2xl font-bold text-white mb-8">Kontak Dukungan</h3>
                                <div className="space-y-6">
                                    {[
                                        { icon: Mail, title: 'Email', value: 'support@mapsiscan.com', info: 'Respon dalam 1-2 hari kerja', color: 'blue' },
                                        { icon: MessageCircle, title: 'WhatsApp', value: '+62 812-3456-7890', info: 'Tersedia pada jam kerja (08.00 - 17.00 WIB)', color: 'emerald' },
                                        { icon: BookOpen, title: 'Dokumentasi', value: 'Panduan lengkap penggunaan MapsiScan QR', info: 'Unduh PDF', color: 'purple', isLink: true }
                                    ].map((contact, i) => (
                                        <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-zinc-950/50 border border-zinc-800">
                                            <div className={`w-12 h-12 flex-shrink-0 rounded-lg bg-${contact.color}-500/10 border border-${contact.color}-500/20 flex items-center justify-center`}>
                                                <contact.icon className={`h-5 w-5 text-${contact.color}-400`} />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="text-base font-semibold text-white mb-1">{contact.title}</h4>
                                                <p className="text-sm text-zinc-400 mb-1">{contact.value}</p>
                                                {contact.isLink ? (
                                                    <a href="#" className="text-sm text-blue-400 hover:text-blue-300 transition-colors">{contact.info}</a>
                                                ) : (
                                                    <p className="text-xs text-zinc-500">{contact.info}</p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="py-16 bg-zinc-900 border-t border-zinc-800">
                    <div className="max-w-7xl mx-auto px-6 lg:px-12">
                        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
                            <div className="flex flex-col lg:flex-row items-center gap-6">
                                <div className="flex items-center gap-3">
                                    <img
                                        src="/logo-rahantara.png"
                                        alt="Rahantara Logo"
                                        className="h-10 w-auto"
                                    />
                                    <div className="flex flex-col">
                                        <span className="text-xl font-bold">MapsiScan</span>
                                        <span className="text-xs text-zinc-500">by Rahantara.id</span>
                                    </div>
                                </div>
                                <div className="h-px lg:h-8 w-32 lg:w-px bg-zinc-800"></div>
                                <div className="text-center lg:text-left">
                                    <p className="text-sm text-zinc-400 mb-1">Powered by</p>
                                    <a 
                                        href="https://rahantara.id" 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="text-white hover:text-blue-400 transition-colors font-semibold flex items-center gap-2 group"
                                    >
                                        Rahantara.id
                                        <ExternalLink className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                    </a>
                                    <p className="text-xs text-zinc-500 mt-1">Memberdayakan UMKM di Era Digital</p>
                                </div>
                            </div>
                            <div className="text-sm text-zinc-500 text-center lg:text-right">
                                <p>© {new Date().getFullYear()} MapsiScan QR Platform</p>
                                <p className="text-xs mt-1">All rights reserved</p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}