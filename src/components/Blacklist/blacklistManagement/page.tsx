import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';

import BlacklistTableView from '@/components/Blacklist/blacklistTableView/page';
import { Blacklist } from '@/types/blacklistManagementTypes';
import { RootState } from '@/lib/store';
import {
    openModal,
    setMode,
    setBlacklistData,
} from '@/lib/store/slices/modalSlices/RiskFraud/blacklistModalSlice';

const BlacklistManagement = () => {
    const dispatch = useDispatch();
    const { refreshTrigger } = useSelector((state: RootState) => state.blacklistModal);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        setRefreshKey((prev) => prev + 1);
    }, [refreshTrigger]);

    const handleCreateNew = () => {
        dispatch(setMode('add'));
        dispatch(setBlacklistData(null));
        dispatch(openModal());
    };

    const handleEdit = (blacklist: Blacklist) => {
        dispatch(setMode('edit'));
        dispatch(setBlacklistData(blacklist));
        dispatch(openModal());
    };

    return (
        <div className="w-full">
            <BlacklistTableView
                key={refreshKey}
                onCreateNew={handleCreateNew}
                onEdit={handleEdit}
            />
        </div>
    );
};

export default BlacklistManagement;
