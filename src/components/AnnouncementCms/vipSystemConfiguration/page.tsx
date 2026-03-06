'use client';

import { useState, useEffect, useCallback } from 'react';
import VipSystemTableView from './vipSystemTableView/page';
import { getVipSystems } from '@/data/api/AnnouncementCms/VipSystem/vipSystemTableApi';
import { useDispatch } from 'react-redux';
import CreateVipSystem from './createVipSystem/page';
import EditVipSystem from './editVipSystem/page';
import {
    VipSystemFilterState,
    defaultVipSystemFilterState,
} from '@/components/Sheet/vipSystemConfiguration/vipSystemFilterPanel';
import { GetVipSystemsResponse } from '@/types/vipSystemTypes';
import { setVipSystemConfigurationTable } from '@/lib/store/slices/tableSlices/AnnouncementCms/vipSystemConfigurationSlice';

export default function VipSystemConfigurationPage() {
    const dispatch = useDispatch();
    const [isCreate, setIsCreate] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [editVipSystemId, setEditVipSystemId] = useState<string | null>(null);

    const [filters, setFilters] = useState<VipSystemFilterState>(defaultVipSystemFilterState);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalCount, setTotalCount] = useState(0);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const loadvipsystems = useCallback(
        async ({
            currentPage,
            pageSize,
        }: {
            currentPage: number;
            pageSize: number;
            filters: VipSystemFilterState;
        }) => {
            setIsLoading(true);

            try {
                const res: GetVipSystemsResponse = await getVipSystems({
                    page_name: [],
                    vip_tier: [],
                    page: currentPage,
                    page_size: pageSize,
                });
                setTotalCount(res.total_count);
                dispatch(setVipSystemConfigurationTable(res.results));
            } catch (e) {
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        },
        [dispatch],
    );

    useEffect(() => {
        loadvipsystems({ currentPage, pageSize, filters });
    }, [loadvipsystems, currentPage, pageSize, filters]);

    const handlePageChange = useCallback(
        (newPage: number, newPageSize: number) => {
            if (newPageSize !== pageSize) {
                setPageSize(newPageSize);
                setCurrentPage(1);
            } else {
                setCurrentPage(newPage);
            }
        },
        [pageSize],
    );
    return (
        <div className="w-full">
            {isCreate ? (
                <CreateVipSystem setTableView={() => setIsCreate(false)} />
            ) : isEdit ? (
                <EditVipSystem
                    setTableView={() => setIsEdit(false)}
                    editVipSystemId={editVipSystemId}
                />
            ) : (
                <VipSystemTableView
                    setCreateView={() => setIsCreate(true)}
                    setEditView={() => setIsEdit(true)}
                    setEditVipSystemId={(id: string) => setEditVipSystemId(id)}
                    filters={filters}
                    setFilters={setFilters}
                    currentPage={currentPage}
                    pageSize={pageSize}
                    totalCount={totalCount}
                    isLoading={isLoading}
                    onPageChange={handlePageChange}
                />
            )}
        </div>
    );
}
