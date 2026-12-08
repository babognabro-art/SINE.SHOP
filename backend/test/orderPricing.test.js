const test = require('node:test');
const assert = require('node:assert');
const P = require('../utils/orderPricing');

const seller = (id, storeName) => ({ _id: id, storeName });
const prod = (o) => ({ _id: o.id || 'p' + Math.random(), name: o.name || 'Article', price: o.price, discountedPrice: o.discountedPrice,
  stock: o.stock == null ? 10 : o.stock, isAvailable: true, weight: o.weight, seller: o.seller });
const abidjan = { city: 'Abidjan', district: 'Cocody' };

test('prix actuel du produit, promo comprise', () => {
  assert.strictEqual(P.unitPrice({ price: 10000, discountedPrice: 8000 }), 8000);
  assert.strictEqual(P.unitPrice({ price: 10000, discountedPrice: 12000 }), 10000);
  assert.strictEqual(P.unitPrice({ price: 10000 }), 10000);
});

test('grille de livraison Abidjan selon le poids', () => {
  assert.strictEqual(P.deliveryFee('sine', 1, abidjan).fee, 1500);
  assert.strictEqual(P.deliveryFee('sine', 5, abidjan).fee, 2600);
  assert.strictEqual(P.deliveryFee('sine', 30, abidjan).fee, 15000);
  assert.ok(P.deliveryFee('sine', 31, abidjan).error);
  assert.ok(P.deliveryFee('sine', 1, { city: 'Bouaké' }).error);
  assert.strictEqual(P.deliveryFee('personnel', 50, {}).fee, 0);
  assert.strictEqual(P.deliveryFee('entrepot', 50, {}).fee, 0);
  assert.ok(P.deliveryFee('express', 1, { city: 'Bouaké' }).pending);
  assert.ok(P.deliveryFee('drone', 1, abidjan).error);
});

test('une commande par vendeur, livraison calculée par boutique', () => {
  const a = seller('s1', 'Boutique A'), b = seller('s2', 'Boutique B');
  const q = P.buildQuote([
    { product: prod({ price: 5000, weight: 1, seller: a }), quantity: 2 },
    { product: prod({ price: 3000, discountedPrice: 2500, weight: 7, seller: b }), quantity: 1 },
  ], { deliveryMode: 'sine', address: abidjan });
  assert.strictEqual(q.sellers.length, 2);
  assert.strictEqual(q.sellers[0].seller.storeName, 'Boutique A');
  assert.strictEqual(q.sellers[0].subtotal, 10000);
  assert.strictEqual(q.sellers[0].shippingCost, 1500);
  assert.strictEqual(q.sellers[1].subtotal, 2500);
  assert.strictEqual(q.sellers[1].shippingCost, 5000);
  assert.strictEqual(q.total, 10000 + 1500 + 2500 + 5000);
  assert.strictEqual(q.tax, 0);
  assert.deepStrictEqual(q.problems, []);
});

test('poids inconnu : 0,5 kg retenu (jamais de livraison gratuite par oubli)', () => {
  const q = P.buildQuote([{ product: prod({ price: 1000, seller: seller('s1') }), quantity: 1 }], { deliveryMode: 'sine', address: abidjan });
  assert.strictEqual(q.shipping, 1500);
});

test('stock insuffisant signalé', () => {
  const q = P.buildQuote([{ product: prod({ price: 1000, stock: 1, seller: seller('s1') }), quantity: 3 }], { deliveryMode: 'personnel' });
  assert.strictEqual(q.problems.length, 1);
});

test('adresse nettoyée et champs obligatoires', () => {
  const a = P.cleanAddress({ fullName: '  Awa K.  ', phone: '07 00 00 00 00', city: 'Abidjan', district: 'Yopougon', country: 'ci', evil: 'x' });
  assert.strictEqual(a.fullName, 'Awa K.');
  assert.strictEqual(a.country, 'CI');
  assert.strictEqual(a.evil, undefined);
  assert.deepStrictEqual(P.addressProblems(a, 'sine'), []);
  assert.ok(P.addressProblems(P.cleanAddress({ fullName: 'A' }), 'sine').length >= 3);
  assert.deepStrictEqual(P.addressProblems(P.cleanAddress({ fullName: 'Awa', phone: '0700000000' }), 'entrepot'), []);
});
