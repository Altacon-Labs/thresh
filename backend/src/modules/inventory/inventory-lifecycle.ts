export const assetLifecycleStatuses = [
  'draft',
  'submitted',
  'under_review',
  'inspection_required',
  'pending',
  'verified',
  'rejected',
  'revoked',
  'pending_custody_confirmation',
  'legally_approved',
  'eligible_for_tokenization',
  'tokenized',
  'listed',
  'partially_allocated',
  'fully_allocated',
  'redeemed',
  'suspended',
] as const;

export type AssetLifecycleStatus = typeof assetLifecycleStatuses[number];

const transitions: Partial<Record<AssetLifecycleStatus, readonly AssetLifecycleStatus[]>> = {
  draft: ['submitted', 'suspended'],
  submitted: ['under_review', 'inspection_required', 'rejected', 'suspended'],
  under_review: ['inspection_required', 'verified', 'rejected', 'suspended'],
  inspection_required: ['under_review', 'rejected', 'suspended'],
  pending: ['under_review', 'verified', 'rejected', 'revoked', 'suspended'],
  verified: ['pending_custody_confirmation', 'legally_approved', 'revoked', 'suspended'],
  rejected: ['draft', 'submitted', 'suspended'],
  revoked: ['submitted', 'under_review', 'suspended'],
  pending_custody_confirmation: ['legally_approved', 'rejected', 'suspended'],
  legally_approved: ['eligible_for_tokenization', 'suspended'],
  eligible_for_tokenization: ['tokenized', 'suspended'],
  tokenized: ['listed', 'redeemed', 'suspended'],
  listed: ['partially_allocated', 'fully_allocated', 'redeemed', 'suspended'],
  partially_allocated: ['fully_allocated', 'redeemed', 'suspended'],
  fully_allocated: ['redeemed', 'suspended'],
  redeemed: [],
  suspended: ['draft', 'submitted', 'under_review', 'inspection_required', 'pending_custody_confirmation'],
};

export function canTransitionAsset(from: AssetLifecycleStatus, to: AssetLifecycleStatus): boolean {
  return transitions[from]?.includes(to) ?? false;
}

export function assertAssetTransition(from: AssetLifecycleStatus, to: AssetLifecycleStatus): void {
  if (!canTransitionAsset(from, to)) {
    throw new Error(`Invalid asset lifecycle transition: ${from} -> ${to}`);
  }
}
