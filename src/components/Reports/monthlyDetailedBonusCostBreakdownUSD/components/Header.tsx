interface HeaderProps {
    title: string;
    subtitle: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
    return (
        <div className="space-y-1">
            <h1 className="text-xl font-semibold text-[#222222]">{title}</h1>
            <h2 className="text-xs text-black">{subtitle}</h2>
        </div>
    );
}
