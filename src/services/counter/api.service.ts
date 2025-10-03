"use server";

import { satellite } from "@/config/api.config";
import { APIBaseResponse } from "@/interfaces/api.interface";
import {
  ICounter,
  ICounterResponse,
  ICreateCounterRequest,
  IUpdateCounterRequest,
} from "@/interfaces/services/counter.interface";
import { errorMessage } from "@/utils/error.util";

const API_BASE_PATH = "/api/v1/counters";

/**
 * Ambil seluruh data counter aktif/tidak aktif
 */
export const apiGetCounters = async () => {
  try {
    const res = await satellite.get<APIBaseResponse<ICounterResponse[]>>(
      `${API_BASE_PATH}`
    );
    return res.data;
  } catch (e) {
    return errorMessage<ICounterResponse[]>(e);
  }
};

/**
 * Ambil detail counter berdasarkan ID
 */
export const apiGetCounterById = async (id: number) => {
  try {
    const res = await satellite.get<APIBaseResponse<ICounterResponse>>(
      `${API_BASE_PATH}/${id}`
    );
    return res.data;
  } catch (e) {
    return errorMessage<ICounterResponse>(e);
  }
};

/**
 * Buat counter baru
 */
export const apiCreateCounter = async (data: ICreateCounterRequest) => {
  try {
    const res = await satellite.post<APIBaseResponse<ICounterResponse>>(
      `${API_BASE_PATH}`,
      data
    );
    return res.data;
  } catch (e) {
    return errorMessage<ICounterResponse>(e);
  }
};

/**
 * Update counter berdasarkan ID
 */
export const apiUpdateCounter = async (data: IUpdateCounterRequest) => {
  try {
    if (!data.id) throw new Error("Counter ID is required for update");

    const { id, ...payload } = data;

    const res = await satellite.put<APIBaseResponse<ICounterResponse>>(
      `${API_BASE_PATH}/${id}`,
      payload
    );

    return res.data;
  } catch (e) {
    return errorMessage<ICounterResponse>(e);
  }
};

/**
 * Hapus counter (soft delete atau sesuai API)
 */
export const apiDeleteCounter = async (id: number) => {
  try {
    const res = await satellite.delete<APIBaseResponse<{ success: boolean }>>(
      `${API_BASE_PATH}/${id}`
    );
    return res.data;
  } catch (e) {
    return errorMessage<{ success: boolean }>(e);
  }
};

/**
 * Reset current queue counter ke 0 (opsional jika API menyediakan endpoint)
 */
export const apiResetCounterQueue = async (id: number) => {
  try {
    const res = await satellite.post<APIBaseResponse<{ success: boolean }>>(
      `${API_BASE_PATH}/${id}/reset-queue`
    );
    return res.data;
  } catch (e) {
    return errorMessage<{ success: boolean }>(e);
  }
};
