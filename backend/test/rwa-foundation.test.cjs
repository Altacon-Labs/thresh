const test = require('node:test');
const assert = require('node:assert/strict');

(async () => {
  const jurisdiction = await import('../src/modules/inventory/inventory-jurisdiction.ts');
  const categories = await import('../src/modules/inventory/inventory-category.ts');
  const lifecycle = await import('../src/modules/inventory/inventory-lifecycle.ts');

  test('jurisdiction profiles support country-specific defaults', () => {
    assert.equal(jurisdiction.resolveJurisdiction('NG').currencyCode, 'NGN');
    assert.equal(jurisdiction.resolveJurisdiction('GH').currencyCode, 'GHS');
    assert.equal(jurisdiction.resolveJurisdiction('KE').timeZone, 'Africa/Nairobi');
  });

  test('new categories remain compatible with legacy inventory units', () => {
    assert.equal(categories.inventoryUnit('maize'), 'kg');
    assert.equal(categories.inventoryUnit('agricultural_commodity'), 'kg');
    assert.equal(categories.inventoryUnit('real_estate'), 'unit');
  });

  test('asset lifecycle rejects unapproved transitions', () => {
    assert.equal(lifecycle.canTransitionAsset('draft', 'submitted'), true);
    assert.equal(lifecycle.canTransitionAsset('redeemed', 'listed'), false);
    assert.throws(() => lifecycle.assertAssetTransition('redeemed', 'listed'), /Invalid asset lifecycle transition/);
  });
})();
