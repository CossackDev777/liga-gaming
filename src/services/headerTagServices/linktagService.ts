import { ANNOUNCEMENT_API_BASE_URL } from '@/lib/config';
import {
    LinkTagRow,
    RawLinkTagItem,
    RawLinkTagApiResponse,
    LinkTagTableResponse,
    GetLinkTagParams,
    CreateLinkTagBody,
    UpdateLinkTagBody,
    RelOption,
    RelTypeOption,
} from '@/types/linktagTypes';
import Fetch from '@/lib/api';

export async function getLinkTagTableData({
    page,
    limit,
}: GetLinkTagParams): Promise<LinkTagTableResponse> {
    const tenantId = 'd1b9b3e0-8b6f-4a3c-8b8a-0b7b6a1e3b5e';
    const url = `${ANNOUNCEMENT_API_BASE_URL}/link-tag/${tenantId}`;

    try {
        const rawData: RawLinkTagApiResponse = await Fetch.get(url);

        const records = rawData.result?.records ?? [];

        const mappedList: LinkTagRow[] = records.map((item) => ({
            linkTagId: item.linkTagId,
            rel: item.rel,
            type: item.type,
            href: item.href,
        }));

        const startIndex = (page - 1) * limit;
        const paginated = mappedList.slice(startIndex, startIndex + limit);

        return {
            list: paginated,
            total_count: rawData.result?.total_counts ?? mappedList.length,
        };
    } catch (error) {
        console.error('API Error fetching link tag data:', error);
        throw new Error('Could not retrieve link tag configuration.');
    }
}

// CREATE a link tag
export async function createLinkTagConfiguration(body: CreateLinkTagBody): Promise<RawLinkTagItem> {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/link-tag`;

    try {
        const rawData: { result: RawLinkTagItem; message: string } = await Fetch.post(url, {
            body: body,
        });
        return rawData.result;
    } catch (error) {
        console.error('API Error creating link tag:', error);
        throw new Error('Could not create link tag configuration.');
    }
}

// UPDATE a link tag
export async function updateLinkTagConfiguration(
    linkTagId: string,
    body: UpdateLinkTagBody,
): Promise<RawLinkTagItem> {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/link-tag/${linkTagId}`;

    try {
        const rawData: { result: RawLinkTagItem; message: string } = await Fetch.patch(url, {
            body: body,
        });

        return rawData.result;
    } catch (error) {
        console.error(`API Error updating link tag ${linkTagId}:`, error);
        throw new Error('Could not update link tag configuration.');
    }
}

// DELETE a link tag
export async function deleteLinkTagConfiguration(linkTagId: string): Promise<void> {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/link-tag/${linkTagId}`;

    try {
        return await Fetch.delete(url);
    } catch (error) {
        console.error(`API Error deleting link tag ${linkTagId}:`, error);
        throw new Error('Could not delete link tag configuration.');
    }
}

// GET rel options
export async function getLinkTagRelOptions(): Promise<RelOption[]> {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/link-tag/rel`;

    try {
        const rawData: { result: RelOption[]; message: string } = await Fetch.get(url);
        return rawData.result;
    } catch (error) {
        console.error("API Error fetching Link Tag 'rel' options:", error);
        throw new Error("Could not retrieve Link Tag 'rel' options.");
    }
}

// GET type options based on rel
export async function getLinkTagTypeOptions(rel: string): Promise<RelTypeOption[]> {
    if (!rel) return [];

    const url = `${ANNOUNCEMENT_API_BASE_URL}/link-tag/type?rel=${encodeURIComponent(rel)}`;

    try {
        const rawData: { result: RelTypeOption[]; message: string } = await Fetch.get(url);

        // Remove duplicates
        const uniqueTypes = rawData.result.filter(
            (v, i, a) => a.findIndex((x) => x.subref_value === v.subref_value) === i,
        );

        return uniqueTypes;
    } catch (error) {
        console.error(`API Error fetching Link Tag 'type' options for rel=${rel}:`, error);
        throw new Error(`Could not retrieve Link Tag 'type' options for rel=${rel}.`);
    }
}
