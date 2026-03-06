'use client';

import { FC } from 'react';
import AffiliateReportTable from '@/components/Tables/AffiliateReport/AffiliateReportTable';

interface Props {
    currentPage: number;
    pageSize: number;
    totalCount: number;
    isLoading: boolean;
    onPageChange: (newPage: number, newPageSize: number) => void;
}

const AffiliateReportTableView: FC<Props> = ({
    currentPage,
    pageSize,
    totalCount,
    isLoading,
    onPageChange,
}) => {
    return (
        <div className="flex w-full min-w-[340px] flex-col rounded-xl bg-white p-5 shadow-md">
            <div className="mb-5 flex gap-3">
                <button
                    type="button"
                    className={`pb-2 text-lg font-medium text-gray-600 transition-colors hover:text-gray-800`}
                >
                    My revenue
                    <div className="mt-1 h-[3px] w-full rounded bg-blue-600"></div>
                </button>
            </div>
            <div>
                <AffiliateReportTable
                    loading={isLoading}
                    currentPage={currentPage}
                    totalCount={totalCount}
                    rowsPerPage={pageSize}
                    onPageChange={onPageChange}
                />
            </div>
        </div>
    );
};

export default AffiliateReportTableView;
