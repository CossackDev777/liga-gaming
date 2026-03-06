"use client";

import { useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";

type SubSidebarProps = {
  items: { label: string; href: string }[];
  selectedSubItem?: string | null;
  onSelect?: (label: string) => void;
  onClose?: () => void;
  parentKey: string; 
};

export default function SubSidebar({
  items,
  selectedSubItem,
  onSelect,
  onClose,
  parentKey,
}: SubSidebarProps) {
  const router = useRouter();
  const handleClick = (item: { label: string; href: string }) => {
    onSelect?.(item.label);
    onClose?.();
    router.replace(`/${parentKey}/${item.href}`);
  };

  const subsidebarT = useTranslations("sidebarItems");

  return (
    <ul className="space-y-2 pt-3">
      {items.map((item, index) => {
        const isActive = selectedSubItem === item.label;
        return (
          <li key={index}>
            <button
              onClick={() => handleClick(item)}
              className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${isActive
                ? "bg-white text-[#2463eb]"
                : "text-[#737373] hover:bg-[#f9fafb] hover:text-black"
                }`}
            >
              {subsidebarT(item.label)}
            </button>
          </li>
        );
      })}
    </ul>
  );
}