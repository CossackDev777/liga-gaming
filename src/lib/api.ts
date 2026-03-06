import { getApiHeaders, handleApiResponse } from '@/lib/api-utils';

interface FetchOptions<TBody = unknown> extends Omit<RequestInit, 'body' | 'method'> {
    body?: TBody;
    isFormData?: boolean;
}

interface ThunkAPI {
    signal: AbortSignal;
}

class Fetch {
    static get<TResponse = unknown>(
        path: string,
        options?: FetchOptions,
        thunkApi?: ThunkAPI,
    ): Promise<TResponse> {
        return Fetch.fetch<TResponse>(path, { method: 'GET', ...options, thunkApi });
    }

    static post<TBody = unknown, TResponse = unknown>(
        path: string,
        options?: FetchOptions<TBody>,
    ): Promise<TResponse> {
        return Fetch.fetch<TResponse>(path, { method: 'POST', ...options });
    }

    static put<TBody = unknown, TResponse = unknown>(
        path: string,
        options?: FetchOptions<TBody>,
    ): Promise<TResponse> {
        return Fetch.fetch<TResponse>(path, { method: 'PUT', ...options });
    }

    static patch<TBody = unknown, TResponse = unknown>(
        path: string,
        options?: FetchOptions<TBody>,
    ): Promise<TResponse> {
        return Fetch.fetch<TResponse>(path, { method: 'PATCH', ...options });
    }

    static delete<TResponse = unknown>(path: string, options?: FetchOptions): Promise<TResponse> {
        return Fetch.fetch<TResponse>(path, { method: 'DELETE', ...options });
    }

    private static async fetch<TResponse>(
        path: string,
        {
            body,
            thunkApi,
            isFormData,
            method,
            headers: customHeaders,
            ...restOptions
        }: FetchOptions & { method: string; thunkApi?: ThunkAPI },
    ): Promise<TResponse> {
        const requestOptions: RequestInit = {
            ...restOptions,
            method,
            headers: await getApiHeaders(customHeaders),
        };

        if (body !== undefined) {
            requestOptions.body = isFormData ? (body as BodyInit) : JSON.stringify(body);
        }

        if (isFormData && requestOptions.headers) {
            const headers = requestOptions.headers as Record<string, string>;
            delete headers['Content-Type'];
        }

        if (thunkApi) {
            requestOptions.signal = thunkApi.signal;
        }

        const response = await fetch(path, requestOptions);
        return handleApiResponse<TResponse>(response);
    }
}

export default Fetch;
