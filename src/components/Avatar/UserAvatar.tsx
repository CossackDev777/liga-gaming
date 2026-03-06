'use client';

import React, { useState } from 'react';
import { LogOut } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/components/Providers/AuthProvider';

interface UserAvatarProps {
    name: string;
    avatarUrl?: string;
    size?: number;
    className?: string;
}

const getInitials = (name: string) => {
    return name
        .split(' ')
        .map((word) => word[0]?.toUpperCase())
        .slice(0, 2)
        .join('');
};

const UserAvatar: React.FC<UserAvatarProps> = ({ name, avatarUrl, size = 35, className = '' }) => {
    const initials = getInitials(name);
    const [open, setOpen] = useState(false);
    const { logout } = useAuth();

    return (
        <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger className="focus:outline-none">
                <div
                    className={`flex cursor-pointer items-center justify-center overflow-hidden rounded-full bg-gray-200 font-medium text-gray-700 ${className}`}
                    style={{ width: size, height: size, fontSize: size / 2 }}
                >
                    {avatarUrl ? (
                        <img src={avatarUrl} alt={name} className="h-full w-full object-cover" />
                    ) : (
                        initials
                    )}
                </div>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="shadow-md​​ mt-2 w-40 border border-gray-200 bg-white">
                <DropdownMenuItem
                    className="flex cursor-pointer items-center gap-4 text-base text-red-600"
                    onClick={logout}
                >
                    <LogOut size={24} />
                    Logout
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default UserAvatar;
