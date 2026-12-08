// Sessions par appareil — testé avec un faux modèle User en mémoire
// (aucune base MongoDB n'est nécessaire).
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');

process.env.JWT_SECRET = 'test-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';

const db = new Map();
function wrap(doc) {
  if (!doc) return null;
  const obj = JSON.parse(JSON.stringify(doc));
  obj.save = async function () { const { save, ...rest } = this; db.set(String(rest._id), JSON.parse(JSON.stringify(rest))); };
  return obj;
}
const FakeUser = {
  findById(id) {
    const doc = db.get(String(id));
    const q = { select: () => q, lean: async () => (doc ? JSON.parse(JSON.stringify(doc)) : null), then: (r, j) => Promise.resolve(wrap(doc)).then(r, j) };
    return q;
  },
  async updateOne({ _id }, update) {
    const doc = db.get(String(_id));
    if (update.$set) Object.assign(doc, JSON.parse(JSON.stringify(update.$set)));
    if (update.$unset) for (const k of Object.keys(update.$unset)) delete doc[k];
    if (update.$pull) {
      const ors = update.$pull.refreshSessions.$or;
      doc.refreshSessions = doc.refreshSessions.filter(s => !ors.some(c => Object.entries(c).every(([k, v]) => s[k] === v)));
    }
  },
};
require.cache[path.resolve(__dirname, '../models/User.js')] = { exports: FakeUser, loaded: true, id: 'fake' };
const S = require('../services/session.service');

const req = { headers: { 'user-agent': 'test' } };
const newUser = (id) => { db.set(id, { _id: id, role: 'client', status: 'active', refreshSessions: [] }); return { _id: id, role: 'client' }; };

test('deux appareils restent connectés en même temps', async () => {
  const u = newUser('u1');
  const phone = await S.openSession(u, req);
  const laptop = await S.openSession(u, req);
  assert.ok(await S.rotateSession(phone.refreshToken, req));
  assert.ok(await S.rotateSession(laptop.refreshToken, req));
});

test('rotation : nouveau jeton, ancien toléré peu de temps, puis refusé', async () => {
  const u = newUser('u2');
  const { refreshToken } = await S.openSession(u, req);
  const r1 = await S.rotateSession(refreshToken, req);
  assert.ok(r1.refreshToken && r1.refreshToken !== refreshToken);
  const grace = await S.rotateSession(refreshToken, req);
  assert.ok(grace && grace.token && grace.refreshToken === null, 'onglet concurrent accepté');
  const doc = db.get('u2');
  doc.refreshSessions[0].rotatedAt = new Date(Date.now() - S.GRACE_MS - 1000).toISOString();
  assert.strictEqual(await S.rotateSession(refreshToken, req), null);
  assert.ok(await S.rotateSession(r1.refreshToken, req));
});

test("la déconnexion ne ferme que l'appareil concerné", async () => {
  const u = newUser('u3');
  const a = await S.openSession(u, req);
  const b = await S.openSession(u, req);
  await S.closeSession('u3', a.refreshToken);
  assert.strictEqual(await S.rotateSession(a.refreshToken, req), null);
  assert.ok(await S.rotateSession(b.refreshToken, req));
});

test('compte suspendu ou caché : plus de rafraîchissement', async () => {
  const u = newUser('u4');
  const a = await S.openSession(u, req);
  db.get('u4').accountStatus = 'hidden';
  assert.strictEqual(await S.rotateSession(a.refreshToken, req), null);
});

test(`${S.MAX_SESSIONS} appareils au plus`, async () => {
  const u = newUser('u5');
  for (let i = 0; i < S.MAX_SESSIONS + 3; i++) await S.openSession(u, req);
  assert.strictEqual(db.get('u5').refreshSessions.length, S.MAX_SESSIONS);
});

test('jeton invalide refusé', async () => {
  assert.strictEqual(await S.rotateSession('nimporte.quoi.ici', req), null);
});
