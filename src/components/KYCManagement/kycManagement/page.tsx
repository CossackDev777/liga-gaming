import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';

import KycTableView from '@/components/KYCManagement/kycTableView/page';
import { RootState } from '@/lib/store';
import { openModal } from '@/lib/store/slices/modalSlices/RiskFraud/kycModalSlice';

const KYCManagement = () => {
    const dispatch = useDispatch();
    const { refreshTrigger } = useSelector((state: RootState) => state.kycModal);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        setRefreshKey((prev) => prev + 1);
    }, [refreshTrigger]);

    const handleCreateNew = () => {
        dispatch(openModal());
    };

    return (
        <div className="w-full">
            <KycTableView key={refreshKey} onCreateNew={handleCreateNew} />
        </div>
    );
};

export default KYCManagement;
