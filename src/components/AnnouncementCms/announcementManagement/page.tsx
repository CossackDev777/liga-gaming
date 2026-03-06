import { useState, useEffect, useCallback } from 'react';
import AnnouncementTableViewPage from '@/components/AnnouncementCms/announcementManagement/announcementTableView/page';
import CreateAnnouncement from '@/components/AnnouncementCms/announcementManagement/createAnnouncement/page';
import {
    AnnouncementFilterState,
    defaultAnnouncementFilterState,
} from '@/components/Sheet/announcementManagement/announcementFilterPanel';
import {
    AnnouncementStatusType,
    AnnouncementTypeKey,
    AnnouncementScopeKey,
    AnnouncementPositionKey,
    AnnouncementLanguageKey,
    GetAnnouncementsResponse,
} from '@/types/announcementTypes';
import { getAnnouncements } from '@/data/api/AnnouncementCms/Announcement/announcementTableApi';
import { useDispatch } from 'react-redux';
import { setAnnouncementManagementTable } from '@/lib/store/slices/tableSlices/AnnouncementCms/announcementManagementSlice';
import EditAnnouncement from '@/components/AnnouncementCms/announcementManagement/editAnnouncement/page';

export default function AnnouncementManagement() {
    const dispatch = useDispatch();
    const [isCreate, setIsCreate] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [editAnnouncementId, setEditAnnouncementId] = useState<string | null>(null);

    const [filters, setFilters] = useState<AnnouncementFilterState>(defaultAnnouncementFilterState);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalCount, setTotalCount] = useState(0);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const loadAnnouncements = useCallback(
        async ({
            currentPage,
            pageSize,
            filters,
        }: {
            currentPage: number;
            pageSize: number;
            filters: AnnouncementFilterState;
        }) => {
            setIsLoading(true);

            const handledStatuses = (
                Object.keys(filters.statuses) as AnnouncementStatusType[]
            ).filter((status) => filters.statuses[status]);
            const handledTypes = (Object.keys(filters.types) as AnnouncementTypeKey[]).filter(
                (type) => filters.types[type],
            );
            const handledScopes = (Object.keys(filters.scopes) as AnnouncementScopeKey[]).filter(
                (scope) => filters.scopes[scope],
            );
            const handledPositions = (
                Object.keys(filters.positions) as AnnouncementPositionKey[]
            ).filter((pos) => filters.positions[pos]);
            const handledLanguages = (
                Object.keys(filters.languages) as AnnouncementLanguageKey[]
            ).filter((lang) => filters.languages[lang]);

            try {
                const res: GetAnnouncementsResponse = await getAnnouncements({
                    page: currentPage,
                    page_size: pageSize,
                    statuses: handledStatuses,
                    end_date: filters.endDate,
                    start_date: filters.startDate,
                    types: handledTypes,
                    scopes: handledScopes,
                    positions: handledPositions,
                    languages: handledLanguages,
                });

                setTotalCount(res.total_count);
                dispatch(setAnnouncementManagementTable(res.announcements));
            } catch (e) {
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        },
        [dispatch],
    );

    useEffect(() => {
        loadAnnouncements({ currentPage, pageSize, filters });
    }, [loadAnnouncements, currentPage, pageSize, filters]);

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
                <CreateAnnouncement setTableView={() => setIsCreate(false)} />
            ) : isEdit ? (
                <EditAnnouncement
                    setTableView={() => setIsEdit(false)}
                    editAnnouncementId={editAnnouncementId}
                />
            ) : (
                <AnnouncementTableViewPage
                    setCreateView={() => setIsCreate(true)}
                    setEditView={() => setIsEdit(true)}
                    setEditAnnouncementId={(id: string) => setEditAnnouncementId(id)}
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
