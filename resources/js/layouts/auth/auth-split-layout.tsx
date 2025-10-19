import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ExternalLink, Sparkles } from 'lucide-react';
import { type PropsWithChildren } from 'react';

interface AuthLayoutProps {
    title?: string;
    description?: string;
}

export default function AuthSplitLayout({
    children,
    title,
    description,
}: PropsWithChildren<AuthLayoutProps>) {
    const { name, quote } = usePage<SharedData>().props;

    return (
        <div className="relative grid h-dvh flex-col items-center justify-center px-8 sm:px-0 lg:max-w-none lg:grid-cols-2 lg:px-0">
            <div className="relative hidden h-full flex-col bg-zinc-950 p-10 text-white lg:flex dark:border-r border-zinc-800">
                <div className="absolute inset-0 bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950">
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl"></div>
                </div>
                
                <Link
                    href={home()}
                    className="relative z-20 flex items-center gap-3 group"
                >
                    <div className="relative">
                        <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full"></div>
                        <AppLogoIcon className="relative size-10 fill-current text-white" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-xl font-bold tracking-tight">{name}</span>
                        <span className="text-xs text-zinc-500">By Rahantara.id</span>
                    </div>
                </Link>

                <div className="relative z-20 mt-auto space-y-6">
                    {quote && (
                        <blockquote className="space-y-4 border-l-2 border-zinc-800 pl-6">
                            <p className="text-lg text-zinc-300 leading-relaxed">
                                &ldquo;{quote.message}&rdquo;
                            </p>
                            <footer className="text-sm text-zinc-500 font-medium">
                                {quote.author}
                            </footer>
                        </blockquote>
                    )}
                    
                    <div className="inline-flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-900/50 border border-zinc-800">
                        <Sparkles className="h-4 w-4 text-yellow-400" />
                        <span className="text-xs text-zinc-500">Powered by</span>
                        <a 
                            href="https://rahantara.id" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm font-semibold text-white hover:text-blue-400 transition-colors flex items-center gap-1.5 group"
                        >
                            Rahantara.id
                            <ExternalLink className="h-3 w-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </a>
                    </div>
                </div>
            </div>

            <div className="w-full lg:p-8 bg-white dark:bg-zinc-950">
                <div className="mx-auto flex w-full flex-col justify-center space-y-8 sm:w-[400px]">
                    <Link
                        href={home()}
                        className="relative z-20 flex flex-col items-center justify-center lg:hidden gap-2"
                    >
                        <div className="relative">
                            <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full"></div>
                            <AppLogoIcon className="h-12 fill-current text-black dark:text-white relative" />
                        </div>
                        <div className="flex flex-col items-center">
                            <span className="text-xl font-bold">{name}</span>
                            <span className="text-xs text-zinc-500">QR Management Platform</span>
                        </div>
                    </Link>

                    <div className="flex flex-col items-start gap-3 text-left sm:items-center sm:text-center">
                        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                        <p className="text-sm text-balance text-muted-foreground leading-relaxed">
                            {description}
                        </p>
                    </div>

                    {children}

                    <div className="lg:hidden flex justify-center">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                            <Sparkles className="h-3.5 w-3.5 text-yellow-400" />
                            <span className="text-xs text-zinc-500">Powered by</span>
                            <a 
                                href="https://rahantara.id" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-xs font-semibold text-zinc-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center gap-1 group"
                            >
                                Rahantara.id
                                <ExternalLink className="h-2.5 w-2.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}