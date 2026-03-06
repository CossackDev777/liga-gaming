import FilterWrapper from '../FilterWrapper';
import { DropdownFilter } from '../FilterComponents';
import { DailyGGRReportFilterState } from '@/data/mock/Reports/dailyGGRReportMockData';

interface DailyGGRReportFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: DailyGGRReportFilterState) => void;
    filters: DailyGGRReportFilterState;
    tenantId?: string;
}

export const defaultGGRReportFilterState: DailyGGRReportFilterState = {
    gameCategory: '',
    startDate: 0,
    endDate: 0,
};

export default function DailyGGRReportFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    filters,
}: DailyGGRReportFilterPanelProps) {
    const handleInputChange = (key: string, value?: string) => {
        const updated = {
            ...filters,
            [key]: value || undefined,
        };
        onFiltersChange(updated);
    };

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            defaultFilters={defaultGGRReportFilterState}
            currentFilters={filters}
            title="Report Filter"
            subtitle=""
        >
            <DropdownFilter
                title="Game Category"
                options={[]}
                onChange={(value?: string) => handleInputChange('gameCategory', value)}
                selectedValue={filters.gameCategory}
                placeholder="Select a category"
            />
        </FilterWrapper>
    );
}
