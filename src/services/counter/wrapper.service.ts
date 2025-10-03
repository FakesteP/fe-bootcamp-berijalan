'use client'

import {
  ICreateCounterRequest,
  IUpdateCounterRequest,
  ICounterResponse,
} from '@/interfaces/services/counter.interface'
import { useMutation, useQuery } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  apiGetCounters,
  apiGetCounterById,
  apiCreateCounter,
  apiUpdateCounter,
  apiDeleteCounter,
  apiResetCounterQueue,
} from './api.service'

/* ==============================
   Query Keys
============================== */
const COUNTER_KEYS = {
  all: ['counters'] as const,
  detail: (id: number) => ['counters', id] as const,
}

/* ==============================
   Queries
============================== */
export const useGetCounters = () => {
  return useQuery({
    queryKey: COUNTER_KEYS.all,
    queryFn: () => apiGetCounters(),
    refetchInterval: 30000,
    refetchOnWindowFocus: false,
  })
}

export const useGetCounterById = (id: number) => {
  return useQuery({
    queryKey: COUNTER_KEYS.detail(id),
    queryFn: () => apiGetCounterById(id),
    enabled: !!id,
    refetchInterval: 30000,
    refetchOnWindowFocus: false,
  })
}

/* ==============================
   Mutations
============================== */
export const useCreateCounter = () => {
  return useMutation({
    mutationFn: (data: ICreateCounterRequest) => apiCreateCounter(data),
    onSuccess: response => {
      const toastId = toast.loading('Memproses permintaan...', { duration: 5000 })
      if (response?.error) {
        toast.error(response.error.message || 'Gagal membuat counter', { id: toastId })
        return
      }
      if (response?.status === true) {
        toast.success('Counter berhasil dibuat', { id: toastId })
      } else {
        toast.error(response?.message || 'Gagal membuat counter', { id: toastId })
      }
    },
    onError: error => {
      toast.error(error?.message || 'Gagal membuat counter')
    },
  })
}

export const useUpdateCounter = () => {
  return useMutation({
    mutationFn: (data: IUpdateCounterRequest) => apiUpdateCounter(data),
    onSuccess: response => {
      const toastId = toast.loading('Memproses permintaan...', { duration: 5000 })
      if (response?.error) {
        toast.error(response.error.message || 'Gagal memperbarui counter', { id: toastId })
        return
      }
      if (response?.status === true) {
        toast.success('Counter berhasil diperbarui', { id: toastId })
      } else {
        toast.error(response?.message || 'Gagal memperbarui counter', { id: toastId })
      }
    },
    onError: error => {
      toast.error(error?.message || 'Gagal memperbarui counter')
    },
  })
}

export const useDeleteCounter = () => {
  return useMutation({
    mutationFn: (id: number) => apiDeleteCounter(id),
    onSuccess: response => {
      const toastId = toast.loading('Memproses permintaan...', { duration: 5000 })
      if (response?.error) {
        toast.error(response.error.message || 'Gagal menghapus counter', { id: toastId })
        return
      }
      if (response?.status === true) {
        toast.success('Counter berhasil dihapus', { id: toastId })
      } else {
        toast.error(response?.message || 'Gagal menghapus counter', { id: toastId })
      }
    },
    onError: error => {
      toast.error(error?.message || 'Gagal menghapus counter')
    },
  })
}

export const useResetCounterQueue = () => {
  return useMutation({
    mutationFn: (id: number) => apiResetCounterQueue(id),
    onSuccess: response => {
      const toastId = toast.loading('Memproses permintaan...', { duration: 5000 })
      if (response?.error) {
        toast.error(response.error.message || 'Gagal mereset antrian counter', { id: toastId })
        return
      }
      if (response?.status === true) {
        toast.success('Antrian counter berhasil direset', { id: toastId })
      } else {
        toast.error(response?.message || 'Gagal mereset antrian counter', { id: toastId })
      }
    },
    onError: error => {
      toast.error(error?.message || 'Gagal mereset antrian counter')
    },
  })
}
