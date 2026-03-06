import { cn } from '@/lib/utils';

type Section = 'promotion' | 'bonus' | 'target' | 'game';

interface PromotionSidebarProps {
    currentSection: Section;
    onSectionChange: (section: Section) => void;
}

const sections: { id: Section; label: string }[] = [
    { id: 'promotion', label: 'Promotion' },
    { id: 'bonus', label: 'Bonus' },
    { id: 'target', label: 'Target' },
    { id: 'game', label: 'Game' },
];

export default function PromotionSidebar({
    currentSection,
    onSectionChange,
}: PromotionSidebarProps) {
    return (
        <div className="flex w-48 flex-col gap-3">
            {sections.map((section) => (
                <button
                    key={section.id}
                    type="button"
                    onClick={() => onSectionChange(section.id)}
                    className={cn(
                        'cursor-pointer rounded-md px-4 py-3 text-left text-sm font-semibold transition-colors',
                        currentSection === section.id
                            ? 'bg-primary/15 text-primary'
                            : 'text-[#424242] hover:bg-gray-100',
                    )}
                >
                    {section.label}
                </button>
            ))}
        </div>
    );
}
