// =========================================================
// Règles de passage d'un statut de commande à l'autre, côté livraison.
// Partagé par PUT /orders/:orderId/delivery et PUT /livreurs/delivery-status
// (deux routes historiques qui faisaient la même chose sans contrôle : un
// livreur pouvait remettre une commande livrée « en préparation »).
// =========================================================
const DELIVERY_TRANSITIONS = {
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
};

const ADMIN_ROLES = ['admin', 'superadmin'];

// Renvoie un message d'erreur, ou null si le passage est autorisé.
function checkDeliveryTransition(order, nextStatus, role) {
  if (ADMIN_ROLES.includes(role)) return null;
  const allowed = DELIVERY_TRANSITIONS[order.status] || [];
  if (!allowed.includes(nextStatus)) {
    return `Transition impossible : ${order.status} -> ${nextStatus}`;
  }
  return null;
}

// Effets d'un passage à « livrée » : date, et encaissement du paiement à la
// livraison (le livreur a reçu l'argent en main propre).
function applyDelivered(order) {
  order.deliveredAt = new Date();
  if (order.paymentMethod === 'cash_on_delivery' && order.paymentStatus !== 'paid') {
    order.paymentStatus = 'paid';
  }
}

module.exports = { DELIVERY_TRANSITIONS, checkDeliveryTransition, applyDelivered };
