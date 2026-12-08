// =========================================================
// SINE.SHOP — CRÉATION DES COMPTES D'ADMINISTRATION
// ---------------------------------------------------------
// Crée (ou met à jour) l'équipe interne : super-administrateur,
// administrateur, modérateur, support, administrateur finance, ainsi que
// le compte propriétaire du Centre officiel (/officiel).
//
//   node scripts/seedAdmins.js              # crée les comptes manquants
//   node scripts/seedAdmins.js --reset      # régénère aussi les mots de passe
//                                           # et codes des comptes existants
//   node scripts/seedAdmins.js --dry-run    # affiche ce qui serait fait
//
// Aucun mot de passe n'est écrit dans le code : chaque mot de passe et
// chaque code de confidentialité est soit fourni par variable
// d'environnement, soit généré aléatoirement, puis affiché UNE seule fois
// et enregistré dans backend/admin-credentials.local.txt (droits 600,
// ignoré par Git). Changez-les après la première connexion.
//
// Variables optionnelles (sinon valeurs par défaut ci-dessous) :
//   SEED_EMAIL_DOMAIN            domaine des adresses (sineshophome.com)
//   SEED_<ROLE>_EMAIL            ex: SEED_SUPERADMIN_EMAIL
//   SEED_<ROLE>_PASSWORD         ex: SEED_FINANCE_ADMIN_PASSWORD
//   SEED_<ROLE>_CODE             code de confidentialité (4 à 8 chiffres)
//   SEED_<ROLE>_PHONE            ex: +2250700000000
//   SEED_OFFICIAL_USERNAME / SEED_OFFICIAL_PASSWORD
// =========================================================

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const User = require('../models/User');
const OfficialUser = require('../models/OfficialUser');

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has('--dry-run');
const RESET = args.has('--reset');
const DOMAIN = process.env.SEED_EMAIL_DOMAIN || 'sineshophome.com';

// Rôle -> fiche du compte. L'espace de chaque rôle :
//   superadmin -> /superadmin · admin -> /admin · moderator -> /moderateur
//   support -> /support · finance_admin -> /admin-finance
const TEAM = [
  { role: 'superadmin', local: 'superadmin', firstName: 'Super', lastName: 'Administrateur', space: '/superadmin' },
  { role: 'admin', local: 'admin', firstName: 'Admin', lastName: 'SINE.SHOP', space: '/admin' },
  { role: 'moderator', local: 'moderation', firstName: 'Modération', lastName: 'SINE.SHOP', space: '/moderateur' },
  { role: 'support', local: 'support', firstName: 'Support', lastName: 'SINE.SHOP', space: '/support' },
  { role: 'finance_admin', local: 'finance', firstName: 'Finance', lastName: 'SINE.SHOP', space: '/admin-finance' },
];

function env(role, key) {
  return process.env[`SEED_${role.toUpperCase()}_${key}`];
}

// Mot de passe fort : 18 caractères, majuscules/minuscules/chiffres/symboles,
// sans caractères ambigus (0/O, 1/l/I).
function strongPassword(length = 18) {
  const sets = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnopqrstuvwxyz', '23456789', '!@#$%*-_=+?'];
  const all = sets.join('');
  const chars = sets.map(s => s[crypto.randomInt(s.length)]);
  while (chars.length < length) chars.push(all[crypto.randomInt(all.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

function securityCode() {
  return String(crypto.randomInt(100000, 1000000));
}

async function upsertTeamMember(member, index) {
  const email = (env(member.role, 'EMAIL') || `${member.local}@${DOMAIN}`).toLowerCase();
  const phone = env(member.role, 'PHONE') || `+22500000000${index + 1}`;
  const existing = await User.findOne({ email }).select('+password +securityCode');

  if (existing && !RESET) {
    const changes = [];
    if (existing.role !== member.role) changes.push(`rôle ${existing.role} -> ${member.role}`);
    if (existing.status !== 'active') changes.push(`statut ${existing.status} -> active`);
    if (!DRY_RUN && changes.length) {
      existing.role = member.role;
      existing.status = 'active';
      existing.isVerified = true;
      existing.isEmailVerified = true;
      await existing.save();
    }
    return { email, role: member.role, space: member.space, state: changes.length ? `mis à jour (${changes.join(', ')})` : 'déjà présent' };
  }

  const password = env(member.role, 'PASSWORD') || strongPassword();
  const code = env(member.role, 'CODE') || securityCode();
  if (!/^\d{4,8}$/.test(code)) throw new Error(`SEED_${member.role.toUpperCase()}_CODE doit contenir 4 à 8 chiffres`);

  if (!DRY_RUN) {
    const user = existing || new User({ email });
    Object.assign(user, {
      firstName: user.firstName || member.firstName,
      lastName: user.lastName || member.lastName,
      phone: user.phone || phone,
      role: member.role,
      status: 'active',
      isVerified: true,
      isEmailVerified: true,
      isPhoneVerified: true,
      password,
      passwordSetByUser: true,
      securityCode: code,
      securityCodeFailedAttempts: 0,
      securityCodeLockedUntil: undefined,
    });
    await user.save();
  }
  return { email, role: member.role, space: member.space, password, code, state: existing ? 'réinitialisé' : 'créé' };
}

async function upsertOfficialOwner() {
  const username = process.env.SEED_OFFICIAL_USERNAME || 'sineshop-owner';
  const existing = await OfficialUser.findOne({ username });
  if (existing && !RESET) return { username, state: 'déjà présent' };
  const password = process.env.SEED_OFFICIAL_PASSWORD || strongPassword(20);
  if (!DRY_RUN) {
    const official = existing || new OfficialUser({ username });
    official.role = 'owner';
    official.password = password;
    await official.save();
  }
  return { username, password, state: existing ? 'réinitialisé' : 'créé' };
}

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI manquant (backend/.env).');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);

  const results = [];
  for (let i = 0; i < TEAM.length; i++) results.push(await upsertTeamMember(TEAM[i], i));
  const official = await upsertOfficialOwner();

  const lines = [
    `SINE.SHOP — comptes d'administration (${new Date().toISOString()})${DRY_RUN ? ' [SIMULATION]' : ''}`,
    'Connexion : /connexion (email + mot de passe, puis code de confidentialité)',
    '',
  ];
  for (const r of results) {
    lines.push(`[${r.role}] ${r.email} — ${r.state} — espace ${r.space}`);
    if (r.password) lines.push(`    mot de passe : ${r.password}`, `    code de confidentialité : ${r.code}`);
  }
  lines.push('', `[centre officiel] identifiant ${official.username} — ${official.state} — espace /officiel`);
  if (official.password) lines.push(`    mot de passe : ${official.password}`);
  lines.push('', 'Changez ces mots de passe après la première connexion, puis supprimez ce fichier.');

  const text = lines.join('\n');
  console.log(text);

  const hasSecrets = results.some(r => r.password) || official.password;
  if (hasSecrets && !DRY_RUN) {
    const file = path.join(__dirname, '..', 'admin-credentials.local.txt');
    fs.writeFileSync(file, text + '\n', { mode: 0o600 });
    console.log(`\nIdentifiants enregistrés dans ${file} (non versionné).`);
  }
  await mongoose.disconnect();
}

if (require.main === module) {
  main().catch(async (err) => {
    console.error('Échec de la création des comptes :', err.message);
    try { await mongoose.disconnect(); } catch (e) { /* déjà déconnecté */ }
    process.exit(1);
  });
}

module.exports = { TEAM, strongPassword, securityCode };
