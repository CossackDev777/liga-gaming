'use client';

import { useState, useCallback, useEffect } from 'react';
import FixContentTable from '@/components/Tables/AnnouncementCms/CmsManagement/FixContentTable';
import { setFixContentTable } from '@/lib/store/slices/tableSlices/AnnouncementCms/cmsManagement/fixContentSlice';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/lib/store';
import {
    FixContentFilterState,
    defaultFixContentFilterState,
} from '@/components/Sheet/cmsManagement/FixContentFilterPanel';
import { ANNOUNCEMENT_API_BASE_URL } from '@/lib/config';

interface Props {
    searchTerm?: string;
    filters?: FixContentFilterState;
    setEditView: () => void;
    setFixContentId: (id: string) => void;
}

export default function CmsFixContentTab({
    searchTerm = '',
    filters = defaultFixContentFilterState,
    setEditView,
    setFixContentId,
}: Props) {
    const dispatch = useDispatch<AppDispatch>();
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [, setTotalPages] = useState(1);

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== pageSize) {
            setPageSize(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };
    const fetchFixContentData = useCallback(
        async ({
            page = 1,
            pageSize = 10,
            search = '',
            filters,
        }: {
            page: number;
            pageSize: number;
            search: string;
            filters: FixContentFilterState;
        }) => {
            setLoading(true);

            const query = new URLSearchParams({
                page: String(page),
                page_size: String(pageSize),
            });

            if (search) {
                query.append('search', search);
            }

            if (filters?.statuses?.configured) {
                query.append('status', 'configured');
            }
            if (filters?.statuses?.not_configured) {
                query.append('status', 'not_configured');
            }
            if (filters?.types?.popup) {
                query.append('type', 'popup');
            }
            if (filters?.types?.notice) {
                query.append('type', 'notice');
            }

            if (filters?.types?.type4) {
                query.append('type', 'type4');
            }
            if (filters?.languages?.en) {
                query.append('language', 'en');
            }
            if (filters?.languages?.th) {
                query.append('language', 'th');
            }
            if (filters?.languages?.my) {
                query.append('language', 'my');
            }
            if (filters?.searchTerm) {
                query.append('search', filters.searchTerm);
            }
            if (filters?.startDate && filters?.endDate) {
                query.append(
                    'date',
                    filters.startDate.toString() + ' ' + filters.endDate.toString(),
                );
            }

            try {
                const res = await fetch(
                    `${ANNOUNCEMENT_API_BASE_URL}/api/cms/contents/fix-contents?${query.toString()}`,
                    {
                        method: 'GET',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                    },
                );

                if (!res.ok) throw new Error('Failed to fetch fix content data');

                const data = await res.json();
                dispatch(setFixContentTable(data.contents));
                setCurrentPage(data.page);
                setTotalPages(data.total_pages);
                setTotalCount(data.total_count);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        },
        [dispatch],
    );

    useEffect(() => {
        fetchFixContentData({
            page: currentPage,
            pageSize: pageSize,
            search: searchTerm,
            filters: filters,
        });
    }, [currentPage, pageSize, searchTerm, filters, fetchFixContentData]);

    return (
        <FixContentTable
            loading={loading}
            currentPage={currentPage}
            totalCount={totalCount}
            rowsPerPage={pageSize}
            onPageChange={handlePageChange}
            setEditView={() => setEditView()}
            setFixContentId={(id: string) => setFixContentId(id)}
        />
    );
}
