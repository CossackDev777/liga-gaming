import {
    GetKycApplicationsParams,
    GetKycApplicationsResponse,
    CreateKycApplicationParams,
    CreateKycApplicationResponse,
    UpdateKycApplicationParams,
} from '@/types/kycManagementTypes';
import { RISK_AND_FRAUD_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
import { ApiError } from '@/lib/api-utils';

export const getKycApplications = async ({
    page = 1,
    page_size = 20,
    user_id,
    user_name,
    user_email,
    user_phone,
    search,
    currency,
    status,
}: GetKycApplicationsParams): Promise<GetKycApplicationsResponse> => {
    const params = new URLSearchParams({
        page: page.toString(),
        page_size: page_size.toString(),
    });

    if (user_id) params.append('user_id', user_id);
    if (user_name) params.append('user_name', user_name);
    if (user_email) params.append('user_email', user_email);
    if (user_phone) params.append('user_phone', user_phone);
    if (search) params.append('search', search);
    if (currency) params.append('currency', currency);
    if (status) params.append('status', status);

    try {
        return await Fetch.get<GetKycApplicationsResponse>(
            `${RISK_AND_FRAUD_API_BASE_URL}/kyc/applications?${params.toString()}`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const userFriendlyErrors: Record<string, string> = {
                INVALID_REQUEST: 'Missing or invalid parameters.',
                PERMISSION_DENIED: 'You do not have permission to view KYC applications.',
            };

            throw new Error(
                userFriendlyErrors[error.code] ||
                    error.message ||
                    'Failed to fetch KYC applications',
            );
        }
        throw error;
    }
};

export const createKycApplication = async (
    params: CreateKycApplicationParams,
): Promise<CreateKycApplicationResponse> => {
    try {
        return await Fetch.post<CreateKycApplicationParams, CreateKycApplicationResponse>(
            `${RISK_AND_FRAUD_API_BASE_URL}/kyc/applications`,
            { body: params },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const userFriendlyErrors: Record<string, string> = {
                INVALID_REQUEST: 'Missing or invalid parameters.',
                DUPLICATE_KYC_APPLICATION: 'A KYC application for this user already exists.',
                PERMISSION_DENIED: 'You do not have permission to create KYC applications.',
            };

            throw new Error(
                userFriendlyErrors[error.code] ||
                    error.message ||
                    'Failed to create KYC application',
            );
        }
        throw error;
    }
};

export const updateKycApplication = async (
    params: UpdateKycApplicationParams,
): Promise<CreateKycApplicationResponse> => {
    try {
        return await Fetch.patch<UpdateKycApplicationParams, CreateKycApplicationResponse>(
            `${RISK_AND_FRAUD_API_BASE_URL}/kyc/applications/${params.kyc_application_id}`,
            { body: params },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const userFriendlyErrors: Record<string, string> = {
                INVALID_REQUEST: 'Missing or invalid parameters.',
                KYC_APPLICATION_NOT_FOUND: 'KYC application not found.',
                PERMISSION_DENIED: 'You do not have permission to update KYC applications.',
            };

            throw new Error(
                userFriendlyErrors[error.code] ||
                    error.message ||
                    'Failed to update KYC application',
            );
        }
        throw error;
    }
};
