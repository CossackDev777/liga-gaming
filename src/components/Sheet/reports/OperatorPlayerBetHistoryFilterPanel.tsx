import { OperatorPlayerBetHistoryFilters } from '@/components/Reports/operatorPlayerBetHistory/components/Filters';
import { DateTimeRangeFilter } from '../FilterComponents';
import FilterWrapper from '../FilterWrapper';

interface OperatorPlayerBetHistoryFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: OperatorPlayerBetHistoryFilters) => void;
    filters: OperatorPlayerBetHistoryFilters;
}

export const defaultOperatorPlayerBetHistoryFilterState: OperatorPlayerBetHistoryFilters = {
    startDate: undefined,
    endDate: undefined,
    playerName: undefined,
    betId: undefined,
};

export default function OperatorPlayerBetHistoryFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    filters,
}: OperatorPlayerBetHistoryFilterPanelProps) {
    const handleInputChange = (
        key: keyof OperatorPlayerBetHistoryFilters,
        value?: string | number,
    ) => {
        const updated = {
            ...filters,
            [key]: value === '' ? undefined : value,
        };
        onFiltersChange(updated);
    };

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            defaultFilters={defaultOperatorPlayerBetHistoryFilterState}
            currentFilters={filters}
            title="Operator Player Bet History Filter"
            hideSearch
        >
            <DateTimeRangeFilter
                label="Date Range"
                from={filters.startDate ? new Date(filters.startDate) : undefined}
                to={filters.endDate ? new Date(filters.endDate) : undefined}
                onChange={(from, to) => {
                    onFiltersChange({
                        ...filters,
                        startDate: from ? from.toISOString() : undefined,
                        endDate: to ? to.toISOString() : undefined,
                    });
                }}
            />

            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Player Name</label>
                <input
                    type="text"
                    value={filters.playerName || ''}
                    onChange={(e) => handleInputChange('playerName', e.target.value)}
                    placeholder="Enter Player Name"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                />
            </div>
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Bet Transaction ID</label>
                <input
                    type="text"
                    value={filters.betId || ''}
                    onChange={(e) => handleInputChange('betId', e.target.value)}
                    placeholder="Enter Bet Transaction ID"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                />
            </div>
        </FilterWrapper>
    );
}
