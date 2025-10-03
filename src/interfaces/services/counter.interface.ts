export interface ICounter {
  id: number;
  name: string;
  currentQueue: number;
  maxQueue: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface ICreateCounterRequest {
  name: string;
  maxQueue: number;
  isActive: boolean;
}

export interface IUpdateCounterRequest {
  id: number;
  name: string;
  maxQueue: number;
  isActive: boolean;
}

export interface ICounterResponse {
  id: number;
  name: string;
  currentQueue: number;
  maxQueue: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}
