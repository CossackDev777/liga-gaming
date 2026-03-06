import { ANNOUNCEMENT_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
import {
    CustomScriptTableResponse,
    GetCustomScriptParams,
    CustomScriptData,
    CustomScriptRow,
} from '@/types/customScriptTypes';

export async function getCustomScriptTableData({
    page,
    limit,
    tenantId,
}: GetCustomScriptParams): Promise<CustomScriptTableResponse> {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/custom-script?page=${page}&limit=${limit}&tenant_id=${tenantId}`;

    try {
        const res: { records: CustomScriptRow[]; count: number } = await Fetch.get(url);
        return {
            list: res.records,
            total_counts: res.count,
        };
    } catch (error) {
        console.error('Error fetching custom script table data:', error);
        return { list: [], total_counts: 0 };
    }
}

export async function updateCustomScriptConfiguration(
    customScriptId: string,
    body: Partial<CustomScriptData>,
): Promise<void> {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/custom-script/update/${customScriptId}`;

    try {
        const res: { result: void } = await Fetch.patch(url, {
            body: body,
        });
        return res.result;
    } catch (e) {
        console.error('Error updating custom script:', e);
        throw new Error('Failed to update custom script configuration.');
    }
}
