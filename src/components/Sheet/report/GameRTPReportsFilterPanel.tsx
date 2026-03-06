import { GamePerformanceFilterState } from '@/data/mock/Reports/tenantGamePerformanceMockData';
import FilterWrapper from '../FilterWrapper';
import { DropdownFilter } from '../FilterComponents';

interface RTPReportsFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: GamePerformanceFilterState) => void;
    filters: GamePerformanceFilterState;
    tenantId?: string;
}

export const defaultRTPReportsFilterState: GamePerformanceFilterState = {
    gameName: '',
    gameCategory: '',
    providerName: '',
    startDate: 0,
    endDate: 0,
};

export default function GameRTPReportsFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    filters,
}: RTPReportsFilterPanelProps) {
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
            defaultFilters={defaultRTPReportsFilterState}
            currentFilters={filters}
            title="Game RTP and Provider Performance Filter"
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
