import { FC, useState } from "react";
import Searchbar from "@/components/Search/Search";
import AnnouncementFilterPanel, { AnnouncementFilterState } from "@/components/Sheet/announcementManagement/announcementFilterPanel";
import { Filter } from "lucide-react";
import { useTranslations } from "next-intl";
import AnnouncementManagementTable from "@/components/Tables/AnnouncementCms/AnnouncementManagementTable";

interface AnnouncementTableViewPageProps {
  setCreateView: () => void;
  setEditView: () => void;
  setEditAnnouncementId: (id: string) => void;
  filters: AnnouncementFilterState;
  setFilters: (filters: AnnouncementFilterState) => void;
  currentPage: number;
  pageSize: number;
  totalCount: number;
  isLoading: boolean;
  onPageChange: (newPage: number, newPageSize: number) => void;
}

const AnnouncementTableViewPage: FC<AnnouncementTableViewPageProps> = ({
  setCreateView,
  setEditView,
  setEditAnnouncementId,
  filters,
  setFilters,
  currentPage,
  pageSize,
  totalCount,
  isLoading,
  onPageChange,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const t = useTranslations("announcementManagement");

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setFilters({
      ...filters,
      searchTerm: value,
    });
  };

  return (
    <div className="w-full px-8 py-2">
      <div className="space-y-4 mt-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-[#222222]">
            {t("title")}
          </h1>
          <button
            onClick={setCreateView}
            className="cursor-pointer bg-[#2463eb] hover:bg-[#1d4ed8] text-white h-[40px] w-[244px] rounded-[10px] gap-5"
          >
            {t("addButtonTitle")}
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="w-full">
            <Searchbar
              triggerType="header"
              color="#ffffff"
              searchTerm={searchTerm}
              onSearchChange={handleSearchChange}
            />
          </div>
          <button
            className="flex items-center rounded-md hover:bg-gray-50 w-[110px] bg-[#eeeeee] h-[35px] justify-center cursor-pointer"
            onClick={() => setIsFilterOpen(true)}
          >
            <Filter className="w-4 h-4" />
            <span className="pl-2">Filter</span>
          </button>
        </div>
      </div>

      <AnnouncementFilterPanel
        isOpen={isFilterOpen}
        onOpenChange={setIsFilterOpen}
        currentFilters={filters}
        onFiltersChange={(updatedFilters) => {
          setFilters(updatedFilters);
        }}
      />

      <div className="mt-4">
        <AnnouncementManagementTable
          isLoading={isLoading}
          setEditView={setEditView}
          setEditAnnouncementId={setEditAnnouncementId}
          onPageChange={onPageChange}
          currentPage={currentPage}
          totalCount={totalCount}
          rowsPerPage={pageSize}
          language={filters.languages}
        />
      </div>
    </div>
  );
};

export default AnnouncementTableViewPage;
