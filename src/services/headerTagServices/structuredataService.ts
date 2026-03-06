import { ANNOUNCEMENT_API_BASE_URL } from '@/lib/config';
import { getAccessToken } from '@/utils/authStorage';
import {
    StructureDataRow,
    RawStructureDataItem,
    StructureDataTableResponse,
    GetStructureDataParams,
    CreateStructureDataBody,
    UpdateStructureDataBody,
} from '@/types/structureDataTypes';
import Fetch from '@/lib/api';

export async function getStructureDataTableData({
    page,
    limit,
}: GetStructureDataParams): Promise<StructureDataTableResponse> {
    const tenantId = 'd1b9b3e0-8b6f-4a3c-8b8a-0b7b6a1e3b5e';

    const url = `${ANNOUNCEMENT_API_BASE_URL}/structured-data/list/${tenantId}`;
    const params = new URLSearchParams({
        limit: limit.toString(),
        page: page.toString(),
    });

    const fullUrl = `${url}?${params.toString()}`;
    console.log('Fetching URL:', fullUrl);

    try {
        const token = getAccessToken();
        console.log('Access Token:', token);

        const rawData: { records: RawStructureDataItem[]; counts: number } =
            await Fetch.get(fullUrl);
        const records = rawData.records ?? [];

        const mappedList: StructureDataRow[] = records.map((item: RawStructureDataItem) => ({
            structureDataId: item.dataId,
            context: item.context,
            type: item.type,
            name: item.name,
            url: item.url,
        }));

        return {
            list: mappedList,
            total_count: rawData.counts ?? mappedList.length,
        };
    } catch (error) {
        console.error('API Error fetching structure data:', error);
        throw new Error('Could not retrieve structure data configuration.');
    }
}

export async function createStructureDataConfiguration(
    body: CreateStructureDataBody,
): Promise<RawStructureDataItem> {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/structured-data/create-data`;

    try {
        const rawData: { result: RawStructureDataItem; message: string } = await Fetch.post(url, {
            body: body,
        });
        return rawData.result;
    } catch (error) {
        console.error('API Error creating structure data:', error);
        throw new Error('Could not create structure data configuration.');
    }
}

export async function updateStructureDataConfiguration(
    dataId: string,
    body: UpdateStructureDataBody,
): Promise<RawStructureDataItem> {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/structured-data/update/${dataId}`;

    try {
        const rawData: { result: RawStructureDataItem; message: string } = await Fetch.patch(url, {
            body: body,
        });

        return rawData.result;
    } catch (error) {
        console.error(`API Error updating structure data ${dataId}:`, error);
        throw new Error('Could not update structure data configuration.');
    }
}

export async function deleteStructureDataConfiguration(dataId: string): Promise<void> {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/structured-data/delete/${dataId}`;

    try {
        return await Fetch.delete(url);
    } catch (error) {
        console.error(`API Error deleting structure data ${dataId}:`, error);
        throw new Error('Could not delete structure data configuration.');
    }
}
