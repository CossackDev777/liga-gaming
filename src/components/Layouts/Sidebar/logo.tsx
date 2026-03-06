import { PanelLeft } from "lucide-react";

export default function Logo({
  collapsed,
  setCollapsed,
  setShowSubSidebar,
}: {
  collapsed: boolean;
  setCollapsed: (val: boolean) => void;
  setShowSubSidebar: (val: boolean) => void;
}) {
  return (
    <div className="p-4">
      <div
        className={`flex items-center ${collapsed ? "justify-center" : "justify-between"
          } gap-2`}
      >
        {!collapsed && (
          <img src="/logo.svg" alt="Logo" className="h-8 w-auto" />
        )}

        {/* Toggle Button */}
        <button onClick={() => {
          setCollapsed(!collapsed);
          setShowSubSidebar(false);
        }}>
          {collapsed ? (
            // Use your mini logo here instead of PanelLeft
            <img src="/mini_logo.svg" alt="Mini Logo" className="h-6 w-6" />
          ) : (
            <PanelLeft className="w-6 h-6 text-[#2463EB]" />
          )}
        </button>
      </div>
    </div>
  );
}
