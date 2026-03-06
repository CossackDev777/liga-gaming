'use client';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/routing';
import { sidebarItems } from '@/data/mock/Sidebar/sidebarData';
import { matchesValidRoute } from '@/utils/validRoutes';
import Searchbar from '../Search/Search';
import Dropdown from '../Dropdowns/LocaleSwitcher';
import UserAvatar from '../Avatar/UserAvatar';
import { useState } from 'react';

export default function Header() {
    const pathname = usePathname();
    const confirmpath = matchesValidRoute(pathname);
    const [searchTerm, setSearchTerm] = useState('');

    const parts = pathname.split('/').filter(Boolean);
    const currentMainKey = parts[0] ?? 'website';
    const currentSubKey = parts[1] ?? 'cloudflareDomain';

    const mainItem = sidebarItems.find((item) => item.key === currentMainKey);
    const subItem = mainItem?.subSidebarItems?.find((sub) => sub.href === currentSubKey);
    const translate = useTranslations('sidebarItems');
    return (
        <>
            {/* Header */}
            <div className="z-40 bg-white px-6 py-2.5 shadow-[0_0_32px_rgba(136,152,170,0.15)] backdrop-blur">
                <div className="flex items-center justify-between">
                    <div className="col-8 flex items-center gap-2">
                        {confirmpath && (
                            <>
                                <h1 className="font-worksans text-xl font-normal text-[#bdbdbd]">
                                    {mainItem ? translate(mainItem.key) : ''}
                                </h1>
                                <h1 className="font-extralight text-[#EEEEEE]">|</h1>
                                <h1 className="font-worksans text-xl font-semibold text-[#2463EB]">
                                    {subItem ? translate(subItem.label) : ''}
                                </h1>
                            </>
                        )}
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <div className="w-[350px]">
                            <Searchbar
                                triggerType="header"
                                color="#f5f5f5"
                                searchTerm={searchTerm}
                                onSearchChange={setSearchTerm}
                            />
                        </div>
                        <div className="flex w-[130px] items-center justify-between gap-2">
                            <UserAvatar name="User" />
                            <Dropdown />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
