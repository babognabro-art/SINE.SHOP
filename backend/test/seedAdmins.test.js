const test = require('node:test');
const assert = require('node:assert/strict');
const User = require('../models/User');
const OfficialUser = require('../models/OfficialUser');
const { TEAM, strongPassword, securityCode } = require('../scripts/seedAdmins');

test('seed admin team covers every privileged role with a valid User document', async () => {
  const roles = TEAM.map(m => m.role).sort();
  assert.deepEqual(roles, ['admin', 'finance_admin', 'moderator', 'superadmin', 'support']);
  for (const [i, m] of TEAM.entries()) {
    const user = new User({
      email: `${m.local}@sineshophome.com`, firstName: m.firstName, lastName: m.lastName,
      phone: `+22500000000${i + 1}`, role: m.role, status: 'active', isVerified: true,
      password: strongPassword(), securityCode: securityCode(),
    });
    await user.validate();
  }
});

test('generated secrets are strong', () => {
  for (let i = 0; i < 50; i++) {
    const p = strongPassword();
    assert.equal(p.length, 18);
    assert.match(p, /[A-Z]/); assert.match(p, /[a-z]/); assert.match(p, /[0-9]/); assert.match(p, /[^A-Za-z0-9]/);
    assert.match(securityCode(), /^\d{6}$/);
  }
});

test('official owner account validates', async () => {
  await new OfficialUser({ username: 'sineshop-owner', password: strongPassword(20), role: 'owner' }).validate();
});
