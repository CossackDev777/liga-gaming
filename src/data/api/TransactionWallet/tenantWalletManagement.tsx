import {
    GetWalletTenantBalancesRequest,
    GetWalletTenantBalancesResponse,
    GetWalletBalanceResponse,
} from '@/types/tenantWalletTypes';
import { WALLET_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';

export const fetchTenantWalletData = async (
    query: GetWalletTenantBalancesRequest = {},
): Promise<GetWalletTenantBalancesResponse> => {
    const params = new URLSearchParams();

    if (query.include_children !== undefined) {
        params.append('include_children', String(query.include_children));
    }
    if (query.convert_to) {
        params.append('convert_to', query.convert_to);
    }

    return Fetch.get<GetWalletTenantBalancesResponse>(
        `${WALLET_API_BASE_URL}/wallet${params.size ? `?${params.toString()}` : ''}`,
    );
};

export const getWalletBalance = async (
    convert_to?: string,
    include_children?: boolean,
): Promise<GetWalletBalanceResponse> => {
    const params = new URLSearchParams();

    if (include_children !== undefined) {
        params.append('include_children', String(include_children));
    }
    if (convert_to) {
        params.append('convert_to', convert_to);
    }

    return Fetch.get<GetWalletBalanceResponse>(
        `${WALLET_API_BASE_URL}/wallet/tenant/balances${params.size ? `?${params.toString()}` : ''}`,
    );
};
