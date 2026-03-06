'use client';

import { useState, useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { sidebarItems } from '@/data/mock/Sidebar/sidebarData';
import { useRouter, usePathname } from '@/i18n/routing';
import SubSidebar from './SubSidebars';
import Logo from './logo';

export default function Sidebar() {
    const router = useRouter();
    const pathname = usePathname();
    const sidebarT = useTranslations('sidebarItems');
    const sidebarRef = useRef<HTMLDivElement>(null);

    const pathParts = pathname.split('/').filter(Boolean);
    const mainKey = pathParts[0];
    const subKey = pathParts[1];

    const [selectedMainItem, setSelectedMainItem] = useState(mainKey);
    const [selectedSubItem, setSelectedSubItem] = useState(subKey);
    const [collapsed, setCollapsed] = useState(false);
    const [showSubSidebar, setShowSubSidebar] = useState(false);
    const activeItem = sidebarItems.find((item) => item.key === selectedMainItem);

    const handleMainItemClick = (item: (typeof sidebarItems)[number]) => {
        if (item.subSidebarItems && item.subSidebarItems.length > 0) {
            if (selectedMainItem === item.key) {
                setSelectedMainItem(item.key);
                setShowSubSidebar((prev) => !prev);
            } else {
                setSelectedMainItem(item.key);
                setShowSubSidebar(true);
            }
        } else {
            setSelectedMainItem(item.key);
            if (item.href) {
                router.replace(`/${item.href}`);
            }
        }
    };

    useEffect(() => {
        setShowSubSidebar(false);
    }, [pathname]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
                setShowSubSidebar(false);
            }
        };

        if (showSubSidebar) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showSubSidebar]);

    return (
        <div className="relative flex" ref={sidebarRef}>
            <div
                className={`shadow-[0_0_32px_rgba(136,152,170,0.15)] backdrop-blur transition-all duration-300 ease-in-out ${
                    collapsed ? 'w-20' : 'w-64'
                }`}
            >
                <div className="h-screen border-r border-[#f5f5f5] bg-white pt-5 shadow-[4px_0_6px_-1px_rgba(0,0,0,0.1)]">
                    <Logo
                        collapsed={collapsed}
                        setCollapsed={setCollapsed}
                        setShowSubSidebar={setShowSubSidebar}
                    />
                    <nav className={`p-4 ${collapsed ? 'px-2' : 'px-4'}`}>
                        <ul
                            className={`space-y-2 ${collapsed ? 'flex flex-col items-center' : ''}`}
                        >
                            {sidebarItems.map((item) => {
                                const isActive = selectedMainItem === item.key;
                                return (
                                    <li key={item.key}>
                                        <button
                                            onClick={() => handleMainItemClick(item)}
                                            className={`flex w-full items-center ${
                                                collapsed ? 'justify-center' : 'justify-start'
                                            } gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                                                isActive
                                                    ? 'bg-[#2463eb] text-white'
                                                    : 'text-[#737373] hover:bg-[#f9fafb] hover:text-black'
                                            }`}
                                        >
                                            <item.icon className="h-5 w-5" />
                                            {!collapsed && (
                                                <span className="text-sm whitespace-nowrap">
                                                    {sidebarT(item.key)}
                                                </span>
                                            )}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>
                </div>
            </div>

            {showSubSidebar && activeItem?.subSidebarItems && (
                <div
                    className={`absolute z-[50] h-screen w-64 border-r border-[#f5f5f5] bg-white p-4 shadow-[4px_0_6px_-1px_rgba(0,0,0,0.1)] ${
                        collapsed ? 'left-20' : 'left-64'
                    } top-0 overflow-y-auto`}
                >
                    <SubSidebar
                        items={activeItem.subSidebarItems}
                        selectedSubItem={selectedSubItem}
                        onSelect={(label) => setSelectedSubItem(label)}
                        onClose={() => setShowSubSidebar(false)}
                        parentKey={activeItem.key}
                    />
                </div>
            )}
        </div>
    );
}
