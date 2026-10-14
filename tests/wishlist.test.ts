import { test } from 'node:test'
import assert from 'node:assert/strict'
import { categoryNameError, editWish, normalizeWishlistLink, sortedVehicleWishes, uncategorizeWishes } from '../lib/pitstop/wishlist'
import type { WishlistCategory, WishlistItem } from '../lib/pitstop/types'

const wish = (id: string, patch: Partial<WishlistItem> = {}): WishlistItem => ({
  id, vehicleId: 'v1', name: id, priority: 'media', bought: false, ...patch,
})
const categories: WishlistCategory[] = [
  { id: 'c1', vehicleId: 'v1', name: 'Audio' },
  { id: 'c2', vehicleId: 'v2', name: 'Interior' },
]

test('ordena pendientes por prioridad y antigüedad, y completados al final', () => {
  const items = [wish('media-vieja'), wish('baja', { priority: 'baja' }), wish('alta-completa', { priority: 'alta', bought: true }), wish('alta', { priority: 'alta' }), wish('media-nueva')]
  assert.deepEqual(sortedVehicleWishes(items, 'v1').map((item) => item.id), ['alta', 'media-nueva', 'media-vieja', 'baja', 'alta-completa'])
  assert.equal(items[0].id, 'media-vieja', 'No muta la lista del store')
})

test('los deseos de otros vehículos no aparecen', () => {
  assert.deepEqual(sortedVehicleWishes([wish('propio'), wish('ajeno', { vehicleId: 'v2' })], 'v1').map((item) => item.id), ['propio'])
})

test('al restaurar un completado recupera su lugar por prioridad', () => {
  const items = [wish('baja', { priority: 'baja' }), wish('alta', { priority: 'alta', bought: true })]
  assert.deepEqual(sortedVehicleWishes(items, 'v1').map((item) => item.id), ['baja', 'alta'])
  const restored = items.map((item) => item.id === 'alta' ? { ...item, bought: false } : item)
  assert.deepEqual(sortedVehicleWishes(restored, 'v1').map((item) => item.id), ['alta', 'baja'])
})

test('nombres de categorías vacíos, duplicados y reservados se rechazan', () => {
  assert.ok(categoryNameError(categories, 'v1', '  '))
  assert.ok(categoryNameError(categories, 'v1', ' AUDIO '))
  assert.ok(categoryNameError(categories, 'v1', 'Sin categoría'))
  assert.equal(categoryNameError(categories, 'v1', ' Audio ', 'c1'), undefined)
})

test('las categorías se validan dentro del vehículo', () => {
  assert.equal(categoryNameError(categories, 'v1', 'Interior'), undefined)
  assert.equal(categoryNameError(categories, 'v2', 'Audio'), undefined)
  assert.ok(categoryNameError(categories, 'v2', 'interior'))
})

test('eliminar categoría conserva datos, completados y otros vehículos', () => {
  const items = [wish('uno', { categoryId: 'c1', bought: true, link: 'https://example.com/', price: 10 }), wish('dos', { categoryId: 'c2', vehicleId: 'v2' })]
  const result = uncategorizeWishes(items, 'c1')
  assert.deepEqual(result[0], { ...items[0], categoryId: undefined })
  assert.equal(result[1], items[1])
  assert.equal(items[0].categoryId, 'c1')
})

test('editar permite cambiar categoría y vaciar campos sin perder estado o identidad', () => {
  const items = [wish('uno', { bought: true, categoryId: 'c1', price: 10, note: 'Anterior', link: 'https://example.com/' }), wish('dos')]
  const result = editWish(items, 'uno', { name: 'Nuevo', categoryId: undefined, price: undefined, note: undefined, link: undefined, priority: 'alta' })
  assert.equal(result[0].bought, true)
  assert.equal(result[0].vehicleId, 'v1')
  assert.equal(result[0].id, 'uno')
  assert.equal(result[0].name, 'Nuevo')
  assert.equal(result[0].categoryId, undefined)
  assert.equal(result[0].link, undefined)
  assert.equal(result[1], items[1])
  assert.equal(items[0].name, 'uno')
})

test('editar prioridad reordena sin cambiar la antigüedad del deseo', () => {
  const items = [wish('viejo'), wish('nuevo')]
  const updated = editWish(items, 'viejo', { priority: 'alta' })
  assert.deepEqual(sortedVehicleWishes(updated, 'v1').map((item) => item.id), ['viejo', 'nuevo'])
  const reset = editWish(updated, 'viejo', { priority: 'media' })
  assert.deepEqual(sortedVehicleWishes(reset, 'v1').map((item) => item.id), ['nuevo', 'viejo'])
})

test('enlaces opcionales y dominios sin protocolo', () => {
  assert.equal(normalizeWishlistLink('  '), undefined)
  assert.equal(normalizeWishlistLink(' tienda.com/producto '), 'https://tienda.com/producto')
  assert.equal(normalizeWishlistLink('http://example.com/p?q=1#foto'), 'http://example.com/p?q=1#foto')
  assert.equal(normalizeWishlistLink('https://example.com/'), 'https://example.com/')
})

test('rechaza enlaces inválidos y esquemas que no sean HTTP/HTTPS', () => {
  for (const link of ['javascript:alert(1)', 'data:text/html,test', 'ftp://example.com', 'file:///tmp/test', 'no es un link', 'texto', 'https://user:pass@example.com']) {
    assert.throws(() => normalizeWishlistLink(link), link)
  }
})
