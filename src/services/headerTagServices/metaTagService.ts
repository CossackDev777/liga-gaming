import { ANNOUNCEMENT_API_BASE_URL } from '@/lib/config';
import {
    MetatagTableResponse,
    GetMetatagParams,
    RawMetatagItem,
    RawMetatagApiResponse,
    UpdateMetatagBody,
    CreateMetatagBody,
} from '@/types/metaTagType';
import Fetch from '@/lib/api';

export async function getMetatagTableData({
    page,
    limit,
}: GetMetatagParams): Promise<MetatagTableResponse> {
    const tenantId = 'd1b9b3e0-8b6f-4a3c-8b8a-0b7b6a1e3b5e';

    const queryParams = new URLSearchParams({
        tenant_id: tenantId,
        page: page.toString(),
        limit: limit.toString(),
    });

    const url = `${ANNOUNCEMENT_API_BASE_URL}/meta-tag?${queryParams.toString()}`;

    try {
        const rawData: RawMetatagApiResponse = await Fetch.get(url);

        const mappedList = rawData.result.records.map((item) => ({
            meta_tag_id: item.meta_tag_id,
            name: item.name,
            content: item.content,
        }));

        return {
            list: mappedList,
            total_counts: rawData.result.total_counts,
        };
    } catch (error) {
        console.error('API Error fetching metatag data:', error);
        throw new Error('Could not retrieve meta tag configuration.');
    }
}

export async function updateMetatagConfiguration(
    metaTagId: string,
    body: UpdateMetatagBody,
): Promise<RawMetatagItem> {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/meta-tag/${metaTagId}`;

    try {
        const rawData: { result: RawMetatagItem } = await Fetch.patch(url, {
            body: body,
        });
        return rawData.result;
    } catch (error) {
        console.error('API Error updating metatag data:', error);
        throw new Error('Could not update meta tag configuration.');
    }
}

export async function createMetatagConfiguration(body: CreateMetatagBody): Promise<RawMetatagItem> {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/meta-tag`;

    try {
        const rawData: { result: RawMetatagItem; message: string } = await Fetch.post(url, {
            body: body,
        });
        return rawData.result;
    } catch (error) {
        console.error('API Error creating metatag:', error);
        throw new Error('Could not create meta tag configuration.');
    }
}

export async function deleteMetatagConfiguration(metaTagId: string): Promise<void> {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/meta-tag/${metaTagId}`;

    try {
        await Fetch.delete(url);
        console.log(`Meta tag ${metaTagId} deleted successfully.`);
    } catch (error) {
        console.error('API Error deleting metatag:', error);
        throw new Error('Could not delete meta tag configuration.');
    }
}
