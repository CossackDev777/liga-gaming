import { User } from '@/data/mock/User/userTableData';
import { USER_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
import { ApiError } from '@/lib/api-utils';

export interface FetchUsersParams {
    page?: number;
    pageSize?: number;
    search?: string;
    status?: string;
    role?: string;
    riskLevel?: string;
    referred?: string;
    currency?: string;
    registrationTimeFrom?: string;
    lastLoginTimeFrom?: string;
    sort?: string;
    order?: string;
}

export interface UsersResponse {
    users: User[];
    total_count: number;
    page: number;
    pageSize: number;
    total_pages: number;
}

export interface CreateUserData {
    username: string;
    email: string;
    password?: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
    country?: string;
    currency?: string;
    status?: string;
    role?: string;
    risk_level?: string;
    referred_by?: string;
    kyc_status?: string;
    [key: string]: unknown;
}

export interface UpdateUserData {
    username?: string;
    email?: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
    country?: string;
    currency?: string;
    status?: string;
    role?: string;
    risk_level?: string;
    kyc_status?: string;
    is_active?: boolean;
    [key: string]: unknown;
}

export async function fetchUsers(params: FetchUsersParams): Promise<UsersResponse> {
    const {
        page = 1,
        pageSize = 10,
        search,
        status,
        currency,
        riskLevel,
        referred,
        registrationTimeFrom,
        lastLoginTimeFrom,
        sort,
        order,
    } = params;

    const searchParams = new URLSearchParams({
        page: page.toString(),
        page_size: pageSize.toString(),
    });

    if (search && search.trim()) searchParams.append('search', search.trim());
    if (status) searchParams.append('status', status);
    if (currency) searchParams.append('currency', currency);
    if (riskLevel) searchParams.append('riskLevel', riskLevel);
    if (referred) searchParams.append('referred', referred);
    if (registrationTimeFrom) searchParams.append('registrationTimeFrom', registrationTimeFrom);
    if (lastLoginTimeFrom) searchParams.append('lastLoginTimeFrom', lastLoginTimeFrom);
    if (sort) searchParams.append('sort', sort);
    if (order) searchParams.append('order', order);

    try {
        return await Fetch.get<UsersResponse>(
            `${USER_API_BASE_URL}/members?${searchParams.toString()}`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to fetch user list';
            throw new Error(errorMessage);
        }
        throw error;
    }
}

export async function fetchUserById(userId: string): Promise<User> {
    try {
        return await Fetch.get<User>(`${USER_API_BASE_URL}/members/${userId}`);
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage = error.details?.message || error.message || 'Failed to fetch user';
            throw new Error(errorMessage);
        }
        throw error;
    }
}

export async function createUser(userData: CreateUserData): Promise<User> {
    try {
        return await Fetch.post<CreateUserData, User>(`${USER_API_BASE_URL}/members`, {
            body: userData,
        });
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage = error.details?.message || error.message || 'Failed to create user';
            throw new Error(errorMessage);
        }
        throw error;
    }
}

export async function updateUser(userId: string, userData: UpdateUserData): Promise<User> {
    try {
        return await Fetch.patch(`${USER_API_BASE_URL}/members/${userId}`, { body: userData });
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage = error.details?.message || error.message || 'Failed to update user';
            throw new Error(errorMessage);
        }
        throw error;
    }
}

export async function deleteUser(userId: string): Promise<void> {
    return await Fetch.delete(`${USER_API_BASE_URL}/members/${userId}`);
}
