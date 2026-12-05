import type { ContractListQueryParams } from '../types';

export const contractKeys = {
  all: ['contracts'] as const,
  lists: () => [...contractKeys.all, 'list'] as const,
  list: (params: ContractListQueryParams) => [...contractKeys.lists(), params] as const,
  details: () => [...contractKeys.all, 'detail'] as const,
  detail: (contractId: string) => [...contractKeys.details(), contractId] as const,
};
