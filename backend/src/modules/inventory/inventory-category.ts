export const categories = [
  'maize',
  'agricultural_commodity',
  'packaged_goods',
  'spare_parts',
  'equipment',
  'precious_metal',
  'collectible',
  'real_estate',
] as const;
export type InventoryCategory = typeof categories[number];

export type CategoryDefinition = {
  key: InventoryCategory;
  quantityUnit: 'kg' | 'unit';
  identifierRequired: boolean;
};

export const categoryDefinitions: Record<InventoryCategory, CategoryDefinition> = {
  maize: { key: 'maize', quantityUnit: 'kg', identifierRequired: false },
  agricultural_commodity: { key: 'agricultural_commodity', quantityUnit: 'kg', identifierRequired: false },
  packaged_goods: { key: 'packaged_goods', quantityUnit: 'unit', identifierRequired: true },
  spare_parts: { key: 'spare_parts', quantityUnit: 'unit', identifierRequired: true },
  equipment: { key: 'equipment', quantityUnit: 'unit', identifierRequired: true },
  precious_metal: { key: 'precious_metal', quantityUnit: 'unit', identifierRequired: true },
  collectible: { key: 'collectible', quantityUnit: 'unit', identifierRequired: true },
  real_estate: { key: 'real_estate', quantityUnit: 'unit', identifierRequired: true },
};

export const custodyTypes = ['warehouse', 'owner_site', 'third_party'] as const;
export type CustodyType = typeof custodyTypes[number];

export function inventoryUnit(category: InventoryCategory): 'kg' | 'unit' {
  return categoryDefinitions[category]?.quantityUnit ?? 'unit';
}
