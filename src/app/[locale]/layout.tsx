import type React from 'react';
import { Work_Sans } from 'next/font/google';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';

import { routing } from '@/i18n/routing';
import Providers from './provider';
import LocaleLayoutClient from './LocaleLayoutClient';
import { TenantProvider } from '@/contexts/TenantContext';
import '../globals.css';
import 'react-toastify/dist/ReactToastify.css';
import '@/styles/datatable-custom.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';

const workSans = Work_Sans({
    variable: '--font-worksans',
    subsets: ['latin'],
    display: 'swap',
    weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
});

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

const DEFAULT_TENANT_ID = 'd1b9b3e0-8b6f-4a3c-8b8a-0b7b6a1e3b5e';

export default async function LocaleLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;

    if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
        notFound();
    }

    const apiCookies = await cookies();
    const tenantId = apiCookies.get('tenant_id')?.value || DEFAULT_TENANT_ID;

    return (
        <html lang={locale} className={workSans.className}>
            <body className="overflow-hidden">
                <TenantProvider tenantId={tenantId}>
                    <Providers>
                        <LocaleLayoutClient>{children}</LocaleLayoutClient>
                    </Providers>
                </TenantProvider>
            </body>
        </html>
    );
}
