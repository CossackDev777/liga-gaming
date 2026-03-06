import { cn } from '@/lib/utils';

type Section = 'seoBase' | 'metaTags' | 'headerScripts' | 'pathRules';

interface SeoSidebarProps {
    currentSection: Section;
    onSectionChange: (section: Section) => void;
}

const sections: { id: Section; label: string }[] = [
    { id: 'seoBase', label: 'SEO Base' },
    { id: 'metaTags', label: 'Meta Tags' },
    { id: 'headerScripts', label: 'Header Scripts' },
    { id: 'pathRules', label: 'Path Rules' },
];

export default function SeoSidebar({ currentSection, onSectionChange }: SeoSidebarProps) {
    return (
        <div className="flex w-48 flex-col gap-3">
            {sections.map((section) => (
                <button
                    key={section.id}
                    type="button"
                    onClick={() => onSectionChange(section.id)}
                    className={cn(
                        'cursor-pointer rounded-md px-4 py-3 text-left text-sm font-medium transition-colors',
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

export type { Section };
