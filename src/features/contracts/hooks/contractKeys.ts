import type { ContractListQueryParams } from '../types';

export const contractKeys = {
  all: ['contracts'] as const,
  lists: () => [...contractKeys.all, 'list'] as const,
  list: (params: ContractListQueryParams, userId?: string) =>
    userId
      ? ([...contractKeys.lists(), params, userId] as const)
      : ([...contractKeys.lists(), params] as const),
};
