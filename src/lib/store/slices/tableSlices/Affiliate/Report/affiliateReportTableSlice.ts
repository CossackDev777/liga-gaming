import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AffiliateReportType } from '@/types/affiliateReportType';

const initialValue: AffiliateReportType = {
    year: 2025,
    month: 'Oct',
    currency: 'USD',
    revenue_amount: '0.00',
};

const initialState: Record<string, AffiliateReportType[]> = {
    AffiliateReports: [initialValue],
};

const affiliateReportTableSlice = createSlice({
    name: 'affiliateReportTable',
    initialState,
    reducers: {
        setAffiliateReportTable(state, action: PayloadAction<AffiliateReportType[]>) {
            state.AffiliateReports = action.payload;
        },
    },
});

export const { setAffiliateReportTable } = affiliateReportTableSlice.actions;

export default affiliateReportTableSlice.reducer;
