import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { DomainTabledata, DomainManagementTableDataInterface } from '@/types/domainTypes';

const initialValue: DomainTabledata = {
    domain_id: '',
    domain: '',
    type: '',
    code: '',
    redirect: '',
    countries: [''],
    ns1: '',
    ns2: '',
    status: 'inactive',
};

const initialState: DomainManagementTableDataInterface = {
    domains: [initialValue],
};

const domainManagementTableSlice = createSlice({
    name: 'domainManagementTable',
    initialState,
    reducers: {
        setDomainManagementTable(state, action: PayloadAction<DomainTabledata[]>) {
            state.domains = action.payload;
        },
        addDomain(state, action) {
            state.domains.push(action.payload);
        },
        deleteDomain(
            state,
            action: PayloadAction<string>, // Pass the domain id
        ) {
            state.domains = state.domains.filter(
                (domain_id) => domain_id.domain_id !== action.payload,
            );
        },
        editDomain(state, action) {
            const index = state.domains.findIndex(
                (domain) => domain.domain_id === action.payload.domain_id,
            );
            if (index !== -1) {
                state.domains[index].status = action.payload.status;
            }
        },
    },
});

export const { setDomainManagementTable, addDomain, deleteDomain, editDomain } =
    domainManagementTableSlice.actions;

export default domainManagementTableSlice.reducer;
