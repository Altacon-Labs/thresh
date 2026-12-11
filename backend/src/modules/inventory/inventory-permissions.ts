import { InventoryActor, inventoryRoles } from './inventory-actors';

export type InventoryPermission =
  | 'assets.register'
  | 'assets.submit'
  | 'assets.verify'
  | 'assets.valuate'
  | 'assets.approve_eligibility'
  | 'custody.confirm'
  | 'accounts.manage'
  | 'marketplace.browse';

export const rolePermissions: Record<typeof inventoryRoles[number], readonly InventoryPermission[]> = {
  asset_owner: ['assets.register', 'assets.submit', 'marketplace.browse'],
  warehouse: ['assets.register', 'assets.submit', 'custody.confirm', 'marketplace.browse'],
  verifier: ['assets.verify', 'marketplace.browse'],
  custodian: ['custody.confirm', 'marketplace.browse'],
  lender: ['assets.valuate', 'marketplace.browse'],
  administrator: [
    'assets.register',
    'assets.submit',
    'assets.verify',
    'assets.valuate',
    'assets.approve_eligibility',
    'custody.confirm',
    'accounts.manage',
    'marketplace.browse',
  ],
  investor: ['marketplace.browse'],
};

export function hasInventoryPermission(actor: InventoryActor, permission: InventoryPermission): boolean {
  return rolePermissions[actor.role]?.includes(permission) ?? false;
}
