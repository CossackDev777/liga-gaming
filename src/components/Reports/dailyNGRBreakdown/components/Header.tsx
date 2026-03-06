'use client';

interface HeaderProps {
    title: string;
}

export default function Header({ title }: HeaderProps) {
    return (
        <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold text-[#222222]">{title}</h1>
        </div>
    );
}
