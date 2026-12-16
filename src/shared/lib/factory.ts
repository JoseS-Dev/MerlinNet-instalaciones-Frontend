import { fetchWithToken } from "./function";
import type { PaginationParams } from "../types";
import { buildQuery } from "../config/common";

export interface CrudServicceOptions {
    updateMethod?: "PATCH" | "PUT";
    fetchOptions?: Parameters<typeof fetchWithToken>[1];
}

export function createCrudService<
    TEntity,
    TCreate = Partial<TEntity>,
    TUpdate = Partial<TEntity>,
    TListParams extends object = PaginationParams,
>(basePath: string, options: CrudServicceOptions = {}) {
    const { updateMethod = "PATCH", fetchOptions } = options;
    const cleanBasePath = basePath.replace(/\/$/, ""); // Remove trailing slash if present
    const serializeBody = (data: unknown) =>
        data instanceof FormData ? data : JSON.stringify(data);

    const getAll = async (params?: TListParams, signal?: AbortSignal) => {
        const queryString = params
            ? buildQuery(params as Parameters<typeof buildQuery>[0])
            : "";
        return fetchWithToken(`${cleanBasePath}${queryString}`, {
            ...fetchOptions,
            method: "GET",
            signal,
        });
    }

    const getById = async (id: number | string, signal?: AbortSignal) => {
        return fetchWithToken(`${cleanBasePath}/${encodeURIComponent(String(id))}`, {
            ...fetchOptions,
            method: "GET",
            signal,
        });
    }

    const create = async (data: TCreate) => {
        return fetchWithToken(cleanBasePath, {
            ...fetchOptions,
            method: "POST",
            body: serializeBody(data),
        });
    }

    const update = async (id: number | string, data: TUpdate) => {
        return fetchWithToken(`${cleanBasePath}/${encodeURIComponent(String(id))}`, {
            ...fetchOptions,
            method: updateMethod,
            body: serializeBody(data),
        });
    }

    const remove = async (id: number | string) => {
        return fetchWithToken(`${cleanBasePath}/${encodeURIComponent(String(id))}`, {
            ...fetchOptions,
            method: "DELETE",
        });
    }

    return {
        getAll,
        getById,
        create,
        update,
        remove,
    }
}