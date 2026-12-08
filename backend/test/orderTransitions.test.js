const test = require('node:test');
const assert = require('node:assert');
const { checkDeliveryTransition, applyDelivered } = require('../utils/orderTransitions');

test('le livreur suit le circuit préparation -> expédiée -> livrée', () => {
  assert.strictEqual(checkDeliveryTransition({ status: 'processing' }, 'shipped', 'livreur'), null);
  assert.strictEqual(checkDeliveryTransition({ status: 'shipped' }, 'delivered', 'livreur'), null);
});

test('le livreur ne peut pas revenir en arrière ni sauter une étape', () => {
  assert.ok(checkDeliveryTransition({ status: 'delivered' }, 'processing', 'livreur'));
  assert.ok(checkDeliveryTransition({ status: 'pending' }, 'delivered', 'livreur'));
  assert.ok(checkDeliveryTransition({ status: 'cancelled' }, 'shipped', 'livreur'));
});

test("l'admin peut corriger un statut", () => {
  assert.strictEqual(checkDeliveryTransition({ status: 'delivered' }, 'processing', 'admin'), null);
  assert.strictEqual(checkDeliveryTransition({ status: 'pending' }, 'delivered', 'superadmin'), null);
});

test('livraison : paiement à la livraison encaissé', () => {
  const cod = { paymentMethod: 'cash_on_delivery', paymentStatus: 'pending' };
  applyDelivered(cod);
  assert.strictEqual(cod.paymentStatus, 'paid');
  assert.ok(cod.deliveredAt instanceof Date);
  const card = { paymentMethod: 'card', paymentStatus: 'failed' };
  applyDelivered(card);
  assert.strictEqual(card.paymentStatus, 'failed');
});
