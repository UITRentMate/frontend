import React from 'react';

import type { ComplaintContractLinkProps } from '../types';

/**
 * Renders a complaint-related lease contract code as a navigable button when `contractId` exists.
 */
export const ComplaintContractLink: React.FC<ComplaintContractLinkProps> = ({
  contractCode,
  contractId,
  onOpenContract,
}) => {
  if (!contractId) {
    return <span>{contractCode}</span>;
  }

  return (
    <button
      type="button"
      onClick={() => onOpenContract(contractId)}
      className="font-semibold text-brand-500 hover:text-brand-600 underline-offset-2 hover:underline cursor-pointer rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
    >
      {contractCode}
    </button>
  );
};

export default ComplaintContractLink;
