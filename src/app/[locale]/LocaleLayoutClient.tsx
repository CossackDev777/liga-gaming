'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Layouts/Sidebar/Sidebar';
import Header from '@/components/Layouts/Header';

export default function LocaleLayoutClient({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const isLoginPage = pathname?.includes('/login');

    if (isLoginPage) {
        return <main className="flex h-screen w-full items-center justify-center">{children}</main>;
    }

    return (
        <div className="flex overflow-hidden">
            <Sidebar />
            <div className="flex h-screen min-w-0 flex-1 flex-col">
                <Header />
                <main className="h-full flex-1 overflow-auto bg-gray-100">{children}</main>
            </div>
        </div>
    );
}
